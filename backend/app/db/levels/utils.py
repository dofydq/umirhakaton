import uuid
from app.models.models import Event, EventChoice

def event(level_id, order: int, event_type: str, payload: dict, cwe_tag: str | None = None) -> Event:
    return Event(
        level_id=level_id,
        order_index=order,
        event_type=event_type,
        payload=payload,
        cwe_owasp_tag=cwe_tag,
    )

def choice(
    event_id, 
    text: str, 
    hp_delta: int, 
    rep_delta: int, 
    feedback_text: str, 
    hacker_view_payload: dict | None = None,
    attack_theory: str | None = None,
    prevention_rule: str | None = None
) -> EventChoice:
    return EventChoice(
        event_id=event_id,
        text=text,
        hp_delta=hp_delta,
        rep_delta=rep_delta,
        feedback_text=feedback_text,
        attack_theory=attack_theory,
        prevention_rule=prevention_rule,
        hacker_view_payload=hacker_view_payload,
    )
