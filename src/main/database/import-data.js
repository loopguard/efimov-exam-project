import pg from "pg";
const { Client } = pg;
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dbConfig } from "../../config/db.js";
import { domainConfig } from "../../config/domain-config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Подключение к базе данных
const client = new Client(dbConfig);

// Функция для парсинга CSV с учетом кавычек
function parseCSV(csvContent) {
  const lines = csvContent.split("\n").filter((line) => line.trim());
  if (lines.length === 0) return [];

  const headers = parseCSVLine(lines[0]);
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const values = parseCSVLine(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });
    data.push(row);
  }

  return data;
}

// Функция для парсинга одной строки CSV с учетом кавычек
function parseCSVLine(line) {
  const values = [];
  let currentValue = "";
  let inQuotes = false;

  for (let j = 0; j < line.length; j++) {
    const char = line[j];
    const nextChar = line[j + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Двойная кавычка - экранированная кавычка внутри значения
        currentValue += '"';
        j++; // Пропускаем следующую кавычку
      } else {
        // Обычная кавычка - начало/конец значения
        inQuotes = !inQuotes;
      }
    } else if (char === ";" && !inQuotes) {
      values.push(currentValue.trim());
      currentValue = "";
    } else {
      currentValue += char;
    }
  }
  values.push(currentValue.trim());

  return values;
}

// Импорт пользователей
async function importUsers(csvPath) {
  const csvContent = fs.readFileSync(csvPath, "utf-8");
  const data = parseCSV(csvContent);

  for (const row of data) {
    const role = row["Роль сотрудника"];
    const fullName = row["ФИО"];
    const login = row["Логин"];
    const password = row["Пароль"];

    if (!role || !fullName || !login || !password) continue;

    await client.query(
      `INSERT INTO users (role, full_name, login, password)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (login) DO NOTHING`,
      [role, fullName, login, password],
    );
  }
  console.log(`Импортировано пользователей: ${data.length}`);
}

// Импорт пунктов выдачи
async function importPickupPoints(csvPath) {
  const csvContent = fs.readFileSync(csvPath, "utf-8");
  const data = parseCSV(csvContent);

  for (const row of data) {
    const address = row["Адрес"];
    if (!address) continue;

    await client.query(
      `INSERT INTO pickup_points (address)
       VALUES ($1)
       ON CONFLICT (address) DO NOTHING`,
      [address],
    );
  }
  console.log(`Импортировано пунктов выдачи: ${data.length}`);
}

// Импорт товаров
async function importProducts(csvPath) {
  const csvContent = fs.readFileSync(csvPath, "utf-8");
  const data = parseCSV(csvContent);

  const productColumns = domainConfig.csvColumns.products;

  for (const row of data) {
    const article = row[productColumns.article];
    const name = row[productColumns.name];
    const unit = row[productColumns.unit];
    const price =
      parseFloat((row[productColumns.price] || "").replace(/\s/g, "")) || 0;
    const supplier = row[productColumns.supplier];
    const brand = row[productColumns.brand];
    const bikeType =
      row[productColumns.bikeType] || row[productColumns.category];
    const category = row[productColumns.category];
    const discount = parseInt(row[productColumns.discount], 10) || 0;
    const stockQuantity = parseInt(row[productColumns.stockQuantity], 10) || 0;
    const description = row[productColumns.description] || "";
    const photo = row[productColumns.photo] || "";

    if (!article || !name) continue;

    await client.query(
      `INSERT INTO products (article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (article) DO UPDATE SET
         name = EXCLUDED.name,
         unit = EXCLUDED.unit,
         price = EXCLUDED.price,
         brand = EXCLUDED.brand,
         bike_type = EXCLUDED.bike_type,
         category = EXCLUDED.category,
         discount = EXCLUDED.discount,
         stock_quantity = EXCLUDED.stock_quantity,
         description = EXCLUDED.description,
         photo = EXCLUDED.photo,
         updated_at = CURRENT_TIMESTAMP`,
      [
        article,
        name,
        unit,
        price,
        brand,
        bikeType,
        category,
        discount,
        stockQuantity,
        description,
        photo,
      ],
    );
  }
  console.log(`Импортировано товаров: ${data.length}`);
}

// Импорт заказов
async function importOrders(csvPath) {
  const csvContent = fs.readFileSync(csvPath, "utf-8");
  const data = parseCSV(csvContent);

  for (const row of data) {
    const orderNumber = parseInt(row["Номер заказа"], 10);
    const orderDate = parseDate(row["Дата заказа"]);
    const deliveryDate = parseDate(row["Дата доставки"]);
    const pickupPointId = parseInt(row["Адрес пункта выдачи"], 10);
    const fullName = row["ФИО авторизированного клиента"];
    const code = row["Код для получения"];
    const status = row["Статус заказа"];

    if (
      !orderNumber ||
      !orderDate ||
      !deliveryDate ||
      !pickupPointId ||
      !fullName ||
      !code ||
      !status
    ) {
      console.warn(`Пропущен заказ ${orderNumber}: неполные данные`);
      continue;
    }

    try {
      // Начинаем транзакцию для одного заказа и его позиций
      await client.query("BEGIN");

      const userResult = await client.query(
        "SELECT id FROM users WHERE full_name = $1",
        [fullName],
      );

      if (userResult.rows.length === 0) {
        console.warn(
          `Пользователь не найден: ${fullName} для заказа ${orderNumber}`,
        );
        await client.query("ROLLBACK");
        continue;
      }

      const userId = userResult.rows[0].id;

      // Создать или обновить заказ
      const orderResult = await client.query(
        `INSERT INTO orders (order_number, order_date, delivery_date, pickup_point_id, user_id, code, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (order_number) DO UPDATE SET
           order_date = EXCLUDED.order_date,
           delivery_date = EXCLUDED.delivery_date,
           pickup_point_id = EXCLUDED.pickup_point_id,
           user_id = EXCLUDED.user_id,
           code = EXCLUDED.code,
           status = EXCLUDED.status,
           updated_at = CURRENT_TIMESTAMP
         RETURNING id`,
        [
          orderNumber,
          orderDate,
          deliveryDate,
          pickupPointId,
          userId,
          code,
          status,
        ],
      );

      const orderId = orderResult.rows[0].id;

      // Парсинг артикулов заказа (формат: "T001C1, 2, T002F4, 1")
      const articlesStr = row["Артикул заказа"];
      if (articlesStr) {
        // Удаляем старые позиции заказа
        await client.query("DELETE FROM order_items WHERE order_id = $1", [
          orderId,
        ]);

        // Парсим артикулы и количества
        // Формат: "T001C1, 2, T002F4, 1" - пары (артикул, количество)
        const items = articlesStr
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item);

        for (let i = 0; i < items.length; i += 2) {
          if (i + 1 >= items.length) {
            console.warn(
              `Неполная пара артикул-количество для заказа ${orderNumber}: ${articlesStr}`,
            );
            break;
          }

          const article = items[i];
          const quantity = parseInt(items[i + 1], 10) || 1;

          if (!article) continue;

          // Найти product_id по артикулу
          const productResult = await client.query(
            "SELECT id FROM products WHERE article = $1",
            [article],
          );

          if (productResult.rows.length > 0) {
            const productId = productResult.rows[0].id;
            await client.query(
              `INSERT INTO order_items (order_id, product_id, quantity)
               VALUES ($1, $2, $3)
               ON CONFLICT (order_id, product_id) DO UPDATE SET quantity = EXCLUDED.quantity`,
              [orderId, productId, quantity],
            );
          } else {
            console.warn(
              `Товар с артикулом ${article} не найден для заказа ${orderNumber}`,
            );
          }
        }
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      console.error(`Ошибка при импорте заказа ${orderNumber}:`, error);
    }
  }
  console.log(`Импортировано заказов: ${data.length}`);
}

// Функция для парсинга даты (формат: DD.MM.YYYY)
function parseDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split(".").map((p) => p.trim());
  if (parts.length !== 3) {
    console.warn(`Некорректный формат даты: ${dateStr}`);
    return null;
  }
  let [dayStr, monthStr, yearStr] = parts;
  let day = parseInt(dayStr, 10);
  let month = parseInt(monthStr, 10);
  let year = parseInt(yearStr, 10);

  if (
    !Number.isFinite(day) ||
    !Number.isFinite(month) ||
    !Number.isFinite(year)
  ) {
    console.warn(`Некорректные числа в дате: ${dateStr}`);
    return null;
  }

  // Преобразуем двухзначный год к полному
  if (year < 100) {
    year = 2000 + year;
  }

  // Минимальная коррекция для некорректных дат, вроде 30.02.2023
  if (month === 2 && day > 28) {
    console.warn(`Коррекция некорректной даты ${dateStr} -> 28.02.${year}`);
    day = 28;
  }

  const yyyy = year.toString().padStart(4, "0");
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Главная функция импорта
async function importAll() {
  try {
    await client.connect();
    console.log("Подключение к базе данных установлено");

    // Пути к CSV файлам (по умолчанию ./resources/import, можно изменить через переменную окружения CSV_DIR)
    const defaultCsvDir = path.join(__dirname, "../../../resources/import");
    const csvDir = process.env.CSV_DIR || defaultCsvDir;

    const csvFiles = domainConfig.csvFiles;
    const usersPath = path.join(csvDir, csvFiles.users);
    const pickupPointsPath = path.join(csvDir, csvFiles.pickupPoints);
    const productsPath = path.join(csvDir, csvFiles.products);
    const ordersPath = path.join(csvDir, csvFiles.orders);

    // Проверяем существование файлов
    const files = [
      { path: usersPath, name: "user.csv" },
      { path: pickupPointsPath, name: "punkt_vydachy_zakazov.csv" },
      { path: productsPath, name: "tovar.csv" },
      { path: ordersPath, name: "order.csv" },
    ];

    const missingFiles = files.filter((file) => !fs.existsSync(file.path));
    if (missingFiles.length > 0) {
      console.error("\nОшибка: Не найдены следующие CSV файлы:");
      missingFiles.forEach((file) => {
        console.error(`  - ${file.name} (ожидается в: ${file.path})`);
      });
      console.error(
        `\nУбедитесь, что CSV файлы находятся в директории: ${csvDir}`,
      );
      throw new Error("Отсутствуют необходимые CSV файлы");
    }

    console.log(`\nНачало импорта данных из директории: ${csvDir}\n`);

    // Импорт в правильном порядке (с учетом внешних ключей)
    await importUsers(usersPath);
    await importPickupPoints(pickupPointsPath);
    await importProducts(productsPath);
    await importOrders(ordersPath);

    console.log("\nИмпорт данных завершен успешно!");
  } catch (error) {
    console.error("Ошибка при импорте данных:", error);
    throw error;
  } finally {
    await client.end();
    console.log("Соединение с базой данных закрыто");
  }
}

// Запуск импорта
importAll().catch(console.error);
