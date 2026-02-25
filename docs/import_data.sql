create table users
(
    id         serial
        primary key,
    role       varchar(50)  not null
        constraint users_role_check
            check ((role)::text = ANY
        ((ARRAY ['Администратор'::character varying, 'Менеджер'::character varying, 'Авторизированный клиент'::character varying])::text[])),
    full_name  varchar(255) not null,
    login      varchar(255) not null
        unique,
    password   varchar(255) not null,
    created_at timestamp default CURRENT_TIMESTAMP
);

alter table users
    owner to postgres;

create table pickup_points
(
    id         serial
        primary key,
    address    text not null
        unique,
    created_at timestamp default CURRENT_TIMESTAMP
);

alter table pickup_points
    owner to postgres;

create table products
(
    id             serial
        primary key,
    article        varchar(50)         not null
        unique,
    name           varchar(255)        not null,
    unit           varchar(50)         not null,
    price          numeric(10, 2)      not null
        constraint products_price_check
            check (price >= (0)::numeric),
    brand          varchar(255)        not null,
    bike_type      varchar(255)        not null,
    category       varchar(255)        not null,
    discount       integer   default 0 not null
        constraint products_discount_check
            check ((discount >= 0) AND (discount <= 100)),
    stock_quantity integer   default 0 not null
        constraint products_stock_quantity_check
            check (stock_quantity >= 0),
    description    text,
    photo          varchar(255),
    created_at     timestamp default CURRENT_TIMESTAMP,
    updated_at     timestamp default CURRENT_TIMESTAMP
);

alter table products
    owner to postgres;

create table orders
(
    id              serial
        primary key,
    order_number    integer     not null
        unique,
    order_date      date        not null,
    delivery_date   date        not null,
    pickup_point_id integer     not null
        references pickup_points
            on delete restrict,
    user_id         integer     not null
        references users
            on delete restrict,
    code            varchar(10) not null,
    status          varchar(50) not null
        constraint orders_status_check
            check ((status)::text = ANY
        ((ARRAY ['Новый'::character varying, 'В обработке'::character varying, 'Завершен'::character varying, 'Отменен'::character varying])::text[])),
    created_at      timestamp default CURRENT_TIMESTAMP,
    updated_at      timestamp default CURRENT_TIMESTAMP
);

alter table orders
    owner to postgres;


create table order_items
(
    id         serial
        primary key,
    order_id   integer not null
        references orders
            on delete cascade,
    product_id integer not null
        references products
            on delete restrict,
    quantity   integer not null
        constraint order_items_quantity_check
            check (quantity > 0),
    created_at timestamp default CURRENT_TIMESTAMP,
    unique (order_id, product_id)
);


alter table order_items
    owner to postgres;


INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (1, 'Администратор', 'Никифорова Весения Николаевна', '94d5ous@gmail.com', 'uzWC67', '2026-02-25 11:36:02.172428');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (2, 'Администратор', 'Сазонов Руслан Германович', 'uth4iz@mail.com', '2L6KZG', '2026-02-25 11:36:02.173880');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (3, 'Администратор', 'Одинцов Серафим Артёмович', '5d4zbu@tutanota.com', 'rwVDh9', '2026-02-25 11:36:02.174550');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (4, 'Менеджер', 'Ситдикова Елена Анатольевна', 'ptec8ym@yahoo.com', 'LdNyos', '2026-02-25 11:36:02.175269');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (5, 'Менеджер', 'Ворсин Петр Евгеньевич', '1qz4kw@mail.com', 'gynQMT', '2026-02-25 11:36:02.175798');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (6, 'Менеджер', 'Старикова Елена Павловна', '4np6se@mail.com', 'AtnDjr', '2026-02-25 11:36:02.176201');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (7, 'Авторизированный клиент', 'Никифорова Анна Семеновна', 'yzls62@outlook.com', 'JlFRCZ', '2026-02-25 11:36:02.176570');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (8, 'Авторизированный клиент', 'Стелина Евгения Петровна', '1diph5e@tutanota.com', '8ntwUp', '2026-02-25 11:36:02.176968');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (9, 'Авторизированный клиент', 'Михайлюк Анна Вячеславовна', 'tjde7c@yahoo.com', 'YOyhfR', '2026-02-25 11:36:02.177142');
INSERT INTO public.users (id, role, full_name, login, password, created_at) VALUES (10, 'Авторизированный клиент', 'Степанов Михаил Артёмович', 'wpmrc3do@tutanota.com', 'RSbvHv', '2026-02-25 11:36:02.177308');




INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (1, 'А112Т4', 'Велосипед взрослый горный Slash Stream 27.5 колеса (2025) 17" Черный (162-172 см)', 'шт.', 19775.00, 'Slash', 'Велосипед взрослый горный', 'Велосипед взрослый горный', 30, 15, 'Горный велосипед Slash Stream 27.5 (2025) – легкий и надежный компаньон для поездок по пересеченной местности. Мощные шатуны интенсивно передают усилия мышц на вал каретки.', '1.jpg', '2026-02-25 11:36:02.181880', '2026-02-25 11:36:02.181880');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (2, 'G843H5', 'Велосипед взрослый горный Slash Stream 27.5 колеса (2025) 19" Синий (172-182 см)', 'шт.', 19791.00, 'Slash', 'Велосипед взрослый горный', 'Велосипед взрослый горный', 30, 9, 'В комплектацию включены дисковые механические тормоза RPT DSC-310. Особый упор разработчики рамы данной модели сделали на увеличение прочности мест наибольшей нагрузки.', '2.jpg', '2026-02-25 11:36:02.182491', '2026-02-25 11:36:02.182491');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (3, 'D325D4', 'Велосипед городской подростковый серый', 'шт.', 9919.00, 'Shimano', 'Велосипед городской подростковый', 'Велосипед городской подростковый', 5, 12, 'Городской подростковый велосипед - идеальный выбор для активного образа жизни!', '', '2026-02-25 11:36:02.182638', '2026-02-25 11:36:02.182638');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (5, 'F325D4', 'Велосипед Skillbike 3052, горный, складной, рама 17 дюймов, колеса 26 дюймов, 21 скорость', 'шт.', 17985.00, 'Skill bike', 'Велосипед взрослый горный', 'Велосипед взрослый горный', 18, 50, 'SKILL BIKE модель 3052 - велосипед складной, предназначен для тех, кто ценит комфорт, стиль и максимальную мобильность. Горный велосипед легко помещается в багажник и идеально подходит для активных поездок в городской суете.', '5.jpg', '2026-02-25 11:36:02.182899', '2026-02-25 11:36:02.182899');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (6, 'G432G6', 'Велосипед Skill Bike 3053, горный, двухподвесный, рама 17 дюймов, колеса 26 дюймов, 21 скорость', 'шт.', 17621.00, 'Skill bike', 'Велосипед взрослый горный', 'Велосипед взрослый горный', 20, 0, 'SKILL BIKE модель 3053 - горный велосипед на литых дисках, имеет амортизаторы как на переднем, так и на заднем колесе.', '6.jpg', '2026-02-25 11:36:02.183028', '2026-02-25 11:36:02.183028');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (7, 'H542F5', 'Велосипед MILANO M300, горный, для взрослых, 26", 7 скоростей', 'шт.', 13509.00, 'NEXT', 'Велосипед взрослый горный', 'Велосипед взрослый горный', 4, 5, 'Горный велосипед MILANO M300 с диаметром колес 26 дюйма подойдет для подростков и взрослых, без усилий позволит преодолевать любые непроходимые каменистые поверхности и зоны бездорожья.', '7.jpg', '2026-02-25 11:36:02.183265', '2026-02-25 11:36:02.183265');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (8, 'C346F5', 'Горный велосипед скоростной, колёса 24", рама - 14", черно-красный', 'шт.', 15212.00, '', '', '', 0, 0, '', '', '2026-02-25 11:36:02.183388', '2026-02-25 11:36:02.183388');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (10, 'J532V5', 'Велосипед двухколесный детский 14 дюймов, со светящимися колесами, черный', 'шт.', 6417.00, 'kari', 'Велосипед детский городской', 'Велосипед детский городской', 8, 6, '', '', '2026-02-25 11:36:02.183655', '2026-02-25 11:36:02.183655');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (4, 'S432T5', 'Велосипед Skill Bike 3051, городской, 21 скорость, сталь, 29" колеса, черно-красный', 'шт.', 16442.00, 'Skill bike', 'Велосипед городской взрослый', 'Велосипед городской взрослый', 15, 15, 'SKILL BIKE модель 3051 - горный велосипед на спицах, обеспечивающий уверенную и комфортную езду как по городским улицам, так и по горной местности.', 'uploads/product_1772008861689.jpg', '2026-02-25 11:36:02.182768', '2026-02-25 11:41:01.698409');
INSERT INTO public.products (id, article, name, unit, price, brand, bike_type, category, discount, stock_quantity, description, photo, created_at, updated_at) VALUES (9, 'F256G6', '26" Велосипед Fizard, 15" алюминий, дисковые тормоза, 21 скорость, серый', 'шт.', 15126.00, 'Fizard', 'Велосипед детский горный', 'Велосипед детский горный', 25, 3, 'Горный велосипед Fizard — надёжный универсальный маунтинбайк для города и бездорожья.', 'uploads/product_1772008880763.jpg', '2026-02-25 11:36:02.183533', '2026-02-25 11:41:20.768490');


INSERT INTO public.pickup_points (id, address, created_at) VALUES (1, '420151, г. Лесной, ул. Вишневая, 32', '2026-02-25 11:36:02.177581');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (2, '125061, г. Лесной, ул. Подгорная, 8', '2026-02-25 11:36:02.177845');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (3, '630370, г. Лесной, ул. Шоссейная, 24', '2026-02-25 11:36:02.177950');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (4, '400562, г. Лесной, ул. Зеленая, 32', '2026-02-25 11:36:02.178061');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (5, '614510, г. Лесной, ул. Маяковского, 47', '2026-02-25 11:36:02.178155');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (6, '410542, г. Лесной, ул. Светлая, 46', '2026-02-25 11:36:02.178252');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (7, '620839, г. Лесной, ул. Цветочная, 8', '2026-02-25 11:36:02.178339');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (8, '443890, г. Лесной, ул. Коммунистическая, 1', '2026-02-25 11:36:02.178451');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (9, '603379, г. Лесной, ул. Спортивная, 46', '2026-02-25 11:36:02.178546');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (10, '603721, г. Лесной, ул. Гоголя, 41', '2026-02-25 11:36:02.178638');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (11, '410172, г. Лесной, ул. Северная, 13', '2026-02-25 11:36:02.178740');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (12, '614611, г. Лесной, ул. Молодежная, 50', '2026-02-25 11:36:02.178916');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (13, '454311, г.Лесной, ул. Новая, 19', '2026-02-25 11:36:02.179030');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (14, '660007, г.Лесной, ул. Октябрьская, 19', '2026-02-25 11:36:02.179122');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (15, '603036, г. Лесной, ул. Садовая, 4', '2026-02-25 11:36:02.179214');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (16, '394060, г.Лесной, ул. Фрунзе, 43', '2026-02-25 11:36:02.179310');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (17, '410661, г. Лесной, ул. Школьная, 50', '2026-02-25 11:36:02.179410');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (18, '625590, г. Лесной, ул. Коммунистическая, 20', '2026-02-25 11:36:02.179504');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (19, '625683, г. Лесной, ул. 8 Марта', '2026-02-25 11:36:02.179593');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (20, '450983, г.Лесной, ул. Комсомольская, 26', '2026-02-25 11:36:02.179687');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (21, '394782, г. Лесной, ул. Чехова, 3', '2026-02-25 11:36:02.179775');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (22, '603002, г. Лесной, ул. Дзержинского, 28', '2026-02-25 11:36:02.179863');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (23, '450558, г. Лесной, ул. Набережная, 30', '2026-02-25 11:36:02.179950');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (24, '344288, г. Лесной, ул. Чехова, 1', '2026-02-25 11:36:02.180040');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (25, '614164, г.Лесной,  ул. Степная, 30', '2026-02-25 11:36:02.180188');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (26, '394242, г. Лесной, ул. Коммунистическая, 43', '2026-02-25 11:36:02.180293');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (27, '660540, г. Лесной, ул. Солнечная, 25', '2026-02-25 11:36:02.180388');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (28, '125837, г. Лесной, ул. Шоссейная, 40', '2026-02-25 11:36:02.180477');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (29, '125703, г. Лесной, ул. Партизанская, 49', '2026-02-25 11:36:02.180576');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (30, '625283, г. Лесной, ул. Победы, 46', '2026-02-25 11:36:02.180668');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (31, '614753, г. Лесной, ул. Полевая, 35', '2026-02-25 11:36:02.180916');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (32, '426030, г. Лесной, ул. Маяковского, 44', '2026-02-25 11:36:02.181018');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (33, '450375, г. Лесной ул. Клубная, 44', '2026-02-25 11:36:02.181110');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (34, '625560, г. Лесной, ул. Некрасова, 12', '2026-02-25 11:36:02.181198');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (35, '630201, г. Лесной, ул. Комсомольская, 17', '2026-02-25 11:36:02.181281');
INSERT INTO public.pickup_points (id, address, created_at) VALUES (36, '190949, г. Лесной, ул. Мичурина, 26', '2026-02-25 11:36:02.181373');



INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (1, 1, '2023-02-27', '2023-04-20', 1, 10, '901', 'Новый', '2026-02-25 11:36:02.184086', '2026-02-25 11:36:02.184086');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (2, 2, '2022-09-28', '2023-04-21', 11, 1, '902', 'Новый', '2026-02-25 11:36:02.186262', '2026-02-25 11:36:02.186262');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (3, 3, '2023-03-21', '2023-04-22', 2, 2, '903', 'Новый', '2026-02-25 11:36:02.187051', '2026-02-25 11:36:02.187051');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (4, 4, '2023-02-20', '2023-04-23', 11, 3, '904', 'Завершен', '2026-02-25 11:36:02.187788', '2026-02-25 11:36:02.187788');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (5, 5, '2023-03-17', '2023-04-24', 2, 10, '905', 'Завершен', '2026-02-25 11:36:02.188762', '2026-02-25 11:36:02.188762');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (6, 6, '2023-03-01', '2023-04-25', 15, 1, '906', 'Завершен', '2026-02-25 11:36:02.189447', '2026-02-25 11:36:02.189447');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (7, 7, '2023-02-28', '2023-04-26', 3, 2, '907', 'Завершен', '2026-02-25 11:36:02.190548', '2026-02-25 11:36:02.190548');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (8, 8, '2023-03-31', '2023-04-27', 19, 3, '908', 'Новый', '2026-02-25 11:36:02.191479', '2026-02-25 11:36:02.191479');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (9, 9, '2023-04-02', '2023-04-28', 5, 10, '909', 'Новый', '2026-02-25 11:36:02.192647', '2026-02-25 11:36:02.192647');
INSERT INTO public.orders (id, order_number, order_date, delivery_date, pickup_point_id, user_id, code, status, created_at, updated_at) VALUES (10, 10, '2023-04-03', '2023-04-29', 19, 10, '910', 'Новый', '2026-02-25 11:36:02.193510', '2026-02-25 11:36:02.193510');


INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (1, 1, 1, 2, '2026-02-25 11:36:02.184086');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (2, 1, 2, 2, '2026-02-25 11:36:02.184086');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (3, 2, 2, 1, '2026-02-25 11:36:02.186262');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (4, 2, 1, 1, '2026-02-25 11:36:02.186262');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (5, 3, 3, 10, '2026-02-25 11:36:02.187051');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (6, 3, 4, 10, '2026-02-25 11:36:02.187051');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (7, 4, 5, 5, '2026-02-25 11:36:02.187788');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (8, 4, 3, 4, '2026-02-25 11:36:02.187788');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (9, 5, 6, 20, '2026-02-25 11:36:02.188762');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (10, 5, 7, 20, '2026-02-25 11:36:02.188762');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (11, 6, 1, 2, '2026-02-25 11:36:02.189447');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (12, 6, 2, 2, '2026-02-25 11:36:02.189447');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (13, 7, 8, 3, '2026-02-25 11:36:02.190548');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (14, 7, 9, 3, '2026-02-25 11:36:02.190548');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (15, 8, 5, 1, '2026-02-25 11:36:02.191479');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (16, 8, 6, 1, '2026-02-25 11:36:02.191479');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (17, 9, 10, 5, '2026-02-25 11:36:02.192647');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (18, 9, 9, 1, '2026-02-25 11:36:02.192647');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (19, 10, 9, 5, '2026-02-25 11:36:02.193510');
INSERT INTO public.order_items (id, order_id, product_id, quantity, created_at) VALUES (20, 10, 10, 5, '2026-02-25 11:36:02.193510');
