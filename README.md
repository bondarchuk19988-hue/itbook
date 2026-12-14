# ITBook — система бронирования аудиторий ИТ ХАБ

Учебный проект, выполненный в рамках производственной практики ПМ.05 (Бэкенд и DevOps).

## Стек технологий
- Node.js 20 + Express
- PostgreSQL 16
- Docker Compose
- multer (загрузка фото), bcryptjs + JWT (авторизация)

## Быстрый старт
1. Скопировать `.env.example` в `.env` (или создать вручную с настройками БД).
2. Запустить: `docker compose up -d --build`
3. Проверить здоровье API: `curl http://localhost:3000/api/health`
4. Прогнать тесты-ворота: `bash scripts/check.sh`

## Учётные данные (seed)
- Админ: `admin@ithub.local` / `admin123`
- Пользователь: `user@ithub.local` / `user123`