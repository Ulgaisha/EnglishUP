# EnglishUp — сайт курсов английского языка

Клиент-серверное веб-приложение курсов английского языка: каталог курсов с калькулятором цены, карточки преподавателей с поиском и фильтрацией, форма записи на пробный урок и админ-панель для управления заявками и преподавателями.

Проект выполнен в рамках финального задания **Fundamentals of Web Technologies (CSS 2001)** как развитие Midterm 1 (HTML + CSS) и Midterm 2 (JavaScript).

- **GitHub:** https://github.com/Ulgaisha/EnglishUP
- **Презентация:** [docs/presentation.pdf](docs/presentation.pdf)

## 2. Команда

| # | Участник | Роль | Зона ответственности | GitHub |
|---|----------|------|---------------------|--------|
| 1 | Ulgaisha | Тимлид | Инфраструктура, админ-панель, документация, R1 (бургер, FAQ) | [@Ulgaisha](https://github.com/Ulgaisha) |
| 2 | Aisamal | Слой данных | PostgreSQL: схема, seed, пул соединений; R2 (тема), калькулятор | [@aisokkka](https://github.com/aisokkka) |
| 3 | Moldir | REST API преподавателей | Маршруты `/api/teachers`, карточки, модалка; R3 | [@moldirtolegenova-cb](https://github.com/moldirtolegenova-cb) |
| 4 | Sabina | REST API заявок | Маршруты `/api/bookings`, валидация формы; R4 | [@kuzesabina-oss](https://github.com/kuzesabina-oss) |

## 3. Таблица исправлений (Fixes)

| Что было не так | Что изменили | Файлы |
|-----------------|--------------|-------|
| Fill [замечание преподавателя по Midterm 1 / 2] | Fill [что изменили] | Fill [файлы] |
| Скрипты, на которые ссылаются страницы, отсутствовали | Добавлены бургер-меню, тема, аккордеон, калькулятор, каталог и форма | `public/js/` |
| Картинки по указанным путям отсутствовали | Добавлены иллюстрации | `public/images.jpg/`, `public/index.html`, `public/contacts.html` |
| Ссылки на соцсети вели на `#` | Ссылки ведут на Instagram, Telegram и YouTube | `public/*.html` |
| Ошибка `404 favicon.ico` в консоли | Добавлен значок вкладки | `public/favicon.svg` |
| Тема не переключалась и не сохранялась | Тема хранится в `localStorage` и действует на всех страницах | `public/js/common.js` |
| Калькулятор показывал пустые поля | Расчёт цены со скидками обновляется сразу | `public/js/courses.js` |
| Горизонтальная прокрутка в админ-панели на 1280px | Карточки переносятся по сетке `auto-fill` | `public/style.css` |
| У шапки и футера пропадали вертикальные отступы на планшете и компьютере | `.container` меняет только боковые отступы | `public/style.css` |
| Карточки брались из `data.js` | Загрузка через `fetch('/api/teachers')` с состояниями загрузки и ошибки | `public/js/teachers.js` |
| Форма ничего не сохраняла | `POST /api/bookings` с повторной проверкой на сервере | `public/js/contacts.js`, `server.js` |

## 4. Запуск на новом компьютере

1. Установите **Node.js 18+** и **PostgreSQL 13+**. При установке PostgreSQL запомните пароль пользователя `postgres`.
   Если команды `psql` и `createdb` не находятся, добавьте в `PATH` папку `C:\Program Files\PostgreSQL\<версия>\bin`.
2. Скачайте проект:

```powershell
git clone https://github.com/Ulgaisha/EnglishUP.git
cd EnglishUP
```

3. Установите зависимости:

```powershell
npm install
```

4. Создайте файл настроек и впишите в `DB_PASSWORD` свой пароль:

```powershell
Copy-Item .env.example .env
```

5. Создайте базу, таблицы и карточки преподавателей:

```powershell
createdb -U postgres englishup
psql -U postgres -d englishup -f database/schema.sql
psql -U postgres -d englishup -f database/seed.sql
```

6. Запустите сервер:

```powershell
npm start
```

Сайт откроется на http://localhost:3000, админ-панель — на http://localhost:3000/admin.html (в меню ссылки на неё нет). Без запущенной PostgreSQL страницы откроются, но API вернёт `500`. Файл `.env` в репозиторий не попадает.

## 5. Контракт API

Все маршруты работают с JSON. Базовый адрес: `http://localhost:3000`.

### Преподаватели

| Метод и маршрут | Назначение | Тело запроса | Успех | Ошибки |
|-----------------|------------|--------------|-------|--------|
| `GET /api/teachers` | Список всех преподавателей | — | `200 OK` — массив объектов | — |
| `POST /api/teachers` | Добавление преподавателя (админ-панель) | `name`, `initials`, `role`, `category`, `details` | `201 Created` — созданный объект | `400 Bad Request` — `{"error": "…"}` |
| `DELETE /api/teachers/:id` | Удаление преподавателя по `id` | — | `204 No Content` | `404 Not Found` — `{"error": "Teacher not found"}` |

Пример ответа `GET /api/teachers`:

```json
[
  {
    "id": 1,
    "name": "Айгерим Сәрсенова",
    "initials": "АС",
    "role": "Senior IELTS Instructor",
    "category": "ielts",
    "details": "Описание опыта и достижений…"
  }
]
```
Пример запроса POST /api/teachers:

```json
{
  "name": "Айгерим Сәрсенова",
  "initials": "АС",
  "role": "Senior IELTS Instructor",
  "category": "ielts",
  "details": "IELTS 8.5, 7 жыл тәжірибе."
}
```

Ответ 201 Created: тот же объект с полем `id`. Ответ 400 Bad Request при неверных данных, например при пустом имени или недопустимой категории:

```json
{ "error": "Аты-жөні бос болмауы және 100 таңбадан аспауы керек" }
```

Проверки на сервере: `name` и `role` не длиннее 100 символов, `initials` не длиннее 4, `category` одна из `ielts`, `speaking`, `beginner`, `business`, `details` не длиннее 1000 символов.

Пример DELETE /api/teachers/5: ответ 204 No Content (тело пустое). Если преподавателя с таким id нет, ответ 404 Not Found: `{ "error": "Teacher not found" }`.

### Заявки

| Метод и маршрут | Назначение | Тело запроса | Успех | Ошибки |
|-----------------|------------|--------------|-------|--------|
| `POST /api/bookings` | Приём заявки из формы `contacts.html` | `name`, `phone`, `email` (необязательно), `lesson_date`, `message` | `201 Created` — `{"id", "status": "success", "booking": {…}}` | `400 Bad Request` — `{"error": "…"}` |
| `GET /api/bookings` | Список заявок для админ-панели | — | `200 OK` — массив, сортировка `ORDER BY created_at DESC` | — |

### Коды ошибок (общие)

| Код | Когда | Тело ответа |
|-----|-------|-------------|
| `400` | Нарушена валидация: пустые обязательные поля, неверный формат email, длина сообщения вне 10–300 символов, недопустимая категория | `{"error": "Текст ошибки валидации"}` |
| `404` | Удаляемый преподаватель не найден | `{"error": "Teacher not found"}` |
| `500` | Ошибка выполнения запроса к БД; детали пишутся в `console.error` | `{"error": "Internal server error"}` |

## 6. База данных

Схема описана в [database/schema.sql](database/schema.sql). Две нормализованные таблицы.

**`teachers`** — карточки преподавателей

| Поле | Тип | Ограничения |
|------|-----|-------------|
| `id` | `SERIAL` | `PRIMARY KEY` |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `initials` | `VARCHAR(4)` | `NOT NULL` — для аватара |
| `role` | `VARCHAR(100)` | `NOT NULL` |
| `category` | `VARCHAR(30)` | `NOT NULL`, `CHECK (category IN ('ielts', 'speaking', 'beginner', 'business'))` |
| `details` | `TEXT` | `NOT NULL` |

**`bookings`** — заявки с формы записи

| Поле | Тип | Ограничения |
|------|-----|-------------|
| `id` | `SERIAL` | `PRIMARY KEY` |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `phone` | `VARCHAR(20)` | `NOT NULL` |
| `email` | `VARCHAR(120)` | необязательно, `NULL` допустим |
| `lesson_date` | `DATE` | `NOT NULL` |
| `message` | `TEXT` | `NOT NULL`, `CHECK (char_length(message) BETWEEN 10 AND 300)` |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` |

Защита от SQL-инъекций: все запросы через параметры драйвера `pg` (`pool.query('… WHERE id = $1', [id])`), строковая конкатенация в SQL не используется.

### Дополнительные проверки в базе

Кроме `NOT NULL` и проверок категории и длины сообщения, `schema.sql` добавляет ограничения:

- `teachers_valid_fields`: имя, инициалы и должность не пустые (пробелы не считаются), описание от 1 до 1000 символов;
- `bookings_valid_fields`: имя и телефон не пустые, сообщение от 10 до 300 символов без крайних пробелов.

Скрипты выполняются в транзакции: при ошибке база не остаётся наполовину изменённой.

## 7. Технологический стек

| Слой | Технология | Назначение |
|------|------------|------------|
| Сервер | Node.js ≥ 18, Express 5 | Раздача статики из `public/`, JSON REST API |
| База данных | PostgreSQL, пакет `pg` (`pg.Pool`) | Таблицы `teachers` и `bookings` |
| Конфигурация | `dotenv` | Параметры БД и порт из `.env` |
| Клиент | HTML5, CSS3, JavaScript (ES2015+) | Без фреймворков и готовых UI-библиотек |

**Ограничения, которые соблюдены:**
- фреймворки и облачные BaaS не используются (ни React, ни Firebase, ни Supabase);
- только разрешённые зависимости: `express`, `pg`, `dotenv`;
- `const` / `let` вместо `var`, везде строгое сравнение `===` / `!==`;
- обработчики событий назначаются через `addEventListener`, атрибутов `onclick` в HTML нет;
- пользовательские данные выводятся только через `textContent`, `createElement`, `append`; `innerHTML` для данных не используется;
- SQL-запросы с данными пользователя всегда параметризованы (`$1`, `$2`, …).

## 8. Структура проекта

```
EnglishUp/
├── public/                  статическая часть сайта (раздаётся через express.static)
│   ├── index.html           главная страница
│   ├── courses.html         курсы, калькулятор цены, FAQ
│   ├── teachers.html        карточки преподавателей, поиск, фильтр, модалка
│   ├── contacts.html        форма записи на пробный урок
│   ├── admin.html           админ-панель: заявки, добавление и удаление преподавателей
│   ├── favicon.svg          значок вкладки
│   ├── style.css            единая таблица стилей (3 брейкпоинта: 375 / 768 / 1024px)
│   ├── js/
│   │   ├── common.js        бургер-меню и переключение темы (все страницы)
│   │   ├── courses.js       FAQ-аккордеон и калькулятор цены
│   │   ├── teachers.js      загрузка через API, рендеринг, фильтрация, модалка
│   │   ├── contacts.js      валидация формы и отправка на POST /api/bookings
│   │   └── admin.js         панель управления (заявки, преподаватели)
│   └── images.jpg/          иллюстрации (about.svg, method.svg, map.svg)
├── database/
│   ├── schema.sql           DDL: таблицы teachers и bookings с ограничениями
│   └── seed.sql             DML: 10 карточек преподавателей на казахском языке
├── docs/
│   └── presentation.pdf     презентация проекта для защиты
├── db.js                    пул соединений pg.Pool, параметры из .env
├── server.js                точка входа: Express, статика, 5 маршрутов API
├── package.json             зависимости и скрипт "start": "node server.js"
├── package-lock.json        зафиксированные версии зависимостей
├── .env.example             шаблон переменных окружения (без секретов)
├── .gitignore               исключает node_modules/, .env и служебные файлы
└── README.md                этот документ
```

## 9. Админ-панель

Страница `public/admin.html`, логика в `public/js/admin.js`.

- **Заявки** — таблица из `GET /api/bookings`: имя, телефон, email, дата урока, сообщение, время создания.
- **Добавление преподавателя** — форма с клиентской валидацией; при ответе `201` карточка появляется в списке без перезагрузки, при `400` текст ошибки выводится в форму.
- **Удаление** — кнопка «Delete» на каждой карточке: подтверждение через `confirm`, затем `DELETE /api/teachers/:id` и удаление карточки из DOM.
- Аутентификация не требуется по заданию. Страница помечена `noindex` и не добавлена в навигацию сайта.

## 10. Лицензия

Учебный проект. Все права на тексты и изображения принадлежат команде EnglishUp.
