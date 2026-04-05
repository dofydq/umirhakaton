# 🛡 CyberSim — Интерактивный Симулятор Кибербезопасности

> Хакатон 2026 · Финальный проект

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-green?logo=fastapi)](https://fastapi.tiangolo.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?logo=postgresql)](https://www.postgresql.org)
[![WebSockets](https://img.shields.io/badge/WebSockets-realtime-purple?logo=socket.io)](https://websockets.readthedocs.io)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://docs.docker.com/compose)

---

## Что это такое

CyberSim — браузерная ролевая игра, обучающая сотрудников компаний противодействию кибератакам. Игрок читает фишинговые письма, сообщения в мессенджерах и системные оповещения, принимает решения — и получает моментальный фидбек с объяснением уязвимости (CWE/OWASP).

При неверном выборе — запускается кинематографичная «Консоль хакера» (Hacker View), затем экран Game Over. При правильном — наращивается репутация. По итогу выдаётся именной сертификат с QR-кодом для верификации.

---

## 🚀 Быстрый старт (одна команда)

```bash
git clone <repo-url>
cd hakaton
docker-compose up -d
```

При первом запуске будет автоматически:
1. Поднята база данных PostgreSQL
2. Применены миграции Alembic
3. Заполнена база 3 игровыми сценариями (seed)
4. Запущен API-сервер и фронтенд

**Доступные адреса:**

| Сервис | URL |
|---|---|
| 🎮 **Игра (Frontend)** | [http://localhost](http://localhost) |
| 📖 **API Swagger UI** | [http://localhost/api/v1/docs](http://localhost/api/v1/docs) |
| 🔌 **WebSocket** | `ws://localhost/api/v1/ws/{token}` |
| 🛡️ **Nginx Proxy** | Порты 80 (HTTP) и 443 (HTTPS) |

---

## 🎮 Игровой процесс

```
Рабочий стол → Secure Mail → Читаешь письмо → Делаешь выбор
                                                    │
                           ┌───────────────────────┤
                           │                        │
                    Ошибка (HP--)             Правильно (Rep++)
                           │
               ┌───── Hacker View ─────┐
               │  [SUCCESS] Payload...  │
               │  Прогресс-бар взлома   │
               └────────────────────────┘
                           │
                    HP == 0 → GAME OVER
                    HP > 0  → Следующее событие
```

---

## 📚 Сценарии в базе (3 уровня, 6 событий)

| Уровень | Тема | Атаки |
|---|---|---|
| 🏢 Офисная рутина | Офис | Фишинг (CWE-79), Соц. инженерия (CWE-287) |
| 🏠 Удалёнка из дома | Дом | Слабые пароли (CWE-1188), Вредоносное вложение (CWE-434) |
| ☕ Кофе-брейк | Кофейня | MITM / Evil Twin атака |

---

## 🔑 Секретные шорткаты (для live-демо)

> Работают только в браузере, не видны пользователю.

| Комбинация | Действие |
|---|---|
| `Ctrl + Shift + 1` | Восстановить HP до 100, выйти из Hacker Mode |
| `Ctrl + Shift + 2` | Показать уведомление «Алексей печатает...» (WebSocket demo) |

---

## 🏗 Стек технологий

| Слой | Технологии |
|---|---|
| **Фронтенд** | Next.js 14, React 18, Zustand, Tailwind CSS, Framer Motion |
| **Графики** | Recharts (Radar, Donut) |
| **Бэкенд** | FastAPI, SQLAlchemy (async), Alembic, asyncpg |
| **БД** | PostgreSQL 15 |
| **Реалтайм** | WebSockets (FastAPI native) |
| **Сертификат** | qrcode.react, html2canvas, jsPDF |
| **Инфра** | Docker, Docker Compose |

---

## 📁 Структура проекта

```
hakaton/
├── docker-compose.yml          # Одна команда запуска
├── backend/
│   ├── Dockerfile
│   ├── start.sh                # Entrypoint: wait-db → migrate → seed → uvicorn
│   ├── requirements.txt
│   └── app/
│       ├── main.py             # FastAPI app, CORS, routes
│       ├── api/                # game.py, auth.py, users.py, ws.py
│       ├── db/
│       │   ├── session.py
│       │   └── seed.py         # 3 уровня, 6 событий, 13 выборов
│       └── models/models.py    # Level → Event → EventChoice
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── app/
        │   ├── page.tsx            # Главная + God Mode шорткаты
        │   └── verify/[id]/page.tsx # QR верификация сертификата
        ├── components/
        │   ├── game/
        │   │   ├── EmailClient.tsx     # Почтовый клиент
        │   │   ├── HackerConsole.tsx   # Терминал взломщика
        │   │   ├── GameOverScreen.tsx  # Экран поражения
        │   │   ├── FeedbackModal.tsx   # Обратная связь
        │   │   └── Dashboard.tsx       # Личный кабинет + сертификат
        │   └── layout/
        │       └── Monitor.tsx     # Основной монитор с эффектами
        ├── store/gameStore.ts      # Zustand: всё состояние игры
        └── hooks/useGameWebSocket.ts # WS-хук с reconnect
```

---

## 🧪 Сидирование вручную (при разработке)

```bash
docker exec hakaton-api-1 python -m app.db.seed
```

---

## 🔒 Безопасность

- Guest auth через JWT (Postman-friendly)
- **Nginx Reverse Proxy**: вся маршрутизация через единый шлюз
- Все игровые действия авторизованы через `Bearer` токен

---

*Сделано за хакатон · CyberSim Team · 2026*
