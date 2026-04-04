import io
import uuid
from datetime import datetime
from typing import Any, Dict

import qrcode
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.models import Level, User, UserAnalytics, UserProgress


def get_league(reputation: int) -> str:
    if reputation <= 100:
        return "Новичок"
    if reputation <= 500:
        return "Специалист"
    if reputation <= 1000:
        return "Хакер"
    return "Архитектор"


async def get_user_reputation_score(db: AsyncSession, user: User) -> int:
    reputation_res = await db.execute(
        select(UserProgress.current_rep, Level.base_rep)
        .join(Level, Level.id == UserProgress.level_id)
        .where(UserProgress.user_id == user.id)
    )

    derived_reputation = 0
    for current_rep, base_rep in reputation_res.all():
        derived_reputation += max(0, (current_rep or 0) - (base_rep or 0))

    if user.reputation_score > 0:
        return user.reputation_score

    return derived_reputation


async def get_user_certificate_snapshot(db: AsyncSession, user: User) -> Dict[str, Any]:
    total_levels_res = await db.execute(
        select(func.count(Level.id)).where(Level.is_active == True)
    )
    total_levels = total_levels_res.scalar() or 0

    if total_levels == 0:
        raise ValueError("В системе пока нет доступных уровней.")

    completed_levels_res = await db.execute(
        select(func.count(UserProgress.id)).where(
            UserProgress.user_id == user.id,
            UserProgress.status == "completed",
        )
    )
    completed_levels = completed_levels_res.scalar() or 0

    score = await get_user_reputation_score(db, user)

    latest_activity_res = await db.execute(
        select(func.max(UserAnalytics.timestamp)).where(UserAnalytics.user_id == user.id)
    )
    latest_activity = latest_activity_res.scalar_one_or_none() or user.created_at or datetime.utcnow()

    certificate_id = str(
        uuid.uuid5(
            uuid.NAMESPACE_URL,
            f"cybersim-certificate:{user.id}:{completed_levels}:{total_levels}:{score}",
        )
    )

    return {
        "eligible": completed_levels >= total_levels,
        "certificate_id": certificate_id,
        "name": user.username,
        "score": score,
        "league": get_league(score),
        "issue_date": latest_activity,
        "completed_levels": completed_levels,
        "total_levels": total_levels,
        "user_id": str(user.id),
    }


def build_certificate_response(snapshot: Dict[str, Any], base_url: str) -> Dict[str, Any]:
    base = base_url.rstrip("/")

    if not snapshot["eligible"]:
        return {
            "eligible": False,
            "message": (
                "Для сертификата необходимо пройти все уровни. "
                f"Сейчас пройдено: {snapshot['completed_levels']} из {snapshot['total_levels']}."
            ),
        }

    verify_url = f"{base}/api/v1/certificate/verify/{snapshot['user_id']}"
    pdf_url = f"{base}/api/v1/certificate/{snapshot['user_id']}"

    return {
        "eligible": True,
        "certificate": {
            "uuid": snapshot["certificate_id"],
            "name": snapshot["name"],
            "issue_date": snapshot["issue_date"].isoformat(),
            "league": snapshot["league"],
            "score": snapshot["score"],
            "completed_levels": snapshot["completed_levels"],
            "total_levels": snapshot["total_levels"],
            "verify_url": verify_url,
            "pdf_url": pdf_url,
        },
    }


def generate_certificate_pdf(snapshot: Dict[str, Any], verify_url: str) -> bytes:
    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    pdf.setTitle("CyberSim Certificate")
    pdf.setAuthor("CyberSim")
    pdf.setSubject("Verified Cybersecurity Training Certificate")

    pdf.setFillColor(colors.HexColor("#07111f"))
    pdf.rect(0, 0, width, height, fill=1, stroke=0)

    pdf.setFillColor(colors.HexColor("#0f1d34"))
    pdf.roundRect(18 * mm, 18 * mm, width - 36 * mm, height - 36 * mm, 8 * mm, fill=1, stroke=0)

    pdf.setFillColor(colors.HexColor("#24d2ff"))
    pdf.rect(18 * mm, height - 42 * mm, width - 36 * mm, 10 * mm, fill=1, stroke=0)

    pdf.setFillColor(colors.white)
    pdf.setFont("Helvetica-Bold", 24)
    pdf.drawString(26 * mm, height - 58 * mm, "CyberSim Certificate")

    pdf.setFont("Helvetica", 11)
    pdf.setFillColor(colors.HexColor("#c7d2e3"))
    pdf.drawString(26 * mm, height - 66 * mm, "Verified completion of the cybersecurity simulation program")

    pdf.setFillColor(colors.HexColor("#94a3b8"))
    pdf.setFont("Helvetica", 10)
    pdf.drawString(26 * mm, height - 88 * mm, "Awarded to")

    pdf.setFillColor(colors.white)
    pdf.setFont("Helvetica-Bold", 26)
    pdf.drawString(26 * mm, height - 101 * mm, str(snapshot["name"]))

    pdf.setStrokeColor(colors.HexColor("#1f334f"))
    pdf.line(26 * mm, height - 106 * mm, width - 26 * mm, height - 106 * mm)

    stats = [
        ("Final score", str(snapshot["score"])),
        ("League", snapshot["league"]),
        ("Scenarios completed", f"{snapshot['completed_levels']} / {snapshot['total_levels']}"),
        ("Issued at", snapshot["issue_date"].strftime("%Y-%m-%d %H:%M UTC")),
        ("Certificate ID", snapshot["certificate_id"][:18].upper()),
    ]

    top_y = height - 128 * mm
    left_x = 26 * mm
    row_gap = 14 * mm

    for index, (label, value) in enumerate(stats):
        y = top_y - index * row_gap
        pdf.setFillColor(colors.HexColor("#7dd3fc"))
        pdf.setFont("Helvetica", 9)
        pdf.drawString(left_x, y + 5 * mm, label.upper())

        pdf.setFillColor(colors.white)
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(left_x, y, value)

    qr = qrcode.QRCode(box_size=8, border=1)
    qr.add_data(verify_url)
    qr.make(fit=True)
    qr_image = qr.make_image(fill_color="black", back_color="white")
    qr_bytes = io.BytesIO()
    qr_image.save(qr_bytes, format="PNG")
    qr_bytes.seek(0)

    qr_size = 42 * mm
    qr_x = width - 72 * mm
    qr_y = 34 * mm

    pdf.setFillColor(colors.white)
    pdf.roundRect(qr_x - 4 * mm, qr_y - 4 * mm, qr_size + 8 * mm, qr_size + 8 * mm, 4 * mm, fill=1, stroke=0)
    pdf.drawImage(ImageReader(qr_bytes), qr_x, qr_y, width=qr_size, height=qr_size, mask="auto")

    pdf.setFillColor(colors.HexColor("#c7d2e3"))
    pdf.setFont("Helvetica", 10)
    pdf.drawString(qr_x - 2 * mm, qr_y - 10 * mm, "Scan to verify")

    pdf.setFillColor(colors.HexColor("#7dd3fc"))
    pdf.setFont("Helvetica", 8)
    pdf.drawString(26 * mm, 28 * mm, "CyberSim trains phishing resistance, secure habits, and cyber awareness.")

    pdf.save()
    buffer.seek(0)
    return buffer.getvalue()
