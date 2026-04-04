from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.auth import get_current_user
from app.db.session import async_session_factory
from app.models.models import Event, Level, User, UserAnalytics, UserProgress

router = APIRouter(prefix="/users", tags=["Users"])


async def get_db() -> AsyncSession:
    async with async_session_factory() as session:
        yield session


def get_league(reputation: int) -> str:
    if reputation <= 100:
        return "Новичок"
    if reputation <= 500:
        return "Специалист"
    if reputation <= 1000:
        return "Хакер"
    return "Архитектор"


async def get_actual_reputation(current_user: User, db: AsyncSession) -> int:
    reputation_res = await db.execute(
        select(UserProgress.current_rep, Level.base_rep)
        .join(Level, Level.id == UserProgress.level_id)
        .where(UserProgress.user_id == current_user.id)
    )

    derived_reputation = 0
    for current_rep, base_rep in reputation_res.all():
        derived_reputation += max(0, (current_rep or 0) - (base_rep or 0))

    if current_user.reputation_score > 0:
        return current_user.reputation_score

    return derived_reputation


@router.get("/me/stats")
async def get_my_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    user_id = current_user.id
    actual_reputation = await get_actual_reputation(current_user, db)

    total_scenarios_res = await db.execute(
        select(func.count(Level.id)).where(Level.is_active == True)
    )
    total_scenarios = total_scenarios_res.scalar() or 0

    completed_scenarios_res = await db.execute(
        select(func.count(UserProgress.id)).where(
            UserProgress.user_id == user_id,
            UserProgress.status == "completed",
        )
    )
    completed_scenarios = completed_scenarios_res.scalar() or 0

    total_attempts_res = await db.execute(
        select(func.count(UserAnalytics.id)).where(UserAnalytics.user_id == user_id)
    )
    total_attempts = total_attempts_res.scalar() or 0

    total_errors_res = await db.execute(
        select(func.count(UserAnalytics.id)).where(
            UserAnalytics.user_id == user_id,
            UserAnalytics.hp_lost > 0,
        )
    )
    total_errors = total_errors_res.scalar() or 0

    successful_reflections = max(total_attempts - total_errors, 0)
    success_rate = round((successful_reflections / total_attempts) * 100) if total_attempts else 0

    top_cwes_res = await db.execute(
        select(Event.cwe_owasp_tag, func.count(UserAnalytics.id).label("err_cnt"))
        .join(UserAnalytics, Event.id == UserAnalytics.event_id)
        .where(
            UserAnalytics.user_id == user_id,
            UserAnalytics.hp_lost > 0,
            Event.cwe_owasp_tag.is_not(None),
        )
        .group_by(Event.cwe_owasp_tag)
        .order_by(desc("err_cnt"))
        .limit(3)
    )
    top_cwes = [{"tag": row[0], "count": row[1]} for row in top_cwes_res.all()]

    return {
        "username": current_user.username,
        "reputation_score": actual_reputation,
        "league": get_league(actual_reputation),
        "total_scenarios": total_scenarios,
        "completed_scenarios": completed_scenarios,
        "total_attempts": total_attempts,
        "successful_reflections": successful_reflections,
        "success_rate": success_rate,
        "total_errors": total_errors,
        "top_cwes": top_cwes,
    }


@router.get("/leaderboard")
async def get_leaderboard(db: AsyncSession = Depends(get_db)):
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
    db: AsyncSession = Depends(get_db),
):
    total_levels_res = await db.execute(
        select(func.count(Level.id)).where(Level.is_active == True)
    )
    total_levels = total_levels_res.scalar() or 0

    if total_levels == 0:
        raise HTTPException(status_code=400, detail="В системе пока нет доступных уровней.")

    completed_levels_res = await db.execute(
        select(func.count(UserProgress.id)).where(
            UserProgress.user_id == current_user.id,
            UserProgress.status == "completed",
        )
    )
    completed_levels = completed_levels_res.scalar() or 0

    if completed_levels < total_levels:
        return {
            "eligible": False,
            "message": (
                "Для сертификата необходимо пройти все уровни. "
                f"Сейчас пройдено: {completed_levels} из {total_levels}."
            ),
        }

    actual_reputation = await get_actual_reputation(current_user, db)

    return {
        "eligible": True,
        "certificate": {
            "uuid": str(current_user.id),
            "name": current_user.username,
            "issue_date": current_user.created_at.isoformat(),
            "league": get_league(actual_reputation),
        },
    }
