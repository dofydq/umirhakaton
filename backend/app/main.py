from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api import game, auth, users, ws, knowledge, admin
from app.core.limiter import limiter
from app.core.exceptions import setup_exception_handlers

app = FastAPI(title="Cybersecurity Simulator API")
app.state.limiter = limiter

setup_exception_handlers(app)

@app.on_event("startup")
async def on_startup():
    from app.db.session import engine
    from sqlalchemy import text
    async with engine.connect() as conn:
        # Idempotent migration: add column if not exists and unlock levels for jury
        await conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS max_unlocked_level INTEGER DEFAULT 1"))
        await conn.execute(text("UPDATE users SET max_unlocked_level = 10"))
        await conn.commit()

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex="https?://(localhost|127\.0\.0\.1)(:[0-9]+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Минимальный набор роутов без Middleware для отладки
app.include_router(auth.router, prefix="/api/v1")
app.include_router(game.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(ws.router, prefix="/api/v1")
app.include_router(knowledge.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")

@app.get("/health")
async def health_check():
    return {"status": "ok"}
