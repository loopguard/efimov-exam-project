### Установка и настройка

1. **Установка зависимостей, инициализация базы данных и импорт данных:**
   ```bash
   "запустить локальный postgreSQL с дефолтными настройками"
   
   make setup
   ```

2. **Запуск приложения:**
   ```bash
   make dev
   ```

## База данных

### Конфигурация
Конфигурация БД находится в [db.js](src/config/db.js) и может быть настроена через переменные окружения или прям в файле.

Дефолтная конфигурация:
- `DB_USER: postgres`
- `DB_PASSWORD: postgres`
- `DB_HOST: localhost`
- `DB_PORT: 5432`
- `DB_NAME: exam_project`

### Данные
- Сырые данные лежат в директории [import](resources/import). 
Маппинг на модели данных определяется конфигом [domain-config.js](src/config/domain-config.js) и выполняется в процессе импорта скриптом [import-data.js](src/main/database/import-data.js) при выполнении `make setup`
- Также отдельно лежит sql скрипт для создания всех таблиц и вставки данных [import_data.sql](docs/import_data.sql)

### Документация
Проект на [github](git@github.com:loopguard/efimov-exam-project.git)

Все артефакты лежат в [docs](docs)

### Схема работы приложения
Диаграммы лежат в директории [sequence_diagram](docs/sequence_diagram) и рабиты по ролям(plantuml продублирован png рядом):
- Администратор [app-sequence-admin.puml](docs/sequence_diagram/app-sequence-admin.puml)
- Менеджер [app-sequence-manager.puml](docs/sequence_diagram/app-sequence-manager.puml)
- Авторизованный клиент [app-sequence-client.puml](docs/sequence_diagram/app-sequence-client.puml)
- Гость [app-sequence-guest.puml](docs/sequence_diagram/app-sequence-guest.puml)

### Скриншоты работы приложения
Скриншоты работы приложения находятся в [app_screenshots](docs/app_screenshots) с названием логический_элемент_роль.

### ER диаграмма
[er-diagram.puml](docs/er-diagram.puml)
![er-diagram.png](docs/er-diagram.png)
