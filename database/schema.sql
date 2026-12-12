-- =====================================================
-- EnglishUp · схема базы данных PostgreSQL
-- Применение: psql -U postgres -d englishup -f database/schema.sql
-- Скрипт идемпотентен: повторный запуск не удаляет данные.
-- =====================================================

-- Файл сохранён в UTF-8 (без этого psql в Windows портит казахские буквы)
SET client_encoding = 'UTF8';

-- Карточки преподавателей
CREATE TABLE IF NOT EXISTS teachers (
  id        SERIAL PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  initials  VARCHAR(4)   NOT NULL,
  role      VARCHAR(100) NOT NULL,
  category  VARCHAR(30)  NOT NULL
            CHECK (category IN ('ielts', 'speaking', 'beginner', 'business')),
  details   TEXT         NOT NULL
);

-- Заявки на пробный урок из формы contacts.html
CREATE TABLE IF NOT EXISTS bookings (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20)  NOT NULL,
  email       VARCHAR(120),
  lesson_date DATE         NOT NULL,
  message     TEXT         NOT NULL
              CHECK (char_length(message) BETWEEN 10 AND 300),
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Индекс для сортировки заявок в админ-панели (ORDER BY created_at DESC)
CREATE INDEX IF NOT EXISTS bookings_created_at_idx ON bookings (created_at DESC);
