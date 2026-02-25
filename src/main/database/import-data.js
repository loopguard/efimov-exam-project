import pg from 'pg';
const { Client } = pg;
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbConfig } from '../../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Подключение к базе данных
const client = new Client(dbConfig);

// Функция для парсинга CSV с учетом кавычек
function parseCSV(csvContent) {
  const lines = csvContent.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  const headers = parseCSVLine(lines[0]);
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const values = parseCSVLine(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    data.push(row);
  }

  return data;
}

// Функция для парсинга одной строки CSV с учетом кавычек
function parseCSVLine(line) {
  const values = [];
  let currentValue = '';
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
    } else if (char === ';' && !inQuotes) {
      values.push(currentValue.trim());
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  values.push(currentValue.trim());

  return values;
}

// Импорт пользователей
async function importUsers(csvPath) {
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const data = parseCSV(csvContent);

  for (const row of data) {
    const role = row['Роль сотрудника'] || row['Роль сотрудника'];
    const fullName = row['ФИО'] || row['ФИО'];
    const login = row['Логин'] || row['Логин'];
    const password = row['Пароль'] || row['Пароль'];

    if (!role || !fullName || !login || !password) continue;

    await client.query(
      `INSERT INTO users (role, full_name, login, password)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (login) DO NOTHING`,
      [role, fullName, login, password]
    );
  }
  console.log(`Импортировано пользователей: ${data.length}`);
}

// Импорт пунктов выдачи
async function importPickupPoints(csvPath) {
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const lines = csvContent.split('\n').filter(line => line.trim());

  for (const line of lines) {
    const address = line.split(';')[0].trim();
    if (!address) continue;

    await client.query(
      `INSERT INTO pickup_points (address)
       VALUES ($1)
       ON CONFLICT (address) DO NOTHING`,
      [address]
    );
  }
  console.log(`Импортировано пунктов выдачи: ${lines.length}`);
}

// Импорт товаров
async function importProducts(csvPath) {
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const data = parseCSV(csvContent);

  for (const row of data) {
    const article = row['Артикул'];
    const name = row['Наименование товара'];
    const unit = row['Единица измерения'];
    const price = parseFloat(row['Цена (руб.)'].replace(/\s/g, '')) || 0;
    const confectionery = row['Кондитерская / Бренд'];
    const cakeType = row['Тип торта'];
    const category = row['Категория торта'];
    const discount = parseInt(row['Действующая скидка (%)']) || 0;
    const stockQuantity = parseInt(row['Кол-во на складе (шт.)']) || 0;
    const description = row['Описание товара'] || '';
    const photo = row['Фото'] || '';

    if (!article || !name) continue;

    await client.query(
      `INSERT INTO products (article, name, unit, price, confectionery, cake_type, category, discount, stock_quantity, description, photo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (article) DO UPDATE SET
         name = EXCLUDED.name,
         unit = EXCLUDED.unit,
         price = EXCLUDED.price,
         confectionery = EXCLUDED.confectionery,
         cake_type = EXCLUDED.cake_type,
         category = EXCLUDED.category,
         discount = EXCLUDED.discount,
         stock_quantity = EXCLUDED.stock_quantity,
         description = EXCLUDED.description,
         photo = EXCLUDED.photo,
         updated_at = CURRENT_TIMESTAMP`,
      [article, name, unit, price, confectionery, cakeType, category, discount, stockQuantity, description, photo]
    );
  }
  console.log(`Импортировано товаров: ${data.length}`);
}

// Импорт заказов
async function importOrders(csvPath) {
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const data = parseCSV(csvContent);

  for (const row of data) {
    const orderNumber = parseInt(row['Номер заказа']);
    const orderDate = parseDate(row['Дата заказа']);
    const deliveryDate = parseDate(row['Дата доставки']);
    const pickupPointId = parseInt(row['Адрес пункта выдачи']);
    const fullName = row['ФИО авторизированного клиента'];
    const code = row['Код для получения'];
    const status = row['Статус заказа'];

    if (!orderNumber || !orderDate || !deliveryDate || !pickupPointId || !fullName || !code || !status) {
      console.warn(`Пропущен заказ ${orderNumber}: неполные данные`);
      continue;
    }

    // Найти user_id по ФИО
    const userResult = await client.query(
      'SELECT id FROM users WHERE full_name = $1',
      [fullName]
    );

    if (userResult.rows.length === 0) {
      console.warn(`Пользователь не найден: ${fullName} для заказа ${orderNumber}`);
      continue;
    }

    const userId = userResult.rows[0].id;

    // Создать заказ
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
      [orderNumber, orderDate, deliveryDate, pickupPointId, userId, code, status]
    );

    const orderId = orderResult.rows[0].id;

    // Парсинг артикулов заказа (формат: "T001C1, 2, T002F4, 1")
    const articlesStr = row['Артикул заказа'];
    if (articlesStr) {
      // Удаляем старые позиции заказа
      await client.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);

      // Парсим артикулы и количества
      // Формат: "T001C1, 2, T002F4, 1" - пары (артикул, количество)
      const items = articlesStr.split(',').map(item => item.trim()).filter(item => item);
      
      for (let i = 0; i < items.length; i += 2) {
        if (i + 1 >= items.length) {
          console.warn(`Неполная пара артикул-количество для заказа ${orderNumber}: ${articlesStr}`);
          break;
        }

        const article = items[i];
        const quantity = parseInt(items[i + 1]) || 1;

        if (!article) continue;

        // Найти product_id по артикулу
        const productResult = await client.query(
          'SELECT id FROM products WHERE article = $1',
          [article]
        );

        if (productResult.rows.length > 0) {
          const productId = productResult.rows[0].id;
          await client.query(
            `INSERT INTO order_items (order_id, product_id, quantity)
             VALUES ($1, $2, $3)
             ON CONFLICT (order_id, product_id) DO UPDATE SET quantity = EXCLUDED.quantity`,
            [orderId, productId, quantity]
          );
        } else {
          console.warn(`Товар с артикулом ${article} не найден для заказа ${orderNumber}`);
        }
      }
    }
  }
  console.log(`Импортировано заказов: ${data.length}`);
}

// Функция для парсинга даты (формат: M/D/YY)
function parseDate(dateStr) {
  if (!dateStr) return null;
  const [month, day, year] = dateStr.split('/');
  const fullYear = 2000 + parseInt(year);
  return `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

// Главная функция импорта
async function importAll() {
  try {
    await client.connect();
    console.log('Подключение к базе данных установлено');

    // Пути к CSV файлам (можно изменить через переменную окружения CSV_DIR)
    const csvDir = process.env.CSV_DIR || 
                   path.join(process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH || '', 'Downloads');
    
    const usersPath = path.join(csvDir, 'user.csv');
    const pickupPointsPath = path.join(csvDir, 'punkt_vydachy_zakazov.csv');
    const productsPath = path.join(csvDir, 'tovar.csv');
    const ordersPath = path.join(csvDir, 'order.csv');

    // Проверяем существование файлов
    const files = [
      { path: usersPath, name: 'user.csv' },
      { path: pickupPointsPath, name: 'punkt_vydachy_zakazov.csv' },
      { path: productsPath, name: 'tovar.csv' },
      { path: ordersPath, name: 'order.csv' }
    ];

    const missingFiles = files.filter(file => !fs.existsSync(file.path));
    if (missingFiles.length > 0) {
      console.error('\nОшибка: Не найдены следующие CSV файлы:');
      missingFiles.forEach(file => {
        console.error(`  - ${file.name} (ожидается в: ${file.path})`);
      });
      console.error(`\nУбедитесь, что CSV файлы находятся в директории: ${csvDir}`);
      throw new Error('Отсутствуют необходимые CSV файлы');
    }

    console.log(`\nНачало импорта данных из директории: ${csvDir}\n`);

    // Импорт в правильном порядке (с учетом внешних ключей)
    await importUsers(usersPath);
    await importPickupPoints(pickupPointsPath);
    await importProducts(productsPath);
    await importOrders(ordersPath);

    console.log('\nИмпорт данных завершен успешно!');
  } catch (error) {
    console.error('Ошибка при импорте данных:', error);
    throw error;
  } finally {
    await client.end();
    console.log('Соединение с базой данных закрыто');
  }
}

// Запуск импорта
importAll().catch(console.error);

