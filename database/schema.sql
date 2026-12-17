
-- EnglishUp PostgreSQL Database Schema

BEGIN;

SET client_encoding = 'UTF8';

-- Table 1: Teachers
CREATE TABLE IF NOT EXISTS teachers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    initials VARCHAR(4) NOT NULL,
    role VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL
        CHECK (category IN (
            'ielts', 'speaking', 'beginner', 'business'
        )),
    details TEXT NOT NULL
);

-- Table 2: Bookings
CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120),
    lesson_date DATE NOT NULL,
    message TEXT NOT NULL
        CHECK (char_length(message) BETWEEN 10 AND 300),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Additional teacher data validation
ALTER TABLE teachers
DROP CONSTRAINT IF EXISTS teachers_valid_fields;

ALTER TABLE teachers
ADD CONSTRAINT teachers_valid_fields CHECK (
    char_length(btrim(name)) > 0
    AND char_length(btrim(initials)) > 0
    AND char_length(btrim(role)) > 0
    AND char_length(btrim(details)) BETWEEN 1 AND 1000
);

-- Additional booking data validation
ALTER TABLE bookings
DROP CONSTRAINT IF EXISTS bookings_valid_fields;

ALTER TABLE bookings
ADD CONSTRAINT bookings_valid_fields CHECK (
    char_length(btrim(name)) > 0
    AND char_length(btrim(phone)) > 0
    AND char_length(btrim(message)) BETWEEN 10 AND 300
);

-- Index for faster booking date sorting
CREATE INDEX IF NOT EXISTS bookings_created_at_idx
ON bookings (created_at DESC);

COMMIT;
