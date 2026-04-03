import asyncio
import os
import sys

# Ensure backend directory is in path
sys.path.insert(0, os.path.dirname(__file__))

from app.db.session import async_session_factory
from app.models.models import User, Level, Event, EventChoice

async def seed():
    async with async_session_factory() as session:
        # 1. Create a test user
        user = User(
            username="test_user",
            email="test@hack.com",
            hashed_password="hashed" # Using simple string for now per instruction
        )
        session.add(user)

        # 2. Create one Level
        level = Level(
            name="Офисная рутина",
            base_hp=100,
            base_rep=100,
            order_index=1,
            is_active=True
        )
        session.add(level)

        # Flush to obtain the IDs
        await session.flush()

        # 3. Create one Event
        event = Event(
            level_id=level.id,
            order_index=1,
            event_type="email",
            payload={
                "sender": "CEO <ceo@company.com>",
                "subject": "СРОЧНО: Оплата счета",
                "body": "Пожалуйста, срочно оплатите этот счет, я на встрече.",
                "attachment": "invoice_2024.exe"
            },
            cwe_owasp_tag="Phishing"
        )
        session.add(event)
        
        await session.flush()

        # 4. Create three EventChoices
        choice1 = EventChoice(
            event_id=event.id,
            text="Скачать файл и провести оплату",
            hp_delta=-40,
            rep_delta=0,
            feedback_text="Вредоносный файл скачан.",
            hacker_view_payload={"terminal": "Reverse shell connected"}
        )
        
        choice2 = EventChoice(
            event_id=event.id,
            text="Переслать в отдел ИБ",
            hp_delta=0,
            rep_delta=10,
            feedback_text="Отличная работа!",
            hacker_view_payload=None
        )
        
        choice3 = EventChoice(
            event_id=event.id,
            text="Проигнорировать письмо",
            hp_delta=0,
            rep_delta=-10,
            feedback_text="Безопасно, но начальник недоволен.",
            hacker_view_payload=None
        )

        session.add_all([choice1, choice2, choice3])

        await session.commit()
        print("Database successfully seeded with test data!")

if __name__ == "__main__":
    asyncio.run(seed())
