from __future__ import annotations
import uuid
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict

class EventChoiceResponse(BaseModel):
    id: uuid.UUID
    text: str
    is_correct: bool
    hp_delta: Optional[int] = None
    rep_delta: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)

class EventResponse(BaseModel):
    id: uuid.UUID
    event_type: str
    payload: Dict[str, Any]
    choices: list['EventChoiceResponse']

    model_config = ConfigDict(from_attributes=True)

class HistoryItemResponse(BaseModel):
    event_id: uuid.UUID
    event_type: str
    payload: Dict[str, Any]
    choice_text: str
    is_correct: bool
    timestamp: str

    model_config = ConfigDict(from_attributes=True)

class BackgroundMessageResponse(BaseModel):
    event_type: str
    payload: Dict[str, Any]
    timestamp: str

class LevelStateResponse(BaseModel):
    level_id: Optional[uuid.UUID] = None
    background_key: str = "office"
    current_hp: int
    current_rep: int
    next_event: Optional['EventResponse'] = None
    history: List[HistoryItemResponse] = []
    background_history: List[BackgroundMessageResponse] = []
    status: str = "in_progress"

    model_config = ConfigDict(from_attributes=True)

class GameActionIn(BaseModel):
    event_id: uuid.UUID
    choice_id: uuid.UUID
    selected_options: Optional[List[str]] = None
    disconnected_devices: Optional[List[str]] = None

class GameActionOut(BaseModel):
    hp_delta: int
    rep_delta: int
    feedback_text: str
    attack_label: Optional[str] = None
    attack_theory: Optional[str] = None
    prevention_rule: Optional[str] = None
    hacker_view_payload: Optional[Dict[str, Any]]
    level_status: str
    is_correct: bool
    
    model_config = ConfigDict(from_attributes=True)

class LevelCreate(BaseModel):
    name: str
    base_hp: int = 100
    base_rep: int = 100
    order_index: int
    background_key: str = "office"
    is_active: bool = True

class EventChoiceCreate(BaseModel):
    text: str
    hp_delta: int
    rep_delta: int
    feedback_text: Optional[str] = None
    hacker_view_payload: Optional[Dict[str, Any]] = None

class EventCreate(BaseModel):
    level_id: uuid.UUID
    order_index: int
    event_type: str
    payload: Dict[str, Any]
    cwe_owasp_tag: Optional[str] = None
    choices: list['EventChoiceCreate']
