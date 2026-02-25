.PHONY: help install setup db-init db-import dev build start clean

# Переменные
NODE := node
NPM := npm
CSV_DIR := $(HOME)/Downloads

# Цвета для вывода
GREEN := \033[0;32m
YELLOW := \033[1;33m
NC := \033[0m # No Color

help: ## Показать справку по командам
	@echo "$(GREEN)Доступные команды:$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}'

install: ## Установить зависимости
	@echo "$(GREEN)Установка зависимостей...$(NC)"
	$(NPM) install

setup: install db-init db-import ## Полная настройка проекта (установка + инициализация БД + импорт данных)
	@echo "$(GREEN)Настройка проекта завершена!$(NC)"

db-init: ## Инициализировать базу данных (создать схему)
	@echo "$(GREEN)Инициализация базы данных...$(NC)"
	@$(NODE) src/main/database/init-db.js

db-import: ## Импортировать данные из CSV файлов (можно указать CSV_DIR=/path/to/csv)
	@echo "$(GREEN)Импорт данных из CSV файлов...$(NC)"
	@if [ -n "$(CSV_DIR)" ]; then \
		echo "$(YELLOW)Используется директория CSV: $(CSV_DIR)$(NC)"; \
	fi
	@if [ ! -d "$(CSV_DIR)" ]; then \
		echo "$(YELLOW)Предупреждение: Директория $(CSV_DIR) не найдена$(NC)"; \
		echo "$(YELLOW)Убедитесь, что CSV файлы находятся в $(CSV_DIR):$(NC)"; \
		echo "  - user.csv"; \
		echo "  - punkt_vydachy_zakazov.csv"; \
		echo "  - tovar.csv"; \
		echo "  - order.csv"; \
		echo "$(YELLOW)Или укажите путь через переменную: make db-import CSV_DIR=/path/to/csv$(NC)"; \
	fi
	@CSV_DIR=$(CSV_DIR) $(NODE) src/main/database/import-data.js

dev: ## Запустить приложение в режиме разработки
	@echo "$(GREEN)Запуск приложения в режиме разработки...$(NC)"
	$(NPM) run dev

start: ## Запустить собранное приложение
	@echo "$(GREEN)Запуск приложения...$(NC)"
	$(NPM) run start

build: ## Собрать приложение
	@echo "$(GREEN)Сборка приложения...$(NC)"
	$(NPM) run build

build-win: ## Собрать приложение для Windows
	@echo "$(GREEN)Сборка приложения для Windows...$(NC)"
	$(NPM) run build:win

build-mac: ## Собрать приложение для macOS
	@echo "$(GREEN)Сборка приложения для macOS...$(NC)"
	$(NPM) run build:mac

build-linux: ## Собрать приложение для Linux
	@echo "$(GREEN)Сборка приложения для Linux...$(NC)"
	$(NPM) run build:linux

clean: ## Очистить собранные файлы
	@echo "$(GREEN)Очистка собранных файлов...$(NC)"
	@rm -rf out dist

lint: ## Проверить код линтером
	@echo "$(GREEN)Проверка кода линтером...$(NC)"
	$(NPM) run lint

format: ## Форматировать код
	@echo "$(GREEN)Форматирование кода...$(NC)"
	$(NPM) run format

