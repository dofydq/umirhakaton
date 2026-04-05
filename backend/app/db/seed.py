"""
seed.py — Идемпотентный скрипт наполнения базы данных.
Использует модульную структуру уровней из папки levels/.
"""
import asyncio
import os
import sys
import uuid

# Добавляем корень проекта в путь
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import async_session_factory
from app.models.models import Level, User
from app.core.security import get_password_hash

# Импортируем загрузчики уровней
from app.db.levels import seed_level1, seed_level2, seed_level3

async def seed_database(db: AsyncSession) -> None:
    print("🗑️  Очистка старых данных...")
    await db.execute(text("TRUNCATE TABLE user_analytics CASCADE"))
    await db.execute(text("TRUNCATE TABLE user_progress CASCADE"))
    await db.execute(text("TRUNCATE TABLE event_choices CASCADE"))
    await db.execute(text("TRUNCATE TABLE events CASCADE"))
    await db.execute(text("TRUNCATE TABLE levels CASCADE"))
    await db.execute(text("TRUNCATE TABLE users CASCADE"))
    await db.flush()

    print("👤 Создание тестового пользователя...")
    test_user = User(
        username="testuser",
        email="testuser@test.ru",
        hashed_password=get_password_hash("testuser"),
        max_unlocked_level=10
    )
    db.add(test_user)
    await db.flush()

    L1_ID = uuid.UUID("11111111-1111-1111-1111-111111111111")
    L2_ID = uuid.UUID("22222222-2222-2222-2222-222222222222")
    L3_ID = uuid.UUID("33333333-3333-3333-3333-333333333333")

    print("🛠️  Загрузка уровней...")

    # Уровень 1
    level1 = Level(id=L1_ID, name="Безопасное общение", order_index=1, base_hp=100, base_rep=100, background_key="office", is_active=True)
    db.add(level1); await db.flush()
    await seed_level1(db, L1_ID)

    # Уровень 2
    level2 = Level(id=L2_ID, name="Защита устройств", order_index=2, base_hp=100, base_rep=100, background_key="home", is_active=True)
    db.add(level2); await db.flush()
    await seed_level2(db, L2_ID)

    # Уровень 3
    level3 = Level(id=L3_ID, name="Безопасность в городе", order_index=3, base_hp=100, base_rep=100, background_key="cafe", is_active=True)
    db.add(level3); await db.flush()
    await seed_level3(db, L3_ID)

    await db.commit()
    print("✅ База данных успешно наполнена: 3 уровня (модульно).")

async def main() -> None:
    async with async_session_factory() as db:
        await seed_database(db)

if __name__ == "__main__":
    asyncio.run(main())
