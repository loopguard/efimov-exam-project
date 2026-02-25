// Сервис для работы с базой данных

class DbService {
  constructor(client) {
    this.client = client;
  }

  async auth(login, password) {
    if (!login || !password) {
      throw new Error('Логин и пароль обязательны');
    }
    const result = await this.client.query(
      'SELECT id, role, full_name, login FROM users WHERE login = $1 AND password = $2',
      [login, password]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async getProducts(filters = {}) {
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (filters.category) {
      query += ` AND (category = $${paramIndex} OR category LIKE $${paramIndex + 1})`;
      params.push(filters.category);
      params.push(`%${filters.category}%`);
      paramIndex += 2;
    }

    if (filters.cakeType) {
      query += ` AND cake_type = $${paramIndex}`;
      params.push(filters.cakeType);
      paramIndex++;
    }

    if (filters.confectionery) {
      query += ` AND confectionery = $${paramIndex}`;
      params.push(filters.confectionery);
      paramIndex++;
    }

    if (filters.minPrice !== undefined) {
      query += ` AND price >= $${paramIndex}`;
      params.push(filters.minPrice);
      paramIndex++;
    }

    if (filters.maxPrice !== undefined) {
      query += ` AND price <= $${paramIndex}`;
      params.push(filters.maxPrice);
      paramIndex++;
    }

    if (filters.search) {
      query += ` AND (
        name ILIKE $${paramIndex} OR 
        description ILIKE $${paramIndex} OR 
        category ILIKE $${paramIndex} OR 
        cake_type ILIKE $${paramIndex} OR 
        confectionery ILIKE $${paramIndex} OR
        article ILIKE $${paramIndex}
      )`;
      params.push(`%${filters.search}%`);
      paramIndex++;
    }

    if (filters.supplier) {
      query += ` AND confectionery = $${paramIndex}`;
      params.push(filters.supplier);
      paramIndex++;
    }

    if (filters.sortBy) {
      const sortOrder = filters.sortOrder || 'ASC';
      const sortColumn = filters.sortBy === 'price' ? 'price' : 
                        filters.sortBy === 'name' ? 'name' : 
                        filters.sortBy === 'discount' ? 'discount' :
                        filters.sortBy === 'stock' ? 'stock_quantity' : 'id';
      query += ` ORDER BY ${sortColumn} ${sortOrder}`;
    } else {
      query += ' ORDER BY id ASC';
    }

    const result = await this.client.query(query, params);
    return result.rows;
  }

  async getProductCategories() {
    const result = await this.client.query('SELECT DISTINCT category FROM products ORDER BY category');
    return result.rows.map(r => r.category);
  }

  async getCakeTypes() {
    const result = await this.client.query('SELECT DISTINCT cake_type FROM products ORDER BY cake_type');
    return result.rows.map(r => r.cake_type);
  }

  async getConfectioneries() {
    const result = await this.client.query('SELECT DISTINCT confectionery FROM products ORDER BY confectionery');
    return result.rows.map(r => r.confectionery);
  }

  async getProductById(productId) {
    if (!productId || isNaN(productId)) {
      throw new Error('Некорректный ID товара');
    }
    const result = await this.client.query('SELECT * FROM products WHERE id = $1', [productId]);
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async getNextProductId() {
    const result = await this.client.query('SELECT MAX(id) as max_id FROM products');
    return result.rows[0].max_id ? result.rows[0].max_id + 1 : 1;
  }

  async checkProductInOrders(productId) {
    const result = await this.client.query(
      'SELECT COUNT(*) as count FROM order_items WHERE product_id = $1',
      [productId]
    );
    return parseInt(result.rows[0].count) > 0;
  }

  async addProduct(productData) {
    if (!productData || !productData.article || !productData.name) {
      throw new Error('Артикул и название товара обязательны');
    }
    const result = await this.client.query(
      `INSERT INTO products (article, name, unit, price, confectionery, cake_type, category, discount, stock_quantity, description, photo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        productData.article,
        productData.name,
        productData.unit,
        productData.price,
        productData.confectionery,
        productData.cakeType,
        productData.category,
        productData.discount,
        productData.stockQuantity,
        productData.description,
        productData.photo
      ]
    );
    return result.rows[0];
  }

  async updateProduct(productId, productData) {
    if (!productId || isNaN(productId)) {
      throw new Error('Некорректный ID товара');
    }
    if (!productData || !productData.article || !productData.name) {
      throw new Error('Артикул и название товара обязательны');
    }
    const result = await this.client.query(
      `UPDATE products 
       SET article = $1, name = $2, unit = $3, price = $4, confectionery = $5, 
           cake_type = $6, category = $7, discount = $8, stock_quantity = $9, 
           description = $10, photo = $11, updated_at = CURRENT_TIMESTAMP
       WHERE id = $12
       RETURNING *`,
      [
        productData.article,
        productData.name,
        productData.unit,
        productData.price,
        productData.confectionery,
        productData.cakeType,
        productData.category,
        productData.discount,
        productData.stockQuantity,
        productData.description,
        productData.photo,
        productId
      ]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async deleteProduct(productId) {
    if (!productId || isNaN(productId)) {
      throw new Error('Некорректный ID товара');
    }
    // Проверяем, используется ли товар в заказах
    const checkResult = await this.client.query(
      'SELECT COUNT(*) as count FROM order_items WHERE product_id = $1',
      [productId]
    );
    const inOrders = parseInt(checkResult.rows[0].count) > 0;
    
    if (inOrders) {
      throw new Error('Невозможно удалить товар, который присутствует в заказе');
    }

    // Получаем информацию о фото для удаления
    const productResult = await this.client.query('SELECT photo FROM products WHERE id = $1', [productId]);
    const photoPath = productResult.rows[0]?.photo;

    // Удаляем товар
    await this.client.query('DELETE FROM products WHERE id = $1', [productId]);

    return photoPath;
  }

  async getOrders(userId = null, filters = {}) {
    let query = 'SELECT o.*, u.full_name, pp.address FROM orders o JOIN users u ON o.user_id = u.id JOIN pickup_points pp ON o.pickup_point_id = pp.id WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (userId) {
      query += ` AND o.user_id = $${paramIndex}`;
      params.push(userId);
      paramIndex++;
    }

    if (filters.status) {
      query += ` AND o.status = $${paramIndex}`;
      params.push(filters.status);
      paramIndex++;
    }

    // Поиск по всем текстовым полям
    if (filters.search) {
      query += ` AND (
        u.full_name ILIKE $${paramIndex} OR 
        o.code ILIKE $${paramIndex} OR 
        o.order_number::text ILIKE $${paramIndex} OR
        pp.address ILIKE $${paramIndex}
      )`;
      params.push(`%${filters.search}%`);
      paramIndex++;
    }

    // Сортировка
    if (filters.sortBy) {
      const sortOrder = filters.sortOrder || 'ASC';
      let sortColumn;
      if (filters.sortBy === 'date') {
        sortColumn = 'o.order_date';
      } else if (filters.sortBy === 'address') {
        sortColumn = 'pp.address';
      } else {
        sortColumn = 'o.order_number';
      }
      query += ` ORDER BY ${sortColumn} ${sortOrder}`;
    } else {
      query += ' ORDER BY o.order_date DESC';
    }

    const result = await this.client.query(query, params);
    return result.rows;
  }

  async getOrderById(orderId) {
    if (!orderId || isNaN(orderId)) {
      throw new Error('Некорректный ID заказа');
    }
    const result = await this.client.query(
      'SELECT o.*, u.full_name, pp.address FROM orders o JOIN users u ON o.user_id = u.id JOIN pickup_points pp ON o.pickup_point_id = pp.id WHERE o.id = $1',
      [orderId]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async getNextOrderNumber() {
    const result = await this.client.query('SELECT MAX(order_number) as max_number FROM orders');
    return result.rows[0].max_number ? result.rows[0].max_number + 1 : 1;
  }

  async getPickupPoints() {
    const result = await this.client.query('SELECT * FROM pickup_points ORDER BY address');
    return result.rows;
  }

  async getOrderStatuses() {
    // Получаем уникальные статусы из существующих заказов
    const result = await this.client.query('SELECT DISTINCT status FROM orders ORDER BY status');
    return result.rows.map(r => r.status);
  }

  async addOrder(orderData) {
    if (!orderData || !orderData.pickupPointId) {
      throw new Error('Пункт выдачи обязателен');
    }
    
    // Если userId не указан, берем первого клиента из базы
    let userId = orderData.userId;
    if (!userId) {
      const clientResult = await this.client.query(
        "SELECT id FROM users WHERE role = 'Авторизированный клиент' LIMIT 1"
      );
      if (clientResult.rows.length === 0) {
        throw new Error('Не найден клиент для создания заказа');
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
        orderData.status
      ]
    );
    return result.rows[0];
  }

  async updateOrder(orderId, orderData) {
    if (!orderId || isNaN(orderId)) {
      throw new Error('Некорректный ID заказа');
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
        orderId
      ]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async deleteOrder(orderId) {
    if (!orderId || isNaN(orderId)) {
      throw new Error('Некорректный ID заказа');
    }
    // Удаляем позиции заказа
    await this.client.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);
    // Удаляем заказ
    await this.client.query('DELETE FROM orders WHERE id = $1', [orderId]);
    return true;
  }

  async getOrderItems(orderId) {
    const result = await this.client.query(
      `SELECT oi.*, p.article, p.name 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = $1`,
      [orderId]
    );
    return result.rows;
  }
}

export default DbService;

