
import asyncio
import uuid
from sqlalchemy import select
from app.db.session import async_session_factory
from app.models.models import UserProgress, Event, User

async def inspect_progress():
    async with async_session_factory() as db:
        # Get the first user (usually the one playing)
        res = await db.execute(select(User).limit(1))
        user = res.scalar_one_or_none()
        if not user:
            print("No user found")
            return

        print(f"User: {user.username} (ID: {user.id})")

        res = await db.execute(
            select(UserProgress)
            .where(UserProgress.user_id == user.id)
            .order_by(UserProgress.id.desc())
        )
        progresses = res.scalars().all()
        
        for p in progresses:
            print(f"\nProgress ID: {p.id}")
            print(f"Level ID: {p.level_id}")
            print(f"Status: {p.status}")
            print(f"Completed Events (Count: {len(p.completed_events)}): {p.completed_events}")
            print(f"Session Events (Count: {len(p.session_events)}): {p.session_events}")
            
            # Check if there are any events for this level not in session_events
            ev_res = await db.execute(select(Event.id).where(Event.level_id == p.level_id))
            all_ev_ids = [row[0] for row in ev_res.all()]
            print(f"Total events in DB for this level: {len(all_ev_ids)}")
            
            missing = [eid for eid in all_ev_ids if eid not in p.session_events]
            if missing:
                print(f"⚠️ Events missing from session_events: {missing}")

if __name__ == "__main__":
    asyncio.run(inspect_progress())
