# Skill: FastAPI Security Architect
- **SQLAlchemy 2.0:** Только асинхронный режим. Использовать `AsyncSession`, `async_sessionmaker`. Параметр `expire_on_commit=False` обязателен.
- **Безопасность:** Stateless JWT (Access + Refresh). Refresh Token — только в HttpOnly Cookies.
- **Хеширование:** Passlib с алгоритмом bcrypt.
- **Pydantic v2:** Разделение на `SchemaIn` (валидация), `SchemaOut` (from_attributes=True), `PartialUpdate`.
- **WebSockets:** Авторизация на этапе Handshake (query params). Код 4001 при ошибке.
