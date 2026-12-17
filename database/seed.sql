-- =====================================================
-- EnglishUp · начальные данные: 10 преподавателей
-- Inserts missing teachers without duplicating existing records.
-- Применение: psql -U postgres -d englishup -f database/seed.sql
-- =====================================================

-- Файл сохранён в UTF-8 (без этого psql в Windows портит казахские буквы)

BEGIN;

SET client_encoding = 'UTF8';

LOCK TABLE teachers IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO teachers (name, initials, role, category, details)
SELECT v.name, v.initials, v.role, v.category, v.details
FROM (VALUES
  ('Айгерим Сәрсенова', 'АС', 'Senior IELTS Instructor', 'ielts',
   'IELTS 8.5, 7 жыл тәжірибе. Жазбаша тапсырма мен Speaking бөлімін дайындайды.'),
  ('Данияр Оспанов', 'ДО', 'IELTS Instructor', 'ielts',
   'Academic және General модулі. Әр оқушыға жеке жоспар құрады, 150-ден астам оқушы.'),
  ('Мадина Жұмабекова', 'МЖ', 'IELTS Writing Coach', 'ielts',
   'Task 1 және Task 2 эсселерін тексеру бойынша маман. Мұғалім әр эссеге нақты кері байланыс береді.'),
  ('Ерлан Қасымов', 'ЕҚ', 'Speaking Club Host', 'speaking',
   'Сөйлеу клубын жүргізеді. Ұяттылықты жеңуге және еркін диалогқа көмектеседі.'),
  ('Сабина Нұрланқызы', 'СН', 'Conversation Coach', 'speaking',
   'Күнделікті тақырыптар бойынша диалог жаттығулары. Кәсіби және әлеуметтік сөйлеу.'),
  ('Асель Төлегенова', 'АТ', 'Beginner Teacher', 'beginner',
   'Алфавиттен бастап A1–A2 деңгейіне дейін. Балалар мен ересектер тобы бар.'),
  ('Нұрлан Бекмұратов', 'НБ', 'Grammar Teacher', 'beginner',
   'Негізгі грамматиканы қарапайым мысалдармен түсіндіреді. Әр сабақта жаңа сөздер жинағы.'),
  ('Гүлнар Ахметова', 'ГА', 'Kids English Teacher', 'beginner',
   'Бастауыш сынып оқушылары үшін ойын арқылы оқыту. Ата-аналарға апта сайынғы есеп береді.'),
  ('Тимур Сейітқалиев', 'ТС', 'Business English Trainer', 'business',
   'Кеңсе жұмысы, телефон сөйлесулері және презентациялар. Бұрын халықаралық компанияда жұмыс істеген.'),
  ('Аружан Қуанышқызы', 'АҚ', 'Corporate English Coach', 'business',
   'Корпоративтік топтармен жұмыс. Келіссөздер мен хат жазу бойынша практикалық сабақтар.')
) AS v (name, initials, role, category, details)
WHERE NOT EXISTS (
    SELECT 1
    FROM teachers AS t
    WHERE t.name = v.name
      AND t.category = v.category
);

COMMIT;
