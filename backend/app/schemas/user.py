from __future__ import annotations
import uuid
from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: uuid.UUID
    username: str
    email: EmailStr
    reputation_score: int
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)
