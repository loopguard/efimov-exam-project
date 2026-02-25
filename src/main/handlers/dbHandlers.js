// Формирует стандартизированный объект ошибки для IPC-ответов
const createErrorResponse = (error, fallbackMessage, extra = {}) => {
  const errorCode = error && error.code ? error.code : "UNKNOWN_ERROR";
  const message = error && error.message ? error.message : fallbackMessage;
  return {
    success: false,
    errorCode,
    message,
    ...extra,
  };
};

// Универсальная обёртка для безопасного выполнения запросов к БД
const handleDbCall = async (
  operation,
  logPrefix,
  fallbackMessage,
  extraOnError = {},
) => {
  try {
    return await operation();
  } catch (error) {
    console.error(logPrefix, error);
    return createErrorResponse(error, fallbackMessage, extraOnError);
  }
};

// Регистрирует IPC-обработчики для всех операций с БД
export function setupDbHandlers(ipcMain, dbService, imageService) {
  ipcMain.handle("db:auth", async (event, login, password) => {
    try {
      const user = await dbService.auth(login, password);
      if (user) {
        return { success: true, user };
      }
      return { success: false, message: "Неверный логин или пароль" };
    } catch (error) {
      console.error("Ошибка авторизации:", error);
      return { success: false, message: "Ошибка при авторизации" };
    }
  });

  ipcMain.handle("db:getProducts", (event, filters = {}) =>
    handleDbCall(
      async () => {
        const products = await dbService.getProducts(filters);
        return { success: true, products };
      },
      "Ошибка получения товаров:",
      "Ошибка при получении товаров",
      { products: [] },
    ),
  );

  ipcMain.handle("db:getProductCategories", () =>
    handleDbCall(
      async () => {
        const categories = await dbService.getProductCategories();
        return { success: true, categories };
      },
      "Ошибка получения категорий:",
      "Ошибка при получении категорий",
      { categories: [] },
    ),
  );

  ipcMain.handle("db:getBikeTypes", () =>
    handleDbCall(
      async () => {
        const bikeTypes = await dbService.getBikeTypes();
        return { success: true, bikeTypes };
      },
      "Ошибка получения типов велосипедов:",
      "Ошибка при получении типов велосипедов",
      { bikeTypes: [] },
    ),
  );

  ipcMain.handle("db:getBrands", () =>
    handleDbCall(
      async () => {
        const brands = await dbService.getBrands();
        return { success: true, brands };
      },
      "Ошибка получения брендов:",
      "Ошибка при получении брендов",
      { brands: [] },
    ),
  );

  ipcMain.handle("db:getProductById", (event, productId) =>
    handleDbCall(
      async () => {
        const product = await dbService.getProductById(productId);
        if (product) {
          return { success: true, product };
        }
        return { success: false, message: "Товар не найден" };
      },
      "Ошибка получения товара:",
      "Ошибка при получении товара",
    ),
  );

  ipcMain.handle("db:getNextProductId", () =>
    handleDbCall(
      async () => {
        const nextId = await dbService.getNextProductId();
        return { success: true, nextId };
      },
      "Ошибка получения следующего ID:",
      "Ошибка при получении следующего ID",
      { nextId: 1 },
    ),
  );

  ipcMain.handle("db:checkProductInOrders", (event, productId) =>
    handleDbCall(
      async () => {
        const inOrders = await dbService.checkProductInOrders(productId);
        return { success: true, inOrders };
      },
      "Ошибка проверки товара в заказах:",
      "Ошибка при проверке товара в заказах",
      { inOrders: true },
    ),
  );

  ipcMain.handle("db:addProduct", async (event, productData) => {
    try {
      const product = await dbService.addProduct(productData);
      return { success: true, product };
    } catch (error) {
      console.error("Ошибка добавления товара:", error);
      if (error.code === "23505") {
        // Unique violation
        return {
          success: false,
          errorCode: "UNIQUE_VIOLATION",
          message: "Товар с таким артикулом уже существует",
        };
      }
      return createErrorResponse(error, "Ошибка при добавлении товара");
    }
  });

  ipcMain.handle("db:updateProduct", async (event, productId, productData) => {
    try {
      const product = await dbService.updateProduct(productId, productData);
      if (product) {
        return { success: true, product };
      }
      return { success: false, message: "Товар не найден" };
    } catch (error) {
      console.error("Ошибка обновления товара:", error);
      if (error.code === "23505") {
        return {
          success: false,
          errorCode: "UNIQUE_VIOLATION",
          message: "Товар с таким артикулом уже существует",
        };
      }
      return createErrorResponse(error, "Ошибка при обновлении товара");
    }
  });

  ipcMain.handle("db:deleteProduct", async (event, productId) => {
    try {
      const photoPath = await dbService.deleteProduct(productId);

      // Удаляем изображение, если оно было загружено пользователем
      if (photoPath && imageService) {
        imageService.deleteImage(photoPath);
      }

      return { success: true };
    } catch (error) {
      console.error("Ошибка удаления товара:", error);
      if (error.message.includes("Невозможно удалить товар")) {
        return {
          success: false,
          errorCode: "PRODUCT_IN_ORDER",
          message: error.message,
        };
      }
      return createErrorResponse(error, "Ошибка при удалении товара");
    }
  });

  ipcMain.handle("db:getOrders", (event, userId = null, filters = {}) =>
    handleDbCall(
      async () => {
        const orders = await dbService.getOrders(userId, filters);
        return { success: true, orders };
      },
      "Ошибка получения заказов:",
      "Ошибка при получении заказов",
      { orders: [] },
    ),
  );

  ipcMain.handle("db:getOrderById", (event, orderId) =>
    handleDbCall(
      async () => {
        const order = await dbService.getOrderById(orderId);
        if (order) {
          return { success: true, order };
        }
        return { success: false, message: "Заказ не найден" };
      },
      "Ошибка получения заказа:",
      "Ошибка при получении заказа",
    ),
  );

  ipcMain.handle("db:getNextOrderNumber", () =>
    handleDbCall(
      async () => {
        const nextNumber = await dbService.getNextOrderNumber();
        return { success: true, nextNumber };
      },
      "Ошибка получения следующего номера заказа:",
      "Ошибка при получении следующего номера заказа",
      { nextNumber: 1 },
    ),
  );

  ipcMain.handle("db:getPickupPoints", () =>
    handleDbCall(
      async () => {
        const pickupPoints = await dbService.getPickupPoints();
        return { success: true, pickupPoints };
      },
      "Ошибка получения пунктов выдачи:",
      "Ошибка при получении пунктов выдачи",
      { pickupPoints: [] },
    ),
  );

  ipcMain.handle("db:getOrderStatuses", () =>
    handleDbCall(
      async () => {
        const statuses = await dbService.getOrderStatuses();
        return { success: true, statuses };
      },
      "Ошибка получения статусов заказов:",
      "Ошибка при получении статусов заказов",
      { statuses: [] },
    ),
  );

  ipcMain.handle("db:addOrder", (event, orderData) =>
    handleDbCall(
      async () => {
        const order = await dbService.addOrder(orderData);
        return { success: true, order };
      },
      "Ошибка добавления заказа:",
      "Ошибка при добавлении заказа",
    ),
  );

  ipcMain.handle("db:updateOrder", (event, orderId, orderData) =>
    handleDbCall(
      async () => {
        const order = await dbService.updateOrder(orderId, orderData);
        if (order) {
          return { success: true, order };
        }
        return { success: false, message: "Заказ не найден" };
      },
      "Ошибка обновления заказа:",
      "Ошибка при обновлении заказа",
    ),
  );

  ipcMain.handle("db:deleteOrder", (event, orderId) =>
    handleDbCall(
      async () => {
        await dbService.deleteOrder(orderId);
        return { success: true };
      },
      "Ошибка удаления заказа:",
      "Ошибка при удалении заказа",
    ),
  );

  ipcMain.handle("db:getOrderItems", (event, orderId) =>
    handleDbCall(
      async () => {
        const items = await dbService.getOrderItems(orderId);
        return { success: true, items };
      },
      "Ошибка получения позиций заказа:",
      "Ошибка при получении позиций заказа",
      { items: [] },
    ),
  );
}
