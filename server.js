/* =====================================================
   server.js — точка входа: Express, раздача public/, REST API
   Маршруты:
     GET    /api/teachers        список преподавателей
     POST   /api/teachers        добавление (админ-панель)
     DELETE /api/teachers/:id    удаление (админ-панель)
     POST   /api/bookings        заявка из формы contacts.html
     GET    /api/bookings        список заявок (админ-панель)
   Все SQL-запросы параметризованы ($1, $2 ...).
   ===================================================== */

const path = require('path');
const express = require('express');
const pool = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const TEACHER_CATEGORIES = ['ielts', 'speaking', 'beginner', 'business'];

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

/* ---------- Валидация ---------- */

/**
 * Проверяет данные преподавателя.
 * @param {object} body
 * @returns {string|null} текст ошибки или null, если всё верно
 */
function validateTeacher(body) {
  if (typeof body !== 'object' || body === null) {
    return 'Тело запроса должно быть JSON-объектом';
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const initials = typeof body.initials === 'string' ? body.initials.trim() : '';
  const role = typeof body.role === 'string' ? body.role.trim() : '';
  const details = typeof body.details === 'string' ? body.details.trim() : '';

  if (name === '' || name.length > 100) {
    return 'Аты-жөні бос болмауы және 100 таңбадан аспауы керек';
  }
  if (initials === '' || initials.length > 4) {
    return 'Бас әріптер бос болмауы және 4 таңбадан аспауы керек';
  }
  if (role === '' || role.length > 100) {
    return 'Лауазым бос болмауы және 100 таңбадан аспауы керек';
  }
  if (!TEACHER_CATEGORIES.includes(body.category)) {
    return 'Бағыт ielts, speaking, beginner немесе business болуы керек';
  }
  if (details === '' || details.length > 1000) {
    return 'Толық ақпарат бос болмауы және 1000 таңбадан аспауы керек';
  }
  return null;
}

/**
 * Проверяет заявку на пробный урок.
 * @param {object} body
 * @returns {string|null}
 */
function validateBooking(body) {
  if (typeof body !== 'object' || body === null) {
    return 'Тело запроса должно быть JSON-объектом';
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const lessonDate = typeof body.lesson_date === 'string' ? body.lesson_date.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name === '' || name.length > 100 || !/^[\p{L}\s'-]+$/u.test(name)) {
    return 'Аты-жөні бос болмауы, 100 таңбадан аспауы және тек әріптерден тұруы керек';
  }

  const digits = phone.replace(/\D/g, '');
  // То же правило, что в форме; 20 — размер колонки phone в базе
  if (phone.length > 20 || !/^\+?[\d\s()-]+$/.test(phone) || !/^[78]\d{10}$/.test(digits)) {
    return 'Телефон 11 цифрдан тұруы, 7 немесе 8-ден басталуы және 20 таңбадан аспауы керек';
  }

  if (email !== '' && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return 'Email пішімі дұрыс емес';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(lessonDate)) {
    return 'Сабақ күні YYYY-MM-DD пішімінде болуы керек';
  }
  // new Date «переносит» несуществующие дни (31 февраля → март), поэтому сверяем месяц и день
  const [year, month, day] = lessonDate.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
    return 'Мұндай күн жоқ, сабақ күнін тексеріңіз';
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsed < today) {
    return 'Сабақ күні бүгіннен бұрын болмауы керек';
  }

  if (message.length < 10 || message.length > 300) {
    return 'Хабарлама 10–300 таңбадан тұруы керек';
  }
  return null;
}
/* ---------- Преподаватели ---------- */

// Самое большое значение типа SERIAL (INTEGER) в PostgreSQL
const MAX_ID = 2147483647;

/**
 * Разбирает id из адреса. Принимаются только обычные цифры:
 * "0x2", "1e3" и слишком большие числа id не считаются.
 * @param {string} value
 * @returns {number|null}
 */
function parseId(value) {
  if (!/^\d+$/.test(value)) {
    return null;
  }
  const id = Number(value);
  return id >= 1 && id <= MAX_ID ? id : null;
}

app.get('/api/teachers', async function (req, res) {
  try {
    const result = await pool.query(
      'SELECT id, name, initials, role, category, details FROM teachers ORDER BY id'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    handleServerError(res, error);
  }
});

app.post('/api/teachers', async function (req, res) {
  const validationError = validateTeacher(req.body);
  if (validationError !== null) {
    return res.status(400).json({ error: validationError });
  }
  try {
    const result = await pool.query(
      `INSERT INTO teachers (name, initials, role, category, details)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, initials, role, category, details`,
      [
        req.body.name.trim(),
        req.body.initials.trim(),
        req.body.role.trim(),
        req.body.category,
        req.body.details.trim()
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    handleServerError(res, error);
  }
});

app.delete('/api/teachers/:id', async function (req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: 'Teacher not found' });
  }
  try {
    const result = await pool.query('DELETE FROM teachers WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Teacher not found' });
    }
    res.status(204).end();
  } catch (error) {
    handleServerError(res, error);
  }
});

/* ---------- Заявки ---------- */

app.post('/api/bookings', async function (req, res) {
  const validationError = validateBooking(req.body);
  if (validationError !== null) {
    return res.status(400).json({ error: validationError });
  }
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  try {
    const result = await pool.query(
      `INSERT INTO bookings (name, phone, email, lesson_date, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, phone, email, lesson_date, message, created_at`,
      [
        req.body.name.trim(),
        req.body.phone.trim(),
        email === '' ? null : email,
        req.body.lesson_date.trim(),
        req.body.message.trim()
      ]
    );
    res.status(201).json({ id: result.rows[0].id, status: 'success', booking: result.rows[0] });
  } catch (error) {
    handleServerError(res, error);
  }
});

app.get('/api/bookings', async function (req, res) {
  try {
    const result = await pool.query(
      `SELECT id, name, phone, email, lesson_date, message, created_at
       FROM bookings ORDER BY created_at DESC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    handleServerError(res, error);
  }
});

/* ---------- Ошибки ---------- */

/**
 * Логирует ошибку БД в консоль и отвечает 500 без внутренних деталей.
 * @param {express.Response} res
 * @param {Error} error
 */
function handleServerError(res, error) {
  console.error('Ошибка базы данных:', error);
  res.status(500).json({ error: 'Internal server error' });
}

// Неверный JSON в теле запроса — это ошибка клиента, а не сервера
app.use(function (error, req, res, next) {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(400).json({ error: 'Тело запроса слишком большое' });
  }
  console.error('Непредвиденная ошибка:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Неизвестный API-маршрут
app.use('/api', function (req, res) {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, function () {
  console.log('EnglishUp: http://localhost:' + PORT);
});
