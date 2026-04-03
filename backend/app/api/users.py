import uuid
from typing import Any, Dict
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from app.db.session import async_session_factory
from app.models.models import User, UserProgress, UserAnalytics, Event, Level
from app.api.auth import get_current_user

router = APIRouter(prefix="/api/v1/users", tags=["Users"])

async def get_db() -> AsyncSession:
    async with async_session_factory() as session:
        yield session

def get_league(reputation: int) -> str:
    if reputation <= 100:
        return "Новичок"
    elif reputation <= 500:
        return "Специалист"
    elif reputation <= 1000:
        return "Хакер"
    else:
        return "Архитектор"

@router.get("/me/stats")
async def get_my_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Dict[str, Any]:
    user_id = current_user.id
    
    # Общее количество ошибок (потери HP)
    result = await db.execute(
        select(func.count(UserAnalytics.id)).where(
            UserAnalytics.user_id == user_id,
            UserAnalytics.hp_lost > 0
        )
    )
    total_errors = result.scalar() or 0
    
    # Самые частые теги CWE (Топ-3 уязвимости)
    result = await db.execute(
        select(Event.cwe_owasp_tag, func.count(UserAnalytics.id).label("err_cnt"))
        .join(UserAnalytics, Event.id == UserAnalytics.event_id)
        .where(
            UserAnalytics.user_id == user_id, 
            UserAnalytics.hp_lost > 0, 
            Event.cwe_owasp_tag != None
        )
        .group_by(Event.cwe_owasp_tag)
        .order_by(desc("err_cnt"))
        .limit(3)
    )
    top_cwes = [{"tag": row[0], "count": row[1]} for row in result.all()]

    return {
        "reputation_score": current_user.reputation_score,
        "league": get_league(current_user.reputation_score),
        "total_errors": total_errors,
        "top_cwes": top_cwes
    }

@router.get("/leaderboard")
async def get_leaderboard(db: AsyncSession = Depends(get_db)):
    # Топ-10 пользователей по reputation_score
    result = await db.execute(
        select(User.username, User.reputation_score)
        .order_by(desc(User.reputation_score))
        .limit(10)
    )
    
    users = [{"username": row[0], "score": row[1]} for row in result.all()]
    return {"leaderboard": users}

@router.get("/me/certificate")
async def get_certificate(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Узнаем сколько всего существует активных уровней
    result = await db.execute(
        select(func.count(Level.id)).where(Level.is_active == True)
    )
    total_levels = result.scalar() or 0
    
    if total_levels == 0:
        raise HTTPException(status_code=400, detail="В системе еще нет доступных уровней.")

    # Считаем, сколько уровней пройдено пользователем
    result = await db.execute(
        select(func.count(UserProgress.id)).where(
            UserProgress.user_id == current_user.id,
            UserProgress.status == "completed"
        )
    )
    completed_levels = result.scalar() or 0
    
    # Если прошел не все
    if completed_levels < total_levels:
        return {
            "eligible": False,
            "message": f"Для сертификата необходимо пройти все уровни. На данный момент пройдено: {completed_levels} из {total_levels}."
        }
        
    # Если прошел все - генерируем сертификат
    return {
        "eligible": True,
        "certificate": {
            "uuid": str(uuid.uuid4()),  # Уникальный номер сертификата для проверки
            "name": current_user.username,
            "issue_date": datetime.utcnow().isoformat(),
            "league": get_league(current_user.reputation_score)
        }
    }
