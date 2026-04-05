# Начальная структура проекта (Folder Structure)

Разверни следующую структуру директорий и файлов. Это базовый скелет для старта разработки.

```text
cyber-simulator/
├── .env                     # Общие переменные окружения (БД, JWT секреты)
├── docker-compose.yml       # Оркестрация: db, redis, backend, frontend
│
├── frontend/                # Next.js App Router
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── src/
│   │   ├── app/             # Роуты (Pages)
│   │   │   ├── layout.tsx   # Глобальный layout (подключение провайдеров, шрифтов)
│   │   │   ├── page.tsx     # Лендинг / Вход в систему
│   │   │   ├── dashboard/   # Личный кабинет (статистика, сертификаты)
│   │   │   └── play/        # Игровой движок (стейт-машина новеллы)
│   │   ├── components/      # UI элементы
│   │   │   ├── ui/          # Базовые (Buttons, Cards, Modals)
│   │   │   └── game/        # Игровые (EmailClient, Messenger, HackerConsole)
│   │   ├── lib/             # Утилиты, API клиенты (Axios/Fetch), Zod схемы
│   │   └── store/           # Zustand сторы (gameStore.ts, userStore.ts)
│
└── backend/                 # FastAPI
    ├── Dockerfile
    ├── requirements.txt
    ├── alembic.ini          # Конфиг миграций
    ├── app/
    │   ├── main.py          # Точка входа, инициализация FastAPI
    │   ├── core/            # Конфиги, безопасность (JWT, хеширование)
    │   ├── api/             # Эндпоинты (роутеры)
    │   │   ├── auth.py      # Регистрация, логин
    │   │   ├── game.py      # Получение сценариев, сохранение прогресса
    │   │   └── ws.py        # WebSocket эндпоинты
    │   ├── models/          # SQLAlchemy модели (User, Event, UserProgress)
    │   ├── schemas/         # Pydantic схемы
    │   ├── services/        # Бизнес-логика (расчет очков, движок событий)
    │   └── db/              # Подключение к PostgreSQL и Redis, сессии