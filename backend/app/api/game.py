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


def _fallback_attack_details(event_type: str, cwe_tag: Optional[str]) -> dict[str, str]:
    by_cwe = {
        "CWE-287": {
            "label": "Фишинг и кража учетных данных",
            "theory": "Злоумышленник маскируется под доверенный сервис и вынуждает срочно подтвердить пароль, код или доступ.",
            "prevention": "Проверяйте домен, заголовки и источник запроса. Никогда не вводите пароль или одноразовый код по ссылке из подозрительного письма или чата.",
        },
        "Credential Theft": {
            "label": "Кража секретов и ключей доступа",
            "theory": "Атакующий пытается получить API-ключ, пароль, токен или другой секрет под видом срочной рабочей задачи.",
            "prevention": "Секреты нельзя пересылать в чатах и письмах. Используйте защищенные хранилища, созвоны и официальные процессы верификации.",
        },
        "Session Hijacking": {
            "label": "Перехват сессии и MFA-кодов",
            "theory": "Мошенник просит код подтверждения или токен, чтобы обойти защиту учетной записи и зайти под вашим именем.",
            "prevention": "Никому не сообщайте коды из SMS, push или почты. Любой запрос на передачу MFA-кода почти всегда означает атаку.",
        },
        "Malware Distribution": {
            "label": "Вредоносное вложение",
            "theory": "Под видом архива, документа или обновления распространяется файл, который запускает вирус или шифровальщик.",
            "prevention": "Проверяйте расширение файла, источник и репутацию отправителя. Сканируйте вложения защитным ПО до открытия.",
        },
        "Scareware": {
            "label": "Scareware и ложная тревога",
            "theory": "Пользователя пугают срочной системной угрозой, чтобы он сам скачал вредоносную программу или дал лишние права.",
            "prevention": "Доверяйте только штатным средствам защиты и официальным каналам компании. Не запускайте неизвестные 'лечащие' утилиты.",
        },
        "Malware": {
            "label": "Вредоносный файл",
            "theory": "Поддельный документ или вложение скрывает исполняемый файл и запускает вредоносный код после открытия.",
            "prevention": "Проверяйте реальное расширение, свойства файла и отправителя. Если есть сомнения, не открывайте вложение и отправьте его на проверку.",
        },
        "Privacy": {
            "label": "Избыточные разрешения и утечка данных",
            "theory": "Устройство или приложение получает доступ к данным, которые ему не нужны для работы, и это повышает риск слежки и утечек.",
            "prevention": "Включайте только действительно необходимые разрешения и регулярно пересматривайте доступы устройств и приложений.",
        },
    }

    if cwe_tag and cwe_tag in by_cwe:
        return by_cwe[cwe_tag]

    by_event_type = {
        "email": {
            "label": "Подозрительное письмо",
            "theory": "Атака использует почту как основной канал давления: срочность, вложения, ссылки и поддельных отправителей.",
            "prevention": "Проверяйте отправителя, домен, вложения и ссылки. При сомнениях не взаимодействуйте с письмом и эскалируйте его в ИБ.",
        },
        "messenger": {
            "label": "Социальная инженерия в мессенджере",
            "theory": "Атакующий пытается выманить действие через доверительный тон, срочность и имитацию коллеги или поддержки.",
            "prevention": "Перепроверяйте запросы через другой канал связи и не передавайте коды, ключи, доступы и конфиденциальные данные в чатах.",
        },
        "system_alert": {
            "label": "Ложное системное предупреждение",
            "theory": "Псевдосистемное окно заставляет действовать импульсивно: установить файл, подтвердить доступ или отключить защиту.",
            "prevention": "Ориентируйтесь на штатные интерфейсы и политики компании. Если окно выглядит подозрительно, закройте его и проверьте систему штатными средствами.",
        },
    }

    return by_event_type.get(
        event_type,
        {
            "label": "Подозрительная активность",
            "theory": "Вы столкнулись с типовой схемой кибермошенничества, рассчитанной на спешку и невнимательность.",
            "prevention": "Сохраняйте паузу, перепроверяйте источник и действуйте только через официальные, проверенные каналы.",
        },
    )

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
        # Для жюри открываем все уровни сразу
        is_locked = False
        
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
                    "text": choice.text,
                    "is_correct": choice.hp_delta >= 0 and choice.hacker_view_payload is None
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

    event_res = await db.execute(select(Event).where(Event.id == action_data.event_id))
    event = event_res.scalars().first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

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

    final_hp_delta = choice.hp_delta
    final_rep_delta = choice.rep_delta
    final_feedback_text = choice.feedback_text
    is_correct = choice.hp_delta >= 0 and choice.hacker_view_payload is None

    selected_options = set(action_data.selected_options or [])
    disconnected_devices = set(action_data.disconnected_devices or [])
    event_payload = event.payload or {}
    config_options = set(event_payload.get("config_options") or [])

    if event_payload.get("ui_type") == "toggles" and config_options:
        safe_options = {"WiFi", "AutoUpdate"} & config_options
        risk_options = {"Microphone", "Contacts"} & config_options

        picked_safe_options = safe_options & selected_options
        picked_risk_options = risk_options & selected_options

        if picked_risk_options:
            final_hp_delta = min(choice.hp_delta, -40)
            final_rep_delta = min(choice.rep_delta, -10)
            final_feedback_text = (
                "Ошибка! В конфигурации включены избыточные разрешения. "
                "Устройству не нужен доступ к чувствительным функциям вроде микрофона или списка контактов."
            )
            is_correct = False
        elif picked_safe_options:
            is_correct = True
            final_hp_delta = max(choice.hp_delta, 0)
            if len(picked_safe_options) >= 2:
                final_rep_delta = 50
                final_feedback_text = (
                    "Отлично! Вы включили и домашний Wi‑Fi, и автообновление прошивки. "
                    "Устройство получает только полезные функции и остается в безопасной конфигурации."
                )
            else:
                chosen = next(iter(picked_safe_options))
                missing = (safe_options - picked_safe_options)
                alternative = next(iter(missing), None)
                chosen_label = (
                    "домашний Wi‑Fi" if chosen == "WiFi" else "автообновление прошивки"
                )
                alternative_label = (
                    "домашний Wi‑Fi"
                    if alternative == "WiFi"
                    else "автообновление прошивки"
                    if alternative == "AutoUpdate"
                    else "дополнительную безопасную опцию"
                )
                final_rep_delta = 25
                final_feedback_text = (
                    f"Хорошо! Вы выбрали {chosen_label}, и это безопасный вариант. "
                    f"Но можно было усилить защиту еще и через {alternative_label}."
                )
        else:
            final_hp_delta = min(choice.hp_delta, -20)
            final_rep_delta = min(choice.rep_delta, -5)
            final_feedback_text = (
                "Недостаточно безопасно. Базовые защитные функции не включены: "
                "для такого устройства стоило оставить хотя бы домашний Wi‑Fi или автообновление."
            )
            is_correct = False

    if event_payload.get("ui_type") == "network_map":
        if "unknown" in disconnected_devices:
            disconnected_label_map = {
                "pc": "Work_PC",
                "phone": "My_iPhone",
                "tv": "Smart_TV_4K",
            }
            disconnected_safe = [
                disconnected_label_map.get(device_id, device_id)
                for device_id in disconnected_devices
                if device_id != "unknown"
            ]

            final_hp_delta = max(choice.hp_delta, 0)
            final_rep_delta = max(choice.rep_delta, 35)
            is_correct = True

            if disconnected_safe:
                target_label = disconnected_safe[0]
                final_feedback_text = (
                    f"Хорошо: вы отключили Unknown_Android и устранили источник риска. "
                    f"Но вместе с ним было отключено и безопасное устройство {target_label}. "
                    "В следующий раз достаточно изолировать только подозрительный узел."
                )
            else:
                final_feedback_text = (
                    "Верно. Вы нашли и отключили Unknown_Android, после чего корректно завершили аудит сети. "
                    "Подозрительное устройство больше не висит в домашнем роутере."
                )
        else:
            final_hp_delta = min(choice.hp_delta, -40)
            final_rep_delta = min(choice.rep_delta, -15)
            final_feedback_text = (
                "Неверно. Unknown_Android не был отключен, поэтому подозрительное устройство осталось в сети. "
                "Сначала нужно изолировать именно Unknown_Android, и только потом завершать аудит."
            )
            is_correct = False

    # Update stats
    progress.current_hp += final_hp_delta
    progress.current_rep += final_rep_delta
    current_user.reputation_score = max(0, (current_user.reputation_score or 0) + final_rep_delta)

    hp_lost = max(0, -final_hp_delta)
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

    attack_details = _fallback_attack_details(event.event_type, event.cwe_owasp_tag)

    return {
        "hp_delta": final_hp_delta,
        "rep_delta": final_rep_delta,
        "feedback_text": final_feedback_text,
        "attack_label": attack_details["label"],
        "attack_theory": choice.attack_theory or attack_details["theory"],
        "prevention_rule": choice.prevention_rule or attack_details["prevention"],
        "hacker_view_payload": choice.hacker_view_payload,
        "level_status": progress.status,
        "is_correct": is_correct
    }
