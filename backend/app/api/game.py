import uuid
import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from sqlalchemy.orm import selectinload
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

    # 2. Fetch completed levels for this user
    progress_res = await db.execute(
        select(UserProgress.level_id)
        .where(UserProgress.user_id == user_id, UserProgress.status == "completed")
    )
    completed_level_ids = {row[0] for row in progress_res.all()}

    # 3. Determine if each level is locked
    # Logic: Level 1 is always unlocked. Level N is unlocked if Level N-1 is completed.
    response = []
    for i, l in enumerate(levels):
        is_locked = False
        if i > 0:
            previous_level_id = levels[i-1].id
            if previous_level_id not in completed_level_ids:
                is_locked = True
        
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

    if not progress:
        progress = UserProgress(
            user_id=user_id,
            level_id=level_id,
        )
        db.add(progress)

    # Sequential storytelling: get ALL event IDs for this level, ordered by index
    events_res = await db.execute(
        select(Event.id)
        .where(Event.level_id == level_id)
        .order_by(Event.order_index)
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
    
    if progress:
        # Sequential storytelling: get ALL event IDs for this level, ordered by index
        events_res = await db.execute(
            select(Event.id)
            .where(Event.level_id == level_id)
            .order_by(Event.order_index)
        )
        session_events = [row[0] for row in events_res.all()]

        progress.current_hp = level.base_hp
        progress.current_rep = level.base_rep
        progress.status = "in_progress"
        progress.completed_events = []
        progress.session_events = session_events
    
    # Полностью очищаем историю UserAnalytics для этого уровня
    query = delete(UserAnalytics).where(
        UserAnalytics.user_id == user_id,
        UserAnalytics.event_id.in_(
            select(Event.id).where(Event.level_id == level_id)
        )
    )
    await db.execute(query)
    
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
            .order_by(UserProgress.id.desc()) # Fallback sorting
        )
        progress = result.scalars().first()
    
    # 2. If no progress, start Level 1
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
    
    # 3. Handle completed/failed levels: if latest is completed, we don't start a new one automatically
    # but we still return its info so the frontend can celebrate.
    
    # 4. Find next event in session sequence (only if in_progress)
    next_event_obj = None
    if progress.status == "in_progress":
        if progress.session_events:
            for event_id in progress.session_events:
                if event_id not in progress.completed_events:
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
        next_event_dict = {
            "id": next_event_obj.id,
            "event_type": next_event_obj.event_type,
            "payload": next_event_obj.payload,
            "choices": [
                {
                    "id": choice.id,
                    "text": choice.text
                }
                for choice in next_event_obj.choices
            ]
        }
            
    # Load level for background_key
    level_res = await db.execute(select(Level).where(Level.id == progress.level_id))
    level_obj = level_res.scalars().first()

    return {
        "level_id": str(progress.level_id),
        "background_key": level_obj.background_key if level_obj else "office",
        "current_hp": progress.current_hp,
        "current_rep": progress.current_rep,
        "next_event": next_event_dict,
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
        select(UserProgress).where(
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

    if action_data.event_id in progress.completed_events:
        raise HTTPException(status_code=400, detail="Event already completed")

    # Update stats and mark event as completed
    progress.current_hp += choice.hp_delta
    progress.current_rep += choice.rep_delta
    progress.completed_events = progress.completed_events + [action_data.event_id]

    hp_lost = max(0, -choice.hp_delta)
    analytics_record = UserAnalytics(
        user_id=user_id,
        event_id=action_data.event_id,
        choice_id=action_data.choice_id,
        hp_lost=hp_lost
    )
    db.add(analytics_record)

    # Check for completion condition
    if progress.current_hp <= 0:
        progress.status = "failed"
    elif len(progress.completed_events) >= len(progress.session_events) and progress.session_events:
        progress.status = "completed"

    await db.commit()

    return {
        "hp_delta": choice.hp_delta,
        "rep_delta": choice.rep_delta,
        "feedback_text": choice.feedback_text,
        "hacker_view_payload": choice.hacker_view_payload,
        "level_status": progress.status,
        "is_correct": choice.hp_delta >= 0 and choice.hacker_view_payload is None
    }
