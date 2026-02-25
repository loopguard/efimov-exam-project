-- База данных для ООО «ВелосипедДрайв» (магазин велосипедов)
-- Схема в 3 нормальной форме с обеспечением ссылочной целостности

-- Удаление существующих таблиц (если есть)
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS pickup_points CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Создание таблицы пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    role VARCHAR(50) NOT NULL CHECK (role IN ('Администратор', 'Менеджер', 'Авторизированный клиент')),
    full_name VARCHAR(255) NOT NULL,
    login VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы пунктов выдачи заказов
CREATE TABLE pickup_points (
    id SERIAL PRIMARY KEY,
    address TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы товаров (велосипедов)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    article VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    brand VARCHAR(255) NOT NULL,
    bike_type VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL,
    discount INTEGER NOT NULL DEFAULT 0 CHECK (discount >= 0 AND discount <= 100),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    description TEXT,
    photo VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы заказов
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number INTEGER NOT NULL UNIQUE,
    order_date DATE NOT NULL,
    delivery_date DATE NOT NULL,
    pickup_point_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    code VARCHAR(10) NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('Новый', 'В обработке', 'Завершен', 'Отменен')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pickup_point_id) REFERENCES pickup_points(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- Создание таблицы позиций заказа (связь многие-ко-многим между заказами и товарами)
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    UNIQUE(order_id, product_id)
);

-- Создание индексов для улучшения производительности
CREATE INDEX idx_users_login ON users(login);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_products_article ON products(article);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_bike_type ON products(bike_type);
CREATE INDEX idx_products_brand ON products(brand);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_order_date ON orders(order_date);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- Комментарии к таблицам
COMMENT ON TABLE users IS 'Таблица пользователей системы (администраторы, менеджеры, клиенты)';
COMMENT ON TABLE pickup_points IS 'Таблица пунктов выдачи заказов';
COMMENT ON TABLE products IS 'Таблица товаров (велосипедов)';
COMMENT ON TABLE orders IS 'Таблица заказов';
COMMENT ON TABLE order_items IS 'Таблица позиций заказа (связь заказов и товаров)';

-- Комментарии к колонкам
COMMENT ON COLUMN users.role IS 'Роль пользователя: Администратор, Менеджер, Авторизированный клиент';
COMMENT ON COLUMN products.article IS 'Артикул товара (уникальный)';
COMMENT ON COLUMN products.discount IS 'Скидка в процентах (0-100)';
COMMENT ON COLUMN orders.status IS 'Статус заказа: Новый, В обработке, Завершен, Отменен';
COMMENT ON COLUMN order_items.quantity IS 'Количество товара в заказе';

