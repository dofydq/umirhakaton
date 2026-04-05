import asyncio
import os
import sys
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

# Ensure backend directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), ".")))

DATABASE_URL = os.getenv(
    "POSTGRES_URL", 
    "postgresql+asyncpg://user:password@localhost:5432/simulator"
)

async def migrate():
    engine = create_async_engine(DATABASE_URL)
    async with engine.connect() as conn:
        print("Migrating database...")
        # Check if column exists is postgres specific
        await conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS max_unlocked_level INTEGER DEFAULT 1"))
        await conn.commit()
        print("Migration complete!")

if __name__ == "__main__":
    asyncio.run(migrate())
