import { Client } from "pg";
import { dbConfig } from "../../config/db.js";

// Создаёт и возвращает подключение к основной базе данных приложения
async function connectDB() {
  const client = new Client(dbConfig);

  try {
    await client.connect();
    console.log("Подключение к базе данных установлено");
    return client;
  } catch (error) {
    console.error("Ошибка подключения к базе данных:", error);
    throw error;
  }
}

export default connectDB;
