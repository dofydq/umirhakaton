from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.auth import get_current_user
from app.db.session import async_session_factory
from app.models.models import User
from app.services.certificates import (
    build_certificate_response,
    generate_certificate_pdf,
    get_user_certificate_snapshot,
)

router = APIRouter(prefix="/certificate", tags=["Certificate"])


async def get_db() -> AsyncSession:
    async with async_session_factory() as session:
        yield session


def get_base_url(request: Request) -> str:
    return str(request.base_url).rstrip("/")


@router.get("/verify/{user_id}")
async def verify_certificate(
    user_id: UUID,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден.")

    try:
        snapshot = await get_user_certificate_snapshot(db, user)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if not snapshot["eligible"]:
        raise HTTPException(status_code=404, detail="Сертификат для этого пользователя еще не доступен.")

    return {
        "verified": True,
        "certificate_id": snapshot["certificate_id"],
        "name": snapshot["name"],
        "score": snapshot["score"],
        "league": snapshot["league"],
        "issue_date": snapshot["issue_date"].isoformat(),
        "completed_levels": snapshot["completed_levels"],
        "total_levels": snapshot["total_levels"],
        "verify_url": f"{get_base_url(request)}/api/v1/certificate/verify/{snapshot['user_id']}",
    }


@router.get("/{user_id}")
async def download_certificate_pdf(
    user_id: UUID,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if current_user.id != user_id and not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="Нет доступа к чужому сертификату.")

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден.")

    try:
        snapshot = await get_user_certificate_snapshot(db, user)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if not snapshot["eligible"]:
        raise HTTPException(
            status_code=400,
            detail=(
                "Сертификат пока недоступен: "
                f"пройдено {snapshot['completed_levels']} из {snapshot['total_levels']} сценариев."
            ),
        )

    base_url = get_base_url(request)
    verify_url = f"{base_url}/api/v1/certificate/verify/{snapshot['user_id']}"
    pdf_bytes = generate_certificate_pdf(snapshot, verify_url)
    filename = f"cybersim-certificate-{snapshot['user_id']}.pdf"

    return StreamingResponse(
        iter([pdf_bytes]),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
