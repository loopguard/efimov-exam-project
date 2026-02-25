import DbService from '../services/dbService.js';

export function setupDbHandlers(ipcMain, dbService, imageService) {
  ipcMain.handle('db:auth', async (event, login, password) => {
    try {
      const user = await dbService.auth(login, password);
      if (user) {
        return { success: true, user };
      }
      return { success: false, message: 'Неверный логин или пароль' };
    } catch (error) {
      console.error('Ошибка авторизации:', error);
      return { success: false, message: 'Ошибка при авторизации' };
    }
  });

  ipcMain.handle('db:getProducts', async (event, filters = {}) => {
    try {
      const products = await dbService.getProducts(filters);
      return { success: true, products };
    } catch (error) {
      console.error('Ошибка получения товаров:', error);
      return { success: false, message: 'Ошибка при получении товаров', products: [] };
    }
  });

  ipcMain.handle('db:getProductCategories', async () => {
    try {
      const categories = await dbService.getProductCategories();
      return { success: true, categories };
    } catch (error) {
      console.error('Ошибка получения категорий:', error);
      return { success: false, categories: [] };
    }
  });

  ipcMain.handle('db:getCakeTypes', async () => {
    try {
      const cakeTypes = await dbService.getCakeTypes();
      return { success: true, cakeTypes };
    } catch (error) {
      console.error('Ошибка получения типов тортов:', error);
      return { success: false, cakeTypes: [] };
    }
  });

  ipcMain.handle('db:getConfectioneries', async () => {
    try {
      const confectioneries = await dbService.getConfectioneries();
      return { success: true, confectioneries };
    } catch (error) {
      console.error('Ошибка получения кондитерских:', error);
      return { success: false, confectioneries: [] };
    }
  });

  ipcMain.handle('db:getProductById', async (event, productId) => {
    try {
      const product = await dbService.getProductById(productId);
      if (product) {
        return { success: true, product };
      }
      return { success: false, message: 'Товар не найден' };
    } catch (error) {
      console.error('Ошибка получения товара:', error);
      return { success: false, message: 'Ошибка при получении товара' };
    }
  });

  ipcMain.handle('db:getNextProductId', async () => {
    try {
      const nextId = await dbService.getNextProductId();
      return { success: true, nextId };
    } catch (error) {
      console.error('Ошибка получения следующего ID:', error);
      return { success: false, nextId: 1 };
    }
  });

  ipcMain.handle('db:checkProductInOrders', async (event, productId) => {
    try {
      const inOrders = await dbService.checkProductInOrders(productId);
      return { success: true, inOrders };
    } catch (error) {
      console.error('Ошибка проверки товара в заказах:', error);
      return { success: false, inOrders: true }; // Безопаснее считать, что товар используется
    }
  });

  ipcMain.handle('db:addProduct', async (event, productData) => {
    try {
      const product = await dbService.addProduct(productData);
      return { success: true, product };
    } catch (error) {
      console.error('Ошибка добавления товара:', error);
      if (error.code === '23505') { // Unique violation
        return { success: false, message: 'Товар с таким артикулом уже существует' };
      }
      return { success: false, message: 'Ошибка при добавлении товара' };
    }
  });

  ipcMain.handle('db:updateProduct', async (event, productId, productData) => {
    try {
      const product = await dbService.updateProduct(productId, productData);
      if (product) {
        return { success: true, product };
      }
      return { success: false, message: 'Товар не найден' };
    } catch (error) {
      console.error('Ошибка обновления товара:', error);
      if (error.code === '23505') {
        return { success: false, message: 'Товар с таким артикулом уже существует' };
      }
      return { success: false, message: 'Ошибка при обновлении товара' };
    }
  });

  ipcMain.handle('db:deleteProduct', async (event, productId) => {
    try {
      const photoPath = await dbService.deleteProduct(productId);
      
      // Удаляем изображение, если оно было загружено пользователем
      if (photoPath && imageService) {
        imageService.deleteImage(photoPath);
      }
      
      return { success: true };
    } catch (error) {
      console.error('Ошибка удаления товара:', error);
      if (error.message.includes('Невозможно удалить товар')) {
        return { success: false, message: error.message };
      }
      return { success: false, message: 'Ошибка при удалении товара' };
    }
  });

  ipcMain.handle('db:getOrders', async (event, userId = null, filters = {}) => {
    try {
      const orders = await dbService.getOrders(userId, filters);
      return { success: true, orders };
    } catch (error) {
      console.error('Ошибка получения заказов:', error);
      return { success: false, message: 'Ошибка при получении заказов', orders: [] };
    }
  });

  ipcMain.handle('db:getOrderById', async (event, orderId) => {
    try {
      const order = await dbService.getOrderById(orderId);
      if (order) {
        return { success: true, order };
      }
      return { success: false, message: 'Заказ не найден' };
    } catch (error) {
      console.error('Ошибка получения заказа:', error);
      return { success: false, message: 'Ошибка при получении заказа' };
    }
  });

  ipcMain.handle('db:getNextOrderNumber', async () => {
    try {
      const nextNumber = await dbService.getNextOrderNumber();
      return { success: true, nextNumber };
    } catch (error) {
      console.error('Ошибка получения следующего номера заказа:', error);
      return { success: false, nextNumber: 1 };
    }
  });

  ipcMain.handle('db:getPickupPoints', async () => {
    try {
      const pickupPoints = await dbService.getPickupPoints();
      return { success: true, pickupPoints };
    } catch (error) {
      console.error('Ошибка получения пунктов выдачи:', error);
      return { success: false, pickupPoints: [] };
    }
  });

  ipcMain.handle('db:getOrderStatuses', async () => {
    try {
      const statuses = await dbService.getOrderStatuses();
      return { success: true, statuses };
    } catch (error) {
      console.error('Ошибка получения статусов заказов:', error);
      return { success: false, statuses: [] };
    }
  });

  ipcMain.handle('db:addOrder', async (event, orderData) => {
    try {
      const order = await dbService.addOrder(orderData);
      return { success: true, order };
    } catch (error) {
      console.error('Ошибка добавления заказа:', error);
      return { success: false, message: error.message || 'Ошибка при добавлении заказа' };
    }
  });

  ipcMain.handle('db:updateOrder', async (event, orderId, orderData) => {
    try {
      const order = await dbService.updateOrder(orderId, orderData);
      if (order) {
        return { success: true, order };
      }
      return { success: false, message: 'Заказ не найден' };
    } catch (error) {
      console.error('Ошибка обновления заказа:', error);
      return { success: false, message: error.message || 'Ошибка при обновлении заказа' };
    }
  });

  ipcMain.handle('db:deleteOrder', async (event, orderId) => {
    try {
      await dbService.deleteOrder(orderId);
      return { success: true };
    } catch (error) {
      console.error('Ошибка удаления заказа:', error);
      return { success: false, message: error.message || 'Ошибка при удалении заказа' };
    }
  });

  ipcMain.handle('db:getOrderItems', async (event, orderId) => {
    try {
      const items = await dbService.getOrderItems(orderId);
      return { success: true, items };
    } catch (error) {
      console.error('Ошибка получения позиций заказа:', error);
      return { success: false, items: [] };
    }
  });
}

