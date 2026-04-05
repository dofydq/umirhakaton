import uuid
from datetime import datetime
from typing import Optional, List
from sqlalchemy import String, Integer, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username: Mapped[str] = mapped_column(String, unique=True, index=True)
    email: Mapped[str] = mapped_column(String, unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String)
    reputation_score: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    is_superuser: Mapped[bool] = mapped_column(Boolean, default=False)
    max_unlocked_level: Mapped[int] = mapped_column(Integer, default=1)

    # Relationships
    progresses: Mapped[List["UserProgress"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    analytics: Mapped[List["UserAnalytics"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Level(Base):
    __tablename__ = "levels"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String)
    order_index: Mapped[int] = mapped_column(Integer)
    base_hp: Mapped[int] = mapped_column(Integer, default=100)
    base_rep: Mapped[int] = mapped_column(Integer, default=100)
    background_key: Mapped[str] = mapped_column(String, server_default="office", default="office")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    events: Mapped[List["Event"]] = relationship(back_populates="level", cascade="all, delete-orphan")


class Event(Base):
    __tablename__ = "events"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    level_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("levels.id"))
    order_index: Mapped[int] = mapped_column(Integer)
    event_type: Mapped[str] = mapped_column(String)
    payload: Mapped[dict] = mapped_column(JSONB)
    cwe_owasp_tag: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    # Relationships
    level: Mapped["Level"] = relationship(back_populates="events")
    choices: Mapped[List["EventChoice"]] = relationship(back_populates="event", cascade="all, delete-orphan")


class EventChoice(Base):
    __tablename__ = "event_choices"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id"))
    text: Mapped[str] = mapped_column(String)
    hp_delta: Mapped[int] = mapped_column(Integer)
    rep_delta: Mapped[int] = mapped_column(Integer)
    feedback_text: Mapped[str] = mapped_column(String)
    attack_theory: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    prevention_rule: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    hacker_view_payload: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    # Relationships
    event: Mapped["Event"] = relationship(back_populates="choices")


class UserProgress(Base):
    __tablename__ = "user_progress"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    level_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("levels.id"))
    current_hp: Mapped[int] = mapped_column(Integer)
    current_rep: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(Enum("in_progress", "completed", "failed", name="progress_status_enum"))
    completed_events: Mapped[List[uuid.UUID]] = mapped_column(ARRAY(UUID(as_uuid=True)), default=list)
    session_events: Mapped[List[uuid.UUID]] = mapped_column(ARRAY(UUID(as_uuid=True)), default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user: Mapped["User"] = relationship(back_populates="progresses")
    level: Mapped["Level"] = relationship()


class UserAnalytics(Base):
    __tablename__ = "user_analytics"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id"))
    choice_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("event_choices.id"))
    hp_lost: Mapped[int] = mapped_column(Integer)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    user: Mapped["User"] = relationship(back_populates="analytics")
    event: Mapped["Event"] = relationship()
    choice: Mapped["EventChoice"] = relationship()
