# Документация по эксплуатации ITBook

## 1. Развёртывание
Проект контейнеризирован. Для запуска требуется установленный Docker и Docker Compose.
Команда `docker compose up -d --build` автоматически:
- Создаёт сеть и тома для PostgreSQL и загруженных файлов.
- Применяет миграции БД (`npm run migrate`).
- Заполняет БД демо-данными (`npm run seed`).
- Запускает сервер в режиме разработки.

## 2. Основные эндпоинты
- `POST /api/auth/register` — регистрация нового пользователя.
- `POST /api/auth/login` — получение JWT-токена.
- `GET /api/rooms` — список активных комнат (с фильтрами `?q=...&capacity=...&floor=...`).
- `POST /api/rooms/:id/photo` — загрузка фото комнаты (только admin).
- `GET /api/rooms/:id/slots?date=YYYY-MM-DD` — получение сетки слотов (8:00–20:00).
- `POST /api/bookings` — создание брони (валидация окна +14 дней, защита от гонок через уникальный индекс БД).
- `POST /api/bookings/:id/cancel` — отмена брони (доступно владельцу или admin).

## 3. Мониторинг
- Просмотр логов сервера: `docker compose logs -f server`
- Перезапуск сервера без потери данных: `docker compose restart server`