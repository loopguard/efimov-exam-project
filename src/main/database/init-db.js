import pg from "pg";
const { Client } = pg;
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dbConfig } from "../../config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const POSTGRES_DB_NAME = "postgres";

// Создаёт прикладную базу данных (если её ещё нет) и применяет SQL-схему
async function initDatabase() {
  const client = new Client({
    ...dbConfig,
    database: POSTGRES_DB_NAME,
  });

  try {
    await client.connect();
    console.log("Подключение к PostgreSQL установлено");

    // Проверяем, существует ли база данных
    const dbCheckResult = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbConfig.database],
    );

    if (dbCheckResult.rows.length === 0) {
      console.log(`Создание базы данных ${dbConfig.database}...`);
      await client.query(`CREATE DATABASE ${dbConfig.database}`);
      console.log(`База данных ${dbConfig.database} создана`);
    } else {
      console.log(`База данных ${dbConfig.database} уже существует`);
    }

    await client.end();

    // Теперь подключаемся к нужной базе данных для создания схемы
    const schemaClient = new Client(dbConfig);
    await schemaClient.connect();
    console.log(`Подключение к базе данных ${dbConfig.database} установлено`);

    // Читаем и выполняем SQL схему
    const schemaPath = path.join(__dirname, "schema.sql");
    const schemaSQL = fs.readFileSync(schemaPath, "utf-8");

    console.log("Выполнение SQL схемы...");
    await schemaClient.query(schemaSQL);
    console.log("Схема базы данных создана успешно");

    await schemaClient.end();
    console.log("Инициализация базы данных завершена");
  } catch (error) {
    console.error("Ошибка при инициализации базы данных:", error);
    throw error;
  }
}

initDatabase().catch((error) => {
  console.error("Критическая ошибка:", error);
  process.exit(1);
});
