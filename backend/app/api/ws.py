import json
from typing import Dict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from jose import jwt, JWTError

from app.core.security import SECRET_KEY, ALGORITHM

# Мы не используем prefix="/api/v1/ws" для основного роутера, 
# чтобы точно соответствовать требованию `ws://.../ws/{token}`
router = APIRouter(tags=["WebSockets"])

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, websocket: WebSocket, user_id: str):
        await websocket.accept()
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: str):
        if user_id in self.active_connections:
            del self.active_connections[user_id]

    async def send_personal_json(self, data: dict, user_id: str):
        websocket = self.active_connections.get(user_id)
        if websocket:
            await websocket.send_json(data)
            
    async def broadcast_json(self, data: dict):
        for connection in self.active_connections.values():
            await connection.send_json(data)

manager = ConnectionManager()

def get_user_id_from_token(token: str) -> str | None:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None

@router.websocket("/ws/{token}")
async def websocket_endpoint(websocket: WebSocket, token: str):
    user_id = get_user_id_from_token(token)
    
    if not user_id:
        print(f"DEBUG: WebSocket rejected for token {token[:10]}...")
        await websocket.close(code=4001, reason="Invalid credentials")
        return
        
    print(f"DEBUG: WebSocket connected for user {user_id}")
    await manager.connect(websocket, user_id)
    
    try:
        while True:
            # Ждем данных от клиента
            data = await websocket.receive_text()
            try:
                parsed_data = json.loads(data)
                if parsed_data.get("type") == "ping":
                    # Возвращаем HACKER_TYPING на пинг для демонстрации эффекта
                    await manager.send_personal_json({"type": "HACKER_TYPING", "duration": 4000}, user_id)
            except json.JSONDecodeError:
                pass
                
    except WebSocketDisconnect:
        print(f"DEBUG: WebSocket disconnected for user {user_id}")
        manager.disconnect(user_id)
    except Exception as e:
        print(f"DEBUG: WebSocket ERROR for user {user_id}: {str(e)}")
        manager.disconnect(user_id)

@router.post("/trigger/{user_id}")
async def trigger_hacker_action(user_id: str):
    """
    Эндпоинт для генерации сообщения hacker_action, чтобы инициировать 
    визуальный эффект взлома на фронтенде.
    """
    payload = {
        "type": "hacker_action",
        "payload": {
            "effect": "glitch",
            "message": "WARNING: System compromised. Hacker action detected!"
        }
    }
    await manager.send_personal_json(payload, user_id)
    return {"status": "event sent", "user_id": user_id}
