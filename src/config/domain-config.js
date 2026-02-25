export const domainConfig = {
  appName: 'ООО «ВелосипедДрайв»',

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
    product: {
      id: 'id',
      article: 'article',
      name: 'name',
      unit: 'unit',
      price: 'price',
      brand: 'brand',
      bikeType: 'bike_type',
      category: 'category',
      discount: 'discount',
      stockQuantity: 'stock_quantity',
      description: 'description',
      photo: 'photo',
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
      address: 'address',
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
      title: 'Каталог велосипедов',
      addProduct: '+ Добавить велосипед',
      editProduct: 'Редактирование велосипеда',
      addProductTitle: 'Добавление велосипеда',
      noProducts: 'Велосипеды не найдены',
      filtersTitle: 'Фильтры и поиск',
      searchPlaceholder: 'Название или описание',
      categoryLabel: 'Категория:',
      allCategories: 'Все категории',
      cakeTypeLabel: 'Тип велосипеда:',
      allTypes: 'Все типы',
      confectioneryLabel: 'Бренд:',
      allConfectioneries: 'Все бренды',
      supplierLabel: 'Поставщик:',
      allSuppliers: 'Все поставщики',
      priceFromLabel: 'Цена от:',
      priceToLabel: 'Цена до:',
      discountRangeLabel: 'Диапазон скидки:',
      allDiscountRanges: 'Все диапазоны',
      discountRangeLow: '0–11,99%',
      discountRangeMedium: '12–18,99%',
      discountRangeHigh: '19% и более',
      sortBy: 'Сортировка:',
      sortByName: 'По названию',
      sortByPrice: 'По цене',
      sortByDiscount: 'По скидке',
      sortByStock: 'По количеству на складе',
      descriptionLabel: 'Описание велосипеда:',
      noDescription: 'Нет описания',
      manufacturerLabel: 'Производитель / Бренд:',
      priceLabel: 'Цена:',
      unitLabel: 'Единица измерения:',
      stockQuantityLabel: 'Количество на складе:',
      discountLabel: 'Действующая скидка',
      stockUnit: 'шт.',
      currency: 'руб.',
      deleteConfirm: 'Вы уверены, что хотите удалить этот велосипед?',
      deleteSuccess: 'Велосипед успешно удален',
      deleteError: 'Не удалось удалить велосипед',
      deleteErrorInOrder: 'Невозможно удалить велосипед, который присутствует в заказе',
      saveSuccess: 'Велосипед успешно сохранен',
      saveError: 'Не удалось сохранить велосипед',
      loadError: 'Ошибка получения велосипедов. Проверьте подключение к базе данных и попробуйте снова.'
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
      orderNumberLabel: 'Номер заказа:',
      orderDateLabel: 'Дата заказа',
      deliveryDateLabel: 'Дата доставки',
      pickupPointLabel: 'Адрес пункта выдачи',
      codeLabel: 'Код для получения:',
      statusLabelForm: 'Статус заказа',
      selectPickupPoint: 'Выберите пункт выдачи',
      selectStatus: 'Выберите статус',
      orderNumberHeader: 'Номер заказа',
      orderDateHeader: 'Дата заказа',
      deliveryDateHeader: 'Дата доставки',
      pickupPointHeader: 'Адрес пункта выдачи',
      clientNameHeader: 'ФИО клиента',
      codeHeader: 'Код для получения',
      statusHeader: 'Статус заказа',
      actionsHeader: 'Действия',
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
      idLabel: 'ID велосипеда:',
      articleLabel: 'Артикул',
      nameLabel: 'Наименование велосипеда',
      categoryLabel: 'Категория велосипеда',
      selectCategory: 'Выберите категорию',
      descriptionLabel: 'Описание велосипеда:',
      cakeTypeLabel: 'Тип велосипеда:',
      selectCakeType: 'Выберите тип велосипеда',
      manufacturerLabel: 'Бренд',
      selectManufacturer: 'Выберите бренд',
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
      addButton: 'Добавить велосипед',
      saving: 'Сохранение...',
      cancelConfirm: 'Вы уверены, что хотите отменить изменения?',
      articleRequired: 'Артикул обязателен для заполнения',
      nameRequired: 'Наименование велосипеда обязательно для заполнения',
      categoryRequired: 'Категория велосипеда обязательна для выбора',
      manufacturerRequired: 'Бренд обязателен для выбора',
      supplierRequired: 'Поставщик обязателен для заполнения',
      priceRequired: 'Цена должна быть неотрицательным числом',
      stockRequired: 'Количество на складе должно быть неотрицательным числом',
      discountRequired: 'Скидка должна быть числом от 0 до 100',
      unitRequired: 'Единица измерения обязательна для заполнения',
      imageError: 'Выбранный файл не является изображением',
      validationError: 'Пожалуйста, исправьте ошибки в форме',
      productNotFound: 'Велосипед не найден',
      articleExists: 'Велосипед с таким артикулом уже существует'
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
  users: 'users.csv',
  pickupPoints: 'pickup_points.csv',
  products: 'items.csv',
  orders: 'orders.csv'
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
      price: 'Цена',
      supplier: 'Поставщик',
      brand: 'Производитель',
      bikeType: 'Категория товара',
      category: 'Категория товара',
      discount: 'Действующая скидка',
      stockQuantity: 'Кол-во на складе',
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
      articles: 'Артикул заказа'
    }
  }
};

export default domainConfig;
