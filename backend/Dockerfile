FROM python:3.11-slim

WORKDIR /app

# Системные зависимости (добавлен curl для healthchecks в будущем)
RUN apt-get update && apt-get install -y \
    gcc \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Зависимости Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Исходники
COPY . .

# Убедимся что entrypoint исполняем
RUN chmod +x start.sh

EXPOSE 8000

CMD ["bash", "start.sh"]