## Быстрый запуск
## 1. Установка зависимостей
- npm install 
## 2. Настройка базы данных
- CREATE DATABASE realty_db;
## Примените схему и тестовые данные:  
- psql -U postgres -d realty_db -f ./db/schema.sql
- psql -U postgres -d realty_db -f ./db/seed-test-data.sql
## 3. Запуск Redis
- Запустите redis-server.exe из папки установки Redis.
## 4. Настройка переменных окружения
    Создайте файл .env в корне проекта:
    DB_HOST=localhost
    DB_PORT=5432
    DB_NAME=realty_db
    DB_USER=postgres
    DB_PASSWORD=your_password
    REDIS_URL=redis://localhost:6379
## 5. Запуск сервиса
- npm run dev

## Запуск тестов
- npm test

## Эндпоинты API
- Поиск объектов
GET /api/properties?district=Советский&minPrice=1000000&maxPrice=5000000&type=apartment&page=1&limit=20
- Получение деталей объекта
GET /api/properties/{id}
Примеры ID из тестовых данных: prop-1, prop-2, prop-4, prop-6.


## Технологический стек
- Node.js 18+
- TypeScript 5+
- PostgreSQL 14+
- Redis
- Express 
- Jest 