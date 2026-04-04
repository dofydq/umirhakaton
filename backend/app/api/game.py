import uuid
import random
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete, text
from sqlalchemy.orm import selectinload, attributes
from sqlalchemy.orm.attributes import flag_modified
from typing import Optional

from app.db.session import async_session_factory
from app.models.models import Level, UserProgress, Event, EventChoice, User, UserAnalytics
from app.schemas.game import GameActionIn, GameActionOut, LevelStateResponse
from app.api.auth import get_current_user, oauth2_scheme, optional_oauth2_scheme, verify_password, ALGORITHM, SECRET_KEY
from jose import jwt, JWTError

async def get_db() -> AsyncSession:
    async with async_session_factory() as session:
        yield session

router = APIRouter(prefix="/game", tags=["Game"])

@router.get("/levels")
async def list_levels(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Return all active levels with locking logic based on user progress."""
    user_id = current_user.id

    # 1. Fetch all active levels
    result = await db.execute(
        select(Level).where(Level.is_active == True).order_by(Level.order_index.asc())
    )
    levels = result.scalars().all()

    # 2. Determine if each level is locked using user's max_unlocked_level
    response = []
    for l in levels:
        is_locked = l.order_index > current_user.max_unlocked_level
        
        response.append({
            "id": str(l.id),
            "name": l.name,
            "order_index": l.order_index,
            "background_key": l.background_key,
            "base_hp": l.base_hp,
            "base_rep": l.base_rep,
            "is_locked": is_locked
        })

    return response

async def get_optional_user(token: Optional[str] = Depends(optional_oauth2_scheme)) -> Optional[User]:
    if not token:
        return None
    try:
        from app.db.session import async_session_factory
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if not user_id:
            return None
        async with async_session_factory() as session:
            result = await session.execute(select(User).where(User.id == uuid.UUID(user_id)))
            return result.scalar_one_or_none()
    except Exception:
        return None

@router.post("/{level_id}/start")
async def start_level(
    level_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = current_user.id
    result = await db.execute(select(Level).where(Level.id == level_id))
    level = result.scalar_one_or_none()
    if not level:
        raise HTTPException(status_code=404, detail="Level not found")

    result = await db.execute(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.level_id == level_id
        )
    )
    progress = result.scalar_one_or_none()

    # 0. Ensure no other levels are "in_progress" for this user
    await db.execute(
        text("UPDATE user_progress SET status = 'failed' WHERE user_id = :u_id AND status = 'in_progress' AND level_id != :l_id"),
        {"u_id": user_id, "l_id": level_id}
    )

    if not progress:
        progress = UserProgress(
            user_id=user_id,
            level_id=level_id,
        )
        db.add(progress)

    # 1. Clear session history for this level
    await db.execute(delete(UserAnalytics).where(
        UserAnalytics.user_id == user_id,
        UserAnalytics.event_id.in_(
            select(Event.id).where(Event.level_id == level_id)
        )
    ))

    # 2. Sequential storytelling: get ALL event IDs for this level, ordered by index
    events_res = await db.execute(
        select(Event.id)
        .where(Event.level_id == level_id)
        .order_by(Event.order_index.asc())
    )
    session_events = [row[0] for row in events_res.all()]
    
    if not session_events:
        raise HTTPException(status_code=400, detail="This level has no events")

    progress.current_hp = level.base_hp
    progress.current_rep = level.base_rep
    progress.status = "in_progress"
    progress.completed_events = []
    progress.session_events = session_events

    await db.commit()
    return {"status": "ok"}

@router.post("/{level_id}/restart")
async def restart_level(
    level_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = current_user.id
    
    result = await db.execute(select(Level).where(Level.id == level_id))
    level = result.scalar_one_or_none()
    if not level:
        raise HTTPException(status_code=404, detail="Level not found")

    result = await db.execute(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.level_id == level_id
        )
    )
    progress = result.scalar_one_or_none()
    
    # 1. Clear session history
    await db.execute(delete(UserAnalytics).where(
        UserAnalytics.user_id == user_id,
        UserAnalytics.event_id.in_(
            select(Event.id).where(Event.level_id == level_id)
        )
    ))

    # 2. Reset progress
    if progress:
        progress.current_hp = level.base_hp
        progress.current_rep = level.base_rep
        progress.status = "in_progress"
        progress.completed_events = []
        # Get event IDs in order
        events_res = await db.execute(
            select(Event.id)
            .where(Event.level_id == level_id)
            .order_by(Event.order_index.asc())
        )
        progress.session_events = [row[0] for row in events_res.all()]
    
    await db.commit()
    return {"status": "ok", "message": "Level restarted successfully."}

@router.get("/state", response_model=LevelStateResponse)
async def get_state(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = current_user.id
        
    # 1. Try to find an active "in_progress" level first
    result = await db.execute(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.status == "in_progress"
        )
    )
    progress = result.scalars().first()
    
    # 2. If no active level, look for the most recent one (completed/failed)
    if not progress:
        result = await db.execute(
            select(UserProgress)
            .where(UserProgress.user_id == user_id)
            .order_by(UserProgress.id.desc())
        )
        progress = result.scalars().first()
    
    # 3. If no progress, start Level 1
    if not progress:
        level_res = await db.execute(select(Level).where(Level.order_index == 1))
        level = level_res.scalars().first()
        if not level:
            raise HTTPException(status_code=500, detail="No levels configured")
            
        progress = UserProgress(
            user_id=user_id,
            level_id=level.id,
            current_hp=level.base_hp,
            current_rep=level.base_rep,
            status="in_progress",
            completed_events=[]
        )
        db.add(progress)
        await db.commit()
    
    # 4. Find next event in session sequence (only if in_progress)
    next_event_obj = None
    if progress.status == "in_progress":
        s_events = progress.session_events or []
        c_events = progress.completed_events or []
        
        if s_events:
            for event_id in s_events:
                if event_id not in c_events:
                    ev_res = await db.execute(
                        select(Event)
                        .where(Event.id == event_id)
                        .options(selectinload(Event.choices))
                    )
                    next_event_obj = ev_res.scalar_one_or_none()
                    break
        else:
            # Fallback if session_events is empty
            events_res = await db.execute(
                select(Event)
                .where(Event.level_id == progress.level_id)
                .order_by(Event.order_index.asc())
                .options(selectinload(Event.choices))
            )
            all_events = events_res.scalars().all()
            for event in all_events:
                if event.id not in progress.completed_events:
                    next_event_obj = event
                    break
            
    next_event_dict = None
    if next_event_obj:
        # Shuffle choices for variety
        shuffled_choices = list(next_event_obj.choices)
        random.shuffle(shuffled_choices)
        
        next_event_dict = {
            "id": next_event_obj.id,
            "event_type": next_event_obj.event_type,
            "payload": next_event_obj.payload,
            "choices": [
                {
                    "id": choice.id,
                    "text": choice.text
                }
                for choice in shuffled_choices
            ]
        }
            
    # Load level for background_key
    level_res = await db.execute(select(Level).where(Level.id == progress.level_id))
    level_obj = level_res.scalars().first()

    # Predefined background history for Level 1 (demo)
    bg_history = []
    if level_obj and level_obj.order_index == 1:
        bg_history = [
            {
                "event_type": "messenger",
                "payload": {"sender": "Ольга (HR)", "body": "Доброе утро! Не забудьте заполнить отчет до конца дня."},
                "timestamp": "2024-04-03T09:00:00"
            },
            {
                "event_type": "messenger",
                "payload": {"sender": "Михаил (DevOps)", "body": "Вчера обновили сервер, если будут лаги — пишите."},
                "timestamp": "2024-04-03T09:15:00"
            },
            {
                "event_type": "email",
                "payload": {"sender": "Finance Bot", "subject": "Расчетный листок", "body": "Ваш расчетный листок за прошлый месяц готов."},
                "timestamp": "2024-04-03T09:30:00"
            }
        ]

    # 5. Fetch history (UserAnalytics Joined with Event and Choice)
    analytics_res = await db.execute(
        select(UserAnalytics)
        .options(selectinload(UserAnalytics.event), selectinload(UserAnalytics.choice))
        .join(Event, UserAnalytics.event_id == Event.id)
        .where(UserAnalytics.user_id == user_id)
        .where(Event.level_id == progress.level_id)
        .order_by(UserAnalytics.timestamp.asc())
    )
    analytics = analytics_res.scalars().all()
    
    history_list = []
    for a in analytics:
        history_list.append({
            "event_id": str(a.event_id),
            "event_type": a.event.event_type,
            "payload": a.event.payload,
            "choice_text": a.choice.text,
            "is_correct": a.hp_lost <= 0,
            "timestamp": a.timestamp.isoformat()
        })

    return {
        "level_id": str(progress.level_id),
        "background_key": level_obj.background_key if level_obj else "office",
        "current_hp": progress.current_hp,
        "current_rep": progress.current_rep,
        "next_event": next_event_dict,
        "history": history_list,
        "background_history": bg_history,
        "status": progress.status
    }

@router.post("/action", response_model=GameActionOut)
async def perform_action(
    action_data: GameActionIn,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = current_user.id
    result = await db.execute(
        select(UserProgress)
        .options(selectinload(UserProgress.level))
        .where(
            UserProgress.user_id == user_id,
            UserProgress.status == "in_progress"
        )
    )
    progress = result.scalars().first()
    if not progress:
        raise HTTPException(status_code=404, detail="No active level found")

    result = await db.execute(
        select(EventChoice).where(
            EventChoice.id == action_data.choice_id,
            EventChoice.event_id == action_data.event_id
        )
    )
    choice = result.scalars().first()
    if not choice:
        raise HTTPException(status_code=404, detail="Invalid choice or event")

    # Use the UUID version for all state checks
    ev_uuid = uuid.UUID(action_data.event_id) if isinstance(action_data.event_id, str) else action_data.event_id

    if ev_uuid in progress.completed_events:
        raise HTTPException(status_code=400, detail="Event already completed")

    # Mark event as completed (ensuring it's as UUID)
    current_list = list(progress.completed_events or [])
    if ev_uuid not in current_list:
        current_list.append(ev_uuid)
    
    progress.completed_events = current_list
    flag_modified(progress, "completed_events")

    # Update stats
    progress.current_hp += choice.hp_delta
    progress.current_rep += choice.rep_delta

    hp_lost = max(0, -choice.hp_delta)
    analytics_record = UserAnalytics(
        user_id=user_id,
        event_id=action_data.event_id,
        choice_id=action_data.choice_id,
        hp_lost=hp_lost
    )
    db.add(analytics_record)

    # Check for completion condition
    s_events = set(progress.session_events or [])
    c_events = set(progress.completed_events or [])
    
    if progress.current_hp <= 0:
        progress.status = "failed"
    elif s_events and s_events.issubset(c_events):
        progress.status = "completed"
        # Update user's max unlocked level
        if progress.level:
            next_unlocked = progress.level.order_index + 1
            # Re-fetch user in the current session to ensure commit works
            user_res = await db.execute(select(User).where(User.id == current_user.id))
            db_user = user_res.scalar_one_or_none()
            if db_user and db_user.max_unlocked_level < next_unlocked:
                print(f"DEBUG: Unlocking level {next_unlocked} for user {db_user.username}")
                db_user.max_unlocked_level = next_unlocked
                db.add(db_user)

    await db.commit()

    return {
        "hp_delta": choice.hp_delta,
        "rep_delta": choice.rep_delta,
        "feedback_text": choice.feedback_text,
        "attack_theory": choice.attack_theory,
        "prevention_rule": choice.prevention_rule,
        "hacker_view_payload": choice.hacker_view_payload,
        "level_status": progress.status,
        "is_correct": choice.hp_delta >= 0 and choice.hacker_view_payload is None
    }
