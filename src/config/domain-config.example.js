// ПРИМЕР КОНФИГУРАЦИИ ПРЕДМЕТНОЙ ОБЛАСТИ
// Скопируйте этот файл в domain-config.js и адаптируйте под свою предметную область

export const domainConfig = {
  // ============================================
  // 1. НАЗВАНИЕ ПРИЛОЖЕНИЯ
  // ============================================
  // Измените на название вашего приложения
  appName: 'Кондитерская "Сладкий рай"',
  
  // ============================================
  // 2. НАЗВАНИЯ ТАБЛИЦ БД
  // ============================================
  // Обычно не требуется изменять, если структура БД стандартная
  tables: {
    users: 'users',
    products: 'products', // Может быть 'items', 'goods', 'services' и т.д.
    orders: 'orders', // Может быть 'requests', 'applications' и т.д.
    orderItems: 'order_items',
    pickupPoints: 'pickup_points' // Может быть 'locations', 'points' и т.д.
  },
  
  // ============================================
  // 3. НАЗВАНИЯ КОЛОНОК БД
  // ============================================
  // Измените названия колонок, если они отличаются в вашей схеме БД
  columns: {
    product: {
      id: 'id',
      article: 'article', // Может быть 'code', 'sku' и т.д.
      name: 'name',
      unit: 'unit',
      price: 'price',
      confectionery: 'confectionery', // ⚠️ ИЗМЕНИТЬ: адаптировать под предметную область
      // Например: 'manufacturer', 'brand', 'supplier', 'provider' и т.д.
      cakeType: 'cake_type', // ⚠️ ИЗМЕНИТЬ: адаптировать под предметную область
      // Например: 'type', 'model', 'variant', 'style' и т.д.
      category: 'category',
      discount: 'discount',
      stockQuantity: 'stock_quantity', // Может быть 'quantity', 'amount' и т.д.
      description: 'description',
      photo: 'photo', // Может быть 'image', 'picture' и т.д.
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    order: {
      id: 'id',
      orderNumber: 'order_number',
      orderDate: 'order_date',
      deliveryDate: 'delivery_date',
      pickupPointId: 'pickup_point_id',
      userId: 'user_id',
      code: 'code',
      status: 'status',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    user: {
      id: 'id',
      role: 'role',
      fullName: 'full_name',
      login: 'login',
      password: 'password',
      createdAt: 'created_at'
    },
    pickupPoint: {
      id: 'id',
      address: 'address', // Может быть 'location', 'name' и т.д.
      createdAt: 'created_at'
    },
    orderItem: {
      id: 'id',
      orderId: 'order_id',
      productId: 'product_id',
      quantity: 'quantity',
      createdAt: 'created_at'
    }
  },
  
  // ============================================
  // 4. РОЛИ ПОЛЬЗОВАТЕЛЕЙ
  // ============================================
  // Измените названия ролей под вашу систему
  roles: {
    admin: 'Администратор',
    manager: 'Менеджер',
    client: 'Авторизированный клиент'
    // Добавьте свои роли при необходимости
  },
  
  // ============================================
  // 5. СТАТУСЫ ЗАКАЗОВ
  // ============================================
  // Измените статусы под вашу предметную область
  orderStatuses: {
    new: 'Новый',
    processing: 'В обработке',
    completed: 'Завершен',
    cancelled: 'Отменен'
    // Добавьте свои статусы при необходимости
  },
  
  // ============================================
  // 6. ТЕКСТЫ ДЛЯ UI
  // ============================================
  // Измените все тексты интерфейса под вашу предметную область
  ui: {
    common: {
      loading: 'Загрузка...',
      save: 'Сохранить',
      cancel: 'Отмена',
      delete: 'Удалить',
      edit: 'Редактировать',
      add: 'Добавить',
      search: 'Поиск',
      filter: 'Фильтр',
      clearFilters: 'Сбросить фильтры',
      back: 'Назад',
      logout: 'Выход',
      login: 'Вход',
      guestAccess: 'Просмотр товаров как гость', // ⚠️ ИЗМЕНИТЬ: "товаров" на вашу сущность
      noData: 'Данные не найдены',
      error: 'Ошибка',
      success: 'Успех',
      confirm: 'Подтверждение',
      required: '*'
    },
    
    login: {
      title: 'Вход в систему',
      loginLabel: 'Логин:',
      passwordLabel: 'Пароль:',
      submitButton: 'Войти',
      submitting: 'Вход...',
      errorAuth: 'Ошибка авторизации',
      errorDb: 'Ошибка при подключении к базе данных',
      invalidCredentials: 'Неверный логин или пароль'
    },
    
    products: {
      title: 'Каталог товаров', // ⚠️ ИЗМЕНИТЬ: "товаров" на вашу сущность
      addProduct: '+ Добавить товар', // ⚠️ ИЗМЕНИТЬ
      editProduct: 'Редактирование товара', // ⚠️ ИЗМЕНИТЬ
      addProductTitle: 'Добавление товара', // ⚠️ ИЗМЕНИТЬ
      noProducts: 'Товары не найдены', // ⚠️ ИЗМЕНИТЬ
      filtersTitle: 'Фильтры и поиск',
      searchPlaceholder: 'Название или описание',
      categoryLabel: 'Категория:',
      allCategories: 'Все категории',
      cakeTypeLabel: 'Тип торта:', // ⚠️ ИЗМЕНИТЬ: адаптировать под предметную область
      allTypes: 'Все типы',
      confectioneryLabel: 'Кондитерская:', // ⚠️ ИЗМЕНИТЬ: адаптировать под предметную область
      allConfectioneries: 'Все кондитерские', // ⚠️ ИЗМЕНИТЬ
      supplierLabel: 'Поставщик:',
      allSuppliers: 'Все поставщики',
      priceFromLabel: 'Цена от:',
      priceToLabel: 'Цена до:',
      sortBy: 'Сортировка:',
      sortByName: 'По названию',
      sortByPrice: 'По цене',
      sortByDiscount: 'По скидке',
      sortByStock: 'По количеству на складе',
      descriptionLabel: 'Описание товара:', // ⚠️ ИЗМЕНИТЬ
      noDescription: 'Нет описания',
      manufacturerLabel: 'Производитель / Поставщик:',
      priceLabel: 'Цена:',
      unitLabel: 'Единица измерения:',
      stockQuantityLabel: 'Количество на складе:',
      discountLabel: 'Действующая скидка',
      stockUnit: 'шт.',
      currency: 'руб.',
      deleteConfirm: 'Вы уверены, что хотите удалить этот товар?', // ⚠️ ИЗМЕНИТЬ
      deleteSuccess: 'Товар успешно удален', // ⚠️ ИЗМЕНИТЬ
      deleteError: 'Не удалось удалить товар', // ⚠️ ИЗМЕНИТЬ
      deleteErrorInOrder: 'Невозможно удалить товар, который присутствует в заказе', // ⚠️ ИЗМЕНИТЬ
      saveSuccess: 'Товар успешно сохранен', // ⚠️ ИЗМЕНИТЬ
      saveError: 'Не удалось сохранить товар', // ⚠️ ИЗМЕНИТЬ
      loadError: 'Ошибка получения товаров' // ⚠️ ИЗМЕНИТЬ
    },
    
    orders: {
      title: 'Заказы', // ⚠️ ИЗМЕНИТЬ: может быть "Заявки", "Обращения" и т.д.
      addOrder: '+ Добавить заказ', // ⚠️ ИЗМЕНИТЬ
      editOrder: 'Редактирование заказа', // ⚠️ ИЗМЕНИТЬ
      addOrderTitle: 'Добавление заказа', // ⚠️ ИЗМЕНИТЬ
      noOrders: 'Заказы не найдены', // ⚠️ ИЗМЕНИТЬ
      // ... остальные тексты аналогично
    },
    
    productForm: {
      // Все тексты формы товара
      cakeTypeLabel: 'Тип торта:', // ⚠️ ИЗМЕНИТЬ: адаптировать под предметную область
      // ... остальные тексты
    },
    
    orderForm: {
      // Все тексты формы заказа
      // ... остальные тексты
    }
  },
  
  // ============================================
  // 7. НАЗВАНИЯ CSV ФАЙЛОВ
  // ============================================
  // Измените названия CSV файлов под ваши файлы данных
  csvFiles: {
    users: 'user.csv',
    pickupPoints: 'punkt_vydachy_zakazov.csv', // ⚠️ ИЗМЕНИТЬ
    products: 'tovar.csv', // ⚠️ ИЗМЕНИТЬ
    orders: 'order.csv'
  },
  
  // ============================================
  // 8. МАППИНГ КОЛОНОК CSV
  // ============================================
  // Измените названия колонок CSV под ваши файлы
  csvColumns: {
    users: {
      role: 'Роль сотрудника',
      fullName: 'ФИО',
      login: 'Логин',
      password: 'Пароль'
    },
    products: {
      article: 'Артикул',
      name: 'Наименование товара', // ⚠️ ИЗМЕНИТЬ
      unit: 'Единица измерения',
      price: 'Цена (руб.)',
      confectionery: 'Кондитерская / Бренд', // ⚠️ ИЗМЕНИТЬ: адаптировать под предметную область
      cakeType: 'Тип торта', // ⚠️ ИЗМЕНИТЬ: адаптировать под предметную область
      category: 'Категория торта', // ⚠️ ИЗМЕНИТЬ
      discount: 'Действующая скидка (%)',
      stockQuantity: 'Кол-во на складе (шт.)',
      description: 'Описание товара', // ⚠️ ИЗМЕНИТЬ
      photo: 'Фото'
    },
    orders: {
      orderNumber: 'Номер заказа', // ⚠️ ИЗМЕНИТЬ
      orderDate: 'Дата заказа', // ⚠️ ИЗМЕНИТЬ
      deliveryDate: 'Дата доставки', // ⚠️ ИЗМЕНИТЬ
      pickupPointId: 'Адрес пункта выдачи', // ⚠️ ИЗМЕНИТЬ
      fullName: 'ФИО авторизированного клиента',
      code: 'Код для получения',
      status: 'Статус заказа', // ⚠️ ИЗМЕНИТЬ
      articles: 'Артикул заказа'
    }
  }
};

// ============================================
// ИНСТРУКЦИИ ПО АДАПТАЦИИ:
// ============================================
// 1. Скопируйте этот файл в domain-config.js
// 2. Найдите все места с пометкой ⚠️ ИЗМЕНИТЬ
// 3. Замените тексты на соответствующие вашей предметной области
// 4. Особое внимание уделите:
//    - Названиям колонок БД (columns.product.confectionery, cakeType)
//    - Текстам в UI (products.title, cakeTypeLabel и т.д.)
//    - Названиям CSV файлов и колонок
// 5. После изменений проверьте работу приложения

export default domainConfig;
