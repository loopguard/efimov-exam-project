// Инкапсулирует все обращения к БД, связанные с товарами и заказами
class DbService {
  constructor(client) {
    this.client = client;
  }

  // Проверяет логин и пароль пользователя
  async auth(login, password) {
    if (!login || !password) {
      throw new Error("Логин и пароль обязательны");
    }
    const result = await this.client.query(
      "SELECT id, role, full_name, login FROM users WHERE login = $1 AND password = $2",
      [login, password],
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  // Возвращает список товаров с учётом фильтров и сортировки
  async getProducts(filters = {}) {
    let query = "SELECT * FROM products WHERE 1=1";
    const params = [];
    let paramIndex = 1;

    const addParam = (value) => {
      params.push(value);
      return `$${paramIndex++}`;
    };

    if (filters.bikeType) {
      const placeholder = addParam(filters.bikeType);
      query += ` AND category = ${placeholder}`;
    }

    if (filters.brand) {
      const placeholder = addParam(filters.brand);
      query += ` AND brand = ${placeholder}`;
    }

    if (filters.minPrice !== undefined) {
      const placeholder = addParam(filters.minPrice);
      query += ` AND price >= ${placeholder}`;
    }

    if (filters.maxPrice !== undefined) {
      const placeholder = addParam(filters.maxPrice);
      query += ` AND price <= ${placeholder}`;
    }

    if (filters.search) {
      const placeholder = addParam(`%${filters.search}%`);
      query += ` AND (
        name ILIKE ${placeholder} OR 
        description ILIKE ${placeholder} OR 
        category ILIKE ${placeholder} OR 
        bike_type ILIKE ${placeholder} OR 
        brand ILIKE ${placeholder} OR
        article ILIKE ${placeholder}
      )`;
    }

    if (filters.sortBy) {
      const sortOrder = filters.sortOrder || "ASC";
      const sortColumn =
        filters.sortBy === "price"
          ? "price"
          : filters.sortBy === "name"
            ? "name"
            : filters.sortBy === "discount"
              ? "discount"
              : filters.sortBy === "stock"
                ? "stock_quantity"
                : "id";
      query += ` ORDER BY ${sortColumn} ${sortOrder}`;
    } else {
      query += " ORDER BY id ASC";
    }

    const result = await this.client.query(query, params);
    return result.rows;
  }

  async getProductCategories() {
    const result = await this.client.query(
      "SELECT DISTINCT category FROM products ORDER BY category",
    );
    return result.rows.map((r) => r.category);
  }

  async getBikeTypes() {
    // Для фильтра «Тип велосипеда» используем значения из category
    const result = await this.client.query(
      "SELECT DISTINCT category FROM products ORDER BY category",
    );
    return result.rows.map((r) => r.category);
  }

  async getBrands() {
    const result = await this.client.query(
      "SELECT DISTINCT brand FROM products ORDER BY brand",
    );
    return result.rows.map((r) => r.brand);
  }

  async getProductById(productId) {
    const id = Number(productId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Некорректный ID товара");
    }
    const result = await this.client.query(
      "SELECT * FROM products WHERE id = $1",
      [id],
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async getNextProductId() {
    const result = await this.client.query(
      "SELECT MAX(id) as max_id FROM products",
    );
    return result.rows[0].max_id ? result.rows[0].max_id + 1 : 1;
  }

  async checkProductInOrders(productId) {
    const result = await this.client.query(
      "SELECT COUNT(*) as count FROM order_items WHERE product_id = $1",
      [productId],
    );
    return parseInt(result.rows[0].count) > 0;
  }

  async addProduct(productData) {
    if (!productData || !productData.article || !productData.name) {
      throw new Error("Артикул и название товара обязательны");
    }
    const result = await this.client.query(
      `INSERT INTO products (article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        productData.article,
        productData.name,
        productData.unit,
        productData.price,
        productData.brand,
        productData.bikeType,
        productData.category,
        productData.discount,
        productData.stockQuantity,
        productData.description,
        productData.photo,
      ],
    );
    return result.rows[0];
  }

  async updateProduct(productId, productData) {
    const id = Number(productId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Некорректный ID товара");
    }
    if (!productData || !productData.article || !productData.name) {
      throw new Error("Артикул и название товара обязательны");
    }
    const result = await this.client.query(
      `UPDATE products 
       SET article = $1, name = $2, unit = $3, price = $4, brand = $5, 
           bike_type = $6, category = $7, discount = $8, stock_quantity = $9, 
           description = $10, photo = $11, updated_at = CURRENT_TIMESTAMP
       WHERE id = $12
       RETURNING *`,
      [
        productData.article,
        productData.name,
        productData.unit,
        productData.price,
        productData.brand,
        productData.bikeType,
        productData.category,
        productData.discount,
        productData.stockQuantity,
        productData.description,
        productData.photo,
        id,
      ],
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async deleteProduct(productId) {
    const id = Number(productId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Некорректный ID товара");
    }
    // Проверяем, используется ли товар в заказах
    const checkResult = await this.client.query(
      "SELECT COUNT(*) as count FROM order_items WHERE product_id = $1",
      [id],
    );
    const inOrders = parseInt(checkResult.rows[0].count) > 0;

    if (inOrders) {
      throw new Error(
        "Невозможно удалить товар, который присутствует в заказе",
      );
    }

    // Получаем информацию о фото для удаления
    const productResult = await this.client.query(
      "SELECT photo FROM products WHERE id = $1",
      [id],
    );
    const photoPath = productResult.rows[0]?.photo;

    // Удаляем товар насовсем
    await this.client.query("DELETE FROM products WHERE id = $1", [id]);

    return photoPath;
  }

  // Возвращает список заказов с фильтрацией по пользователю, статусу и поиску
  async getOrders(userId = null, filters = {}) {
    let query =
      "SELECT o.*, u.full_name, pp.address FROM orders o JOIN users u ON o.user_id = u.id JOIN pickup_points pp ON o.pickup_point_id = pp.id WHERE 1=1";
    const params = [];
    let paramIndex = 1;

    const addParam = (value) => {
      params.push(value);
      return `$${paramIndex++}`;
    };

    if (userId) {
      const placeholder = addParam(userId);
      query += ` AND o.user_id = ${placeholder}`;
    }

    if (filters.status) {
      const placeholder = addParam(filters.status);
      query += ` AND o.status = ${placeholder}`;
    }

    // Поиск по всем текстовым полям
    if (filters.search) {
      const placeholder = addParam(`%${filters.search}%`);
      query += ` AND (
        u.full_name ILIKE ${placeholder} OR 
        o.code ILIKE ${placeholder} OR 
        o.order_number::text ILIKE ${placeholder} OR
        pp.address ILIKE ${placeholder}
      )`;
    }

    // Сортировка
    if (filters.sortBy) {
      const sortOrder = filters.sortOrder || "ASC";
      let sortColumn;
      if (filters.sortBy === "date") {
        sortColumn = "o.order_date";
      } else if (filters.sortBy === "address") {
        sortColumn = "pp.address";
      } else {
        sortColumn = "o.order_number";
      }
      query += ` ORDER BY ${sortColumn} ${sortOrder}`;
    } else {
      query += " ORDER BY o.order_date DESC";
    }

    const result = await this.client.query(query, params);
    return result.rows;
  }

  async getOrderById(orderId) {
    const id = Number(orderId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Некорректный ID заказа");
    }
    const result = await this.client.query(
      "SELECT o.*, u.full_name, pp.address FROM orders o JOIN users u ON o.user_id = u.id JOIN pickup_points pp ON o.pickup_point_id = pp.id WHERE o.id = $1",
      [id],
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async getNextOrderNumber() {
    const result = await this.client.query(
      "SELECT MAX(order_number) as max_number FROM orders",
    );
    return result.rows[0].max_number ? result.rows[0].max_number + 1 : 1;
  }

  async getPickupPoints() {
    const result = await this.client.query(
      "SELECT * FROM pickup_points ORDER BY address",
    );
    return result.rows;
  }

  async getOrderStatuses() {
    // Получаем уникальные статусы из существующих заказов
    const result = await this.client.query(
      "SELECT DISTINCT status FROM orders ORDER BY status",
    );
    return result.rows.map((r) => r.status);
  }

  // Создаёт новый заказ, при необходимости подбирая клиента по умолчанию
  async addOrder(orderData) {
    if (!orderData || !orderData.pickupPointId) {
      throw new Error("Пункт выдачи обязателен");
    }

    // Если userId не указан, берем первого клиента из базы
    let userId = orderData.userId;
    if (!userId) {
      const clientResult = await this.client.query(
        "SELECT id FROM users WHERE role = 'Авторизированный клиент' LIMIT 1",
      );
      if (clientResult.rows.length === 0) {
        throw new Error("Не найден клиент для создания заказа");
      }
      userId = clientResult.rows[0].id;
    }

    const result = await this.client.query(
      `INSERT INTO orders (order_number, order_date, delivery_date, pickup_point_id, user_id, code, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        orderData.orderNumber,
        orderData.orderDate,
        orderData.deliveryDate,
        orderData.pickupPointId,
        userId,
        orderData.code,
        orderData.status,
      ],
    );
    return result.rows[0];
  }

  // Обновляет основные поля существующего заказа
  async updateOrder(orderId, orderData) {
    const id = Number(orderId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Некорректный ID заказа");
    }
    const result = await this.client.query(
      `UPDATE orders 
       SET order_date = $1, delivery_date = $2, pickup_point_id = $3, 
           code = $4, status = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [
        orderData.orderDate,
        orderData.deliveryDate,
        orderData.pickupPointId,
        orderData.code,
        orderData.status,
        id,
      ],
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  // Удаляет заказ по идентификатору
  async deleteOrder(orderId) {
    const id = Number(orderId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Некорректный ID заказа");
    }
    await this.client.query("DELETE FROM orders WHERE id = $1", [id]);
    return true;
  }

  // Возвращает позиции (товары) внутри указанного заказа
  async getOrderItems(orderId) {
    const result = await this.client.query(
      `SELECT oi.*, p.article, p.name 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = $1`,
      [orderId],
    );
    return result.rows;
  }
}

export default DbService;
