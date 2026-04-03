import os
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

# Get DATABASE_URL or use a default
DATABASE_URL = os.getenv(
    "POSTGRES_URL", 
    "postgresql+asyncpg://user:password@localhost:5432/simulator"
)

# Setup the asynchronous engine
engine = create_async_engine(DATABASE_URL, echo=False)

# Setup the sessionmaker, strictly honoring expire_on_commit=False
async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)
