from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api import game, auth, users, ws, knowledge, admin
from app.core.limiter import limiter
from app.core.exceptions import setup_exception_handlers

app = FastAPI(title="Cybersecurity Simulator API")
app.state.limiter = limiter

setup_exception_handlers(app)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex="http://(localhost|127\.0\.0\.1)(:[0-9]+)?",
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
