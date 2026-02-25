.PHONY: help install setup db-init db-import dev build start clean

NODE := node
NPM := npm
CSV_DIR := ./resources/import

install:
	$(NPM) install

setup: install db-init db-import ## Полная настройка проекта (установка + инициализация БД + импорт данных)

db-init: ## Инициализировать базу данных (создать схему)
	@$(NODE) src/main/database/init-db.js

db-import: ## Импортировать данные из CSV файлов
	@CSV_DIR=$(CSV_DIR) $(NODE) src/main/database/import-data.js

dev:
	$(NPM) run dev

build: ## Собрать приложение
	$(NPM) run build

start: ## Запустить собранное приложение
	$(NPM) run start

clean: ## Очистить собранные файлы
	@rm -rf out dist

lint: ## Проверить код линтером
	$(NPM) run lint

format: ## Форматировать код
	$(NPM) run format

