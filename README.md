[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/cUB2fzGL)
# electron-demo-2025

Задание находится в архиве `test-demo_2026-cakes-docs.zip`

Прикрепите гифку или скриншот работающего приложения.

На всякий случай ссылка на сам шаблон: https://github.com/sseezov/demo-2025-electron-template

An Electron application with React

## Быстрый старт

### Установка и настройка

1. **Установка зависимостей:**
   ```bash
   make install
   # или
   npm install
   ```

2. **Инициализация базы данных и импорт данных:**
   ```bash
   make setup
   # или по отдельности:
   make db-init    # Создание схемы БД
   make db-import  # Импорт данных из CSV
   ```

3. **Запуск приложения:**
   ```bash
   make dev
   # или
   npm run dev
   ```

## База данных

### Конфигурация
Конфигурация БД находится в `src/config/db.js` и может быть настроена через переменные окружения:
- `DB_USER` (по умолчанию: `postgres`)
- `DB_PASSWORD` (по умолчанию: `postgres`)
- `DB_HOST` (по умолчанию: `localhost`)
- `DB_PORT` (по умолчанию: `5432`)
- `DB_NAME` (по умолчанию: `demo_2025`)

### Установка базы данных

#### Через Make команды (рекомендуется):

```bash
make db-init    # Создание базы данных и схемы
make db-import  # Импорт данных из CSV
```

#### Через npm скрипты:

```bash
npm run db:init    # Создание базы данных и схемы
npm run db:import  # Импорт данных из CSV
npm run db:setup   # Оба шага сразу
```

#### Вручную:

1. **Создание схемы БД:**
   ```bash
   psql -U postgres -d demo_2025 -f src/main/database/schema.sql
   ```

2. **Импорт данных из CSV:**
   ```bash
   node src/main/database/import-data.js
   ```

### ER Диаграмма
ER диаграмма в формате PlantUML: `docs/er-diagram.puml`
