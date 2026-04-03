#!/bin/bash
set -e

# ─────────────────────────────────────────────────────────────
# CyberSim Entrypoint — автоматическая инициализация при старте
# ─────────────────────────────────────────────────────────────

DB_HOST="${DB_HOST:-db}"
DB_PORT="${DB_PORT:-5432}"
MAX_RETRIES=30

echo "╔══════════════════════════════════════════╗"
echo "║   CyberSim API — Starting up...          ║"
echo "╚══════════════════════════════════════════╝"

# 1. Ожидание PostgreSQL (без внешних зависимостей)
echo ""
echo "⏳ Waiting for PostgreSQL at ${DB_HOST}:${DB_PORT}..."
for i in $(seq 1 $MAX_RETRIES); do
    if python -c "
import socket, sys
try:
    s = socket.create_connection(('${DB_HOST}', ${DB_PORT}), timeout=1)
    s.close()
    sys.exit(0)
except Exception:
    sys.exit(1)
" 2>/dev/null; then
        echo "✅ PostgreSQL is ready! (attempt ${i}/${MAX_RETRIES})"
        break
    fi
    if [ "$i" -eq "$MAX_RETRIES" ]; then
        echo "❌ PostgreSQL did not become ready in time. Exiting."
        exit 1
    fi
    echo "   → Not ready yet, retrying in 2s... (${i}/${MAX_RETRIES})"
    sleep 2
done

# 2. Применить миграции Alembic
echo ""
echo "📦 Running Alembic migrations (alembic upgrade head)..."
alembic upgrade head
echo "✅ Migrations applied."

# 3. Сидировать базу данных
echo ""
echo "🌱 Seeding database with game scenarios..."
python -m app.db.seed
echo "✅ Database seeded."

# 4. Стартовать сервер
echo ""
echo "🚀 Starting Uvicorn server on 0.0.0.0:8000..."
echo ""
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
