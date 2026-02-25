// Конфигурация предметной области
// Этот файл содержит все настройки, которые нужно изменить для адаптации под новую предметную область

export const domainConfig = {
  // Название приложения
  appName: 'Кондитерская "Сладкий рай"',
  
  // Названия таблиц БД
  tables: {
    users: 'users',
    products: 'products',
    orders: 'orders',
    orderItems: 'order_items',
    pickupPoints: 'pickup_points'
  },
  
  // Названия колонок БД
  columns: {
    // Таблица products
    product: {
      id: 'id',
      article: 'article',
      name: 'name',
      unit: 'unit',
      price: 'price',
      confectionery: 'confectionery', // Производитель/Кондитерская (адаптировать под предметную область)
      cakeType: 'cake_type', // Тип торта (адаптировать под предметную область)
      category: 'category',
      discount: 'discount',
      stockQuantity: 'stock_quantity',
      description: 'description',
      photo: 'photo',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    // Таблица orders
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
    // Таблица users
    user: {
      id: 'id',
      role: 'role',
      fullName: 'full_name',
      login: 'login',
      password: 'password',
      createdAt: 'created_at'
    },
    // Таблица pickup_points
    pickupPoint: {
      id: 'id',
      address: 'address',
      createdAt: 'created_at'
    },
    // Таблица order_items
    orderItem: {
      id: 'id',
      orderId: 'order_id',
      productId: 'product_id',
      quantity: 'quantity',
      createdAt: 'created_at'
    }
  },
  
  // Роли пользователей
  roles: {
    admin: 'Администратор',
    manager: 'Менеджер',
    client: 'Авторизированный клиент'
  },
  
  // Статусы заказов
  orderStatuses: {
    new: 'Новый',
    processing: 'В обработке',
    completed: 'Завершен',
    cancelled: 'Отменен'
  },
  
  // Тексты для UI - Общие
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
      guestAccess: 'Просмотр товаров как гость',
      noData: 'Данные не найдены',
      error: 'Ошибка',
      success: 'Успех',
      confirm: 'Подтверждение',
      required: '*'
    },
    
    // Тексты для страницы входа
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
    
    // Тексты для товаров
    products: {
      title: 'Каталог товаров',
      addProduct: '+ Добавить товар',
      editProduct: 'Редактирование товара',
      addProductTitle: 'Добавление товара',
      noProducts: 'Товары не найдены',
      filtersTitle: 'Фильтры и поиск',
      searchPlaceholder: 'Название или описание',
      categoryLabel: 'Категория:',
      allCategories: 'Все категории',
      cakeTypeLabel: 'Тип торта:', // Адаптировать под предметную область
      allTypes: 'Все типы',
      confectioneryLabel: 'Кондитерская:', // Адаптировать под предметную область
      allConfectioneries: 'Все кондитерские',
      supplierLabel: 'Поставщик:',
      allSuppliers: 'Все поставщики',
      priceFromLabel: 'Цена от:',
      priceToLabel: 'Цена до:',
      sortBy: 'Сортировка:',
      sortByName: 'По названию',
      sortByPrice: 'По цене',
      sortByDiscount: 'По скидке',
      sortByStock: 'По количеству на складе',
      // Поля карточки товара
      descriptionLabel: 'Описание товара:',
      noDescription: 'Нет описания',
      manufacturerLabel: 'Производитель / Поставщик:',
      priceLabel: 'Цена:',
      unitLabel: 'Единица измерения:',
      stockQuantityLabel: 'Количество на складе:',
      discountLabel: 'Действующая скидка',
      stockUnit: 'шт.',
      currency: 'руб.',
      // Сообщения
      deleteConfirm: 'Вы уверены, что хотите удалить этот товар?',
      deleteSuccess: 'Товар успешно удален',
      deleteError: 'Не удалось удалить товар',
      deleteErrorInOrder: 'Невозможно удалить товар, который присутствует в заказе',
      saveSuccess: 'Товар успешно сохранен',
      saveError: 'Не удалось сохранить товар',
      loadError: 'Ошибка получения товаров'
    },
    
    // Тексты для заказов
    orders: {
      title: 'Заказы',
      addOrder: '+ Добавить заказ',
      editOrder: 'Редактирование заказа',
      addOrderTitle: 'Добавление заказа',
      noOrders: 'Заказы не найдены',
      filtersTitle: 'Фильтры и поиск',
      searchPlaceholder: 'Поиск по всем полям',
      statusLabel: 'Статус заказа:',
      allStatuses: 'Все статусы',
      sortByDate: 'По дате',
      sortByAddress: 'По адресу пункта выдачи',
      // Поля формы заказа
      orderNumberLabel: 'Номер заказа:',
      orderDateLabel: 'Дата заказа',
      deliveryDateLabel: 'Дата доставки',
      pickupPointLabel: 'Адрес пункта выдачи',
      codeLabel: 'Код для получения:',
      statusLabelForm: 'Статус заказа',
      selectPickupPoint: 'Выберите пункт выдачи',
      selectStatus: 'Выберите статус',
      // Таблица заказов
      orderNumberHeader: 'Номер заказа',
      orderDateHeader: 'Дата заказа',
      deliveryDateHeader: 'Дата доставки',
      pickupPointHeader: 'Адрес пункта выдачи',
      clientNameHeader: 'ФИО клиента',
      codeHeader: 'Код для получения',
      statusHeader: 'Статус заказа',
      actionsHeader: 'Действия',
      // Сообщения
      deleteConfirm: 'Вы уверены, что хотите удалить этот заказ?',
      deleteSuccess: 'Заказ успешно удален',
      deleteError: 'Не удалось удалить заказ',
      saveSuccess: 'Заказ успешно сохранен',
      saveError: 'Не удалось сохранить заказ',
      loadError: 'Ошибка получения заказов',
      orderNotFound: 'Заказ не найден',
      deliveryDateBeforeOrderError: 'Дата доставки не может быть раньше даты заказа'
    },
    
    // Тексты для формы товара
    productForm: {
      basicInfo: 'Основная информация',
      imageSection: 'Изображение',
      characteristics: 'Характеристики и цены',
      idLabel: 'ID товара:',
      articleLabel: 'Артикул',
      nameLabel: 'Наименование товара',
      categoryLabel: 'Категория товара',
      selectCategory: 'Выберите категорию',
      descriptionLabel: 'Описание товара:',
      cakeTypeLabel: 'Тип торта:', // Адаптировать под предметную область
      selectCakeType: 'Выберите тип торта',
      manufacturerLabel: 'Производитель',
      selectManufacturer: 'Выберите производителя',
      supplierLabel: 'Поставщик',
      priceLabel: 'Цена (руб.)',
      priceHint: 'Может включать сотые части (например, 123.45)',
      unitLabel: 'Единица измерения',
      stockQuantityLabel: 'Количество на складе (шт.)',
      stockHint: 'Не может быть отрицательным',
      discountLabel: 'Действующая скидка (%)',
      imageHint: 'Рекомендуемый размер: 300x200 пикселей',
      selectImage: 'Выбрать изображение',
      replaceImage: 'Заменить изображение',
      saveButton: 'Сохранить изменения',
      addButton: 'Добавить товар',
      saving: 'Сохранение...',
      cancelConfirm: 'Вы уверены, что хотите отменить изменения?',
      // Валидация
      articleRequired: 'Артикул обязателен для заполнения',
      nameRequired: 'Наименование товара обязательно для заполнения',
      categoryRequired: 'Категория обязательна для выбора',
      manufacturerRequired: 'Производитель обязателен для выбора',
      supplierRequired: 'Поставщик обязателен для заполнения',
      priceRequired: 'Цена должна быть неотрицательным числом',
      stockRequired: 'Количество на складе должно быть неотрицательным числом',
      discountRequired: 'Скидка должна быть числом от 0 до 100',
      unitRequired: 'Единица измерения обязательна для заполнения',
      imageError: 'Выбранный файл не является изображением',
      validationError: 'Пожалуйста, исправьте ошибки в форме',
      productNotFound: 'Товар не найден',
      articleExists: 'Товар с таким артикулом уже существует'
    },
    
    // Тексты для формы заказа
    orderForm: {
      basicInfo: 'Основная информация',
      orderNumberLabel: 'Номер заказа:',
      codeLabel: 'Код для получения:',
      orderDateLabel: 'Дата заказа',
      deliveryDateLabel: 'Дата доставки',
      pickupPointLabel: 'Адрес пункта выдачи',
      selectPickupPoint: 'Выберите пункт выдачи',
      statusLabel: 'Статус заказа',
      selectStatus: 'Выберите статус',
      saveButton: 'Сохранить изменения',
      addButton: 'Добавить заказ',
      saving: 'Сохранение...',
      cancelConfirm: 'Вы уверены, что хотите отменить изменения?',
      // Валидация
      orderDateRequired: 'Дата заказа обязательна для заполнения',
      deliveryDateRequired: 'Дата доставки обязательна для заполнения',
      pickupPointRequired: 'Адрес пункта выдачи обязателен для выбора',
      statusRequired: 'Статус заказа обязателен для выбора',
      validationError: 'Пожалуйста, исправьте ошибки в форме',
      orderNotFound: 'Заказ не найден'
    }
  },
  
  // Названия CSV файлов для импорта
  csvFiles: {
    users: 'user.csv',
    pickupPoints: 'punkt_vydachy_zakazov.csv', // Адаптировать под предметную область
    products: 'tovar.csv', // Адаптировать под предметную область
    orders: 'order.csv'
  },
  
  // Маппинг колонок CSV для импорта
  csvColumns: {
    users: {
      role: 'Роль сотрудника',
      fullName: 'ФИО',
      login: 'Логин',
      password: 'Пароль'
    },
    products: {
      article: 'Артикул',
      name: 'Наименование товара',
      unit: 'Единица измерения',
      price: 'Цена (руб.)',
      confectionery: 'Кондитерская / Бренд', // Адаптировать под предметную область
      cakeType: 'Тип торта', // Адаптировать под предметную область
      category: 'Категория торта', // Адаптировать под предметную область
      discount: 'Действующая скидка (%)',
      stockQuantity: 'Кол-во на складе (шт.)',
      description: 'Описание товара',
      photo: 'Фото'
    },
    orders: {
      orderNumber: 'Номер заказа',
      orderDate: 'Дата заказа',
      deliveryDate: 'Дата доставки',
      pickupPointId: 'Адрес пункта выдачи',
      fullName: 'ФИО авторизированного клиента',
      code: 'Код для получения',
      status: 'Статус заказа',
      articles: 'Артикул заказа' // Формат: "T001C1, 2, T002F4, 1"
    }
  }
};

export default domainConfig;
