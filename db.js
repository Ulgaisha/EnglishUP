/* =====================================================
   db.js — пул соединений с PostgreSQL
   Параметры берутся из переменных окружения (файл .env, см. .env.example).
   Пароль и другие секреты в коде не хранятся.
   ===================================================== */

require('dotenv').config();
const { Pool, types } = require('pg');

// DATE (OID 1082) отдаём строкой YYYY-MM-DD, иначе драйвер сдвигает дату на часовой пояс
types.setTypeParser(1082, function (value) {
  return value;
});

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'englishup',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 10,
  idleTimeoutMillis: 30000
});

// Ошибка простоя соединения не должна ронять процесс сервера
pool.on('error', function (error) {
  console.error('Ошибка пула PostgreSQL:', error.message);
});

module.exports = pool;
