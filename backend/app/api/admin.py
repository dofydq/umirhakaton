import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import async_session_factory
from app.models.models import User, Level, Event, EventChoice
from app.api.auth import get_current_user
from app.schemas.game import LevelCreate, EventCreate

router = APIRouter(prefix="/api/v1/admin", tags=["Admin"])

async def get_db() -> AsyncSession:
    async with async_session_factory() as session:
        yield session

async def get_admin_user(current_user: User = Depends(get_current_user)):
    if not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="Not enough privileges")
    return current_user

@router.post("/levels", dependencies=[Depends(get_admin_user)])
async def create_level(level_in: LevelCreate, db: AsyncSession = Depends(get_db)):
    level = Level(**level_in.model_dump())
    db.add(level)
    await db.commit()
    await db.refresh(level)
    return level

@router.post("/events", dependencies=[Depends(get_admin_user)])
async def create_event(event_in: EventCreate, db: AsyncSession = Depends(get_db)):
    event_data = event_in.model_dump()
    choices_data = event_data.pop("choices", [])
    
    event = Event(**event_data)
    db.add(event)
    await db.flush()
    
    for choice_data in choices_data:
        choice = EventChoice(**choice_data, event_id=event.id)
        db.add(choice)
        
    await db.commit()
    return {"status": "ok", "event_id": str(event.id)}
