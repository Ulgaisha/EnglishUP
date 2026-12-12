/* =====================================================
   admin.js — панель управления
   Блок 1: список заявок        GET    /api/bookings
   Блок 2: добавление препод.   POST   /api/teachers
   Блок 3: список и удаление    GET    /api/teachers, DELETE /api/teachers/:id
   Весь вывод данных — только через textContent и createElement.
   ===================================================== */

const TEACHERS_API = '/api/teachers';
const BOOKINGS_API = '/api/bookings';

const TEACHER_LIMITS = {
  name: 100,
  initials: 4,
  role: 100,
  details: 1000
};

const CATEGORY_LABELS = {
  ielts: 'IELTS',
  speaking: 'Сөйлеу клубы',
  beginner: 'Бастауыш',
  business: 'Business English'
};

/**
 * Единая обёртка над fetch.
 * Возвращает разобранный JSON, а при HTTP-ошибке выбрасывает Error
 * с текстом из поля error ответа сервера (или с запасным текстом).
 * Сетевая ошибка (сервер не запущен) приходит как TypeError и обрабатывается отдельно.
 */
async function requestJson(url, options) {
  const response = await fetch(url, options);

  // 204 No Content — тела нет, возвращаем null
  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch (parseError) {
    data = null;
  }

  if (!response.ok) {
    const serverMessage = data !== null && typeof data.error === 'string' ? data.error : '';
    throw new Error(serverMessage !== '' ? serverMessage : 'Сервер қатесі: ' + response.status);
  }

  return data;
}

/**
 * Превращает ошибку в понятный текст для пользователя.
 * @param {unknown} error
 * @returns {string}
 */
function describeError(error) {
  if (error instanceof TypeError) {
    return 'Сервермен байланыс жоқ. Серверді іске қосыңыз (npm start).';
  }
  return error instanceof Error ? error.message : 'Белгісіз қате';
}

/**
 * Показывает или скрывает текстовое сообщение (элемент с атрибутом hidden).
 * @param {HTMLElement} element
 * @param {string} text — пустая строка скрывает элемент
 */
function showMessage(element, text) {
  element.textContent = text;
  element.hidden = text === '';
}

/**
 * Форматирует дату из БД (ISO-строка) в читаемый вид.
 * @param {string} value
 * @returns {string}
 */
function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleString('kk-KZ', { dateStyle: 'medium', timeStyle: 'short' });
}

/* ---------- Блок 1 · Заявки ---------- */

/**
 * Создаёт строку таблицы заявок.
 * @param {object} booking — запись из таблицы bookings
 * @param {number} index — порядковый номер в списке
 * @returns {HTMLTableRowElement}
 */
function createBookingRow(booking, index) {
  const row = document.createElement('tr');

  const cells = [
    String(index + 1),
    booking.name,
    booking.phone,
    booking.email !== null && booking.email !== '' ? booking.email : '—',
    booking.lesson_date,
    booking.message,
    formatDateTime(booking.created_at)
  ];

  cells.forEach(function (text) {
    const cell = document.createElement('td');
    cell.textContent = text;
    row.appendChild(cell);
  });

  return row;
}

/**
 * Загружает заявки с сервера и выводит их в таблицу.
 */
async function loadBookings() {
  const body = document.getElementById('bookings-body');
  const count = document.getElementById('bookings-count');
  const empty = document.getElementById('bookings-empty');
  const error = document.getElementById('bookings-error');

  showMessage(error, '');
  count.textContent = 'Жүктелуде…';

  try {
    const bookings = await requestJson(BOOKINGS_API);
    body.replaceChildren();

    bookings.forEach(function (booking, index) {
      body.appendChild(createBookingRow(booking, index));
    });

    count.textContent = 'Барлығы өтінім: ' + bookings.length;
    empty.hidden = bookings.length > 0;
  } catch (loadError) {
    body.replaceChildren();
    count.textContent = '';
    empty.hidden = true;
    showMessage(error, 'Өтінімдерді жүктеу мүмкін болмады. ' + describeError(loadError));
  }
}

/* ---------- Блок 3 · Карточки преподавателей ---------- */

/**
 * Создаёт карточку преподавателя с кнопкой «Delete».
 * @param {object} teacher — запись из таблицы teachers
 * @returns {HTMLElement}
 */
function createTeacherCard(teacher) {
  const card = document.createElement('article');
  card.className = 'teacher';
  card.dataset.id = String(teacher.id);

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = teacher.initials;

  const info = document.createElement('div');
  info.className = 'teacher-body';

  const name = document.createElement('h3');
  name.textContent = teacher.name;

  const role = document.createElement('p');
  role.className = 'role';
  role.textContent = teacher.role;

  const category = document.createElement('p');
  category.textContent = CATEGORY_LABELS[teacher.category] || teacher.category;

  info.append(name, role, category);

  const deleteButton = document.createElement('button');
  deleteButton.className = 'btn btn-small btn-danger';
  deleteButton.type = 'button';
  deleteButton.textContent = 'Delete';
  deleteButton.dataset.action = 'delete';
  deleteButton.setAttribute('aria-label', teacher.name + ' мұғалімін жою');

  card.append(avatar, info, deleteButton);
  return card;
}

/**
 * Обновляет счётчик и сообщение «пусто» по текущему числу карточек в DOM.
 */
function refreshTeacherCounter() {
  const list = document.getElementById('admin-teacher-list');
  const count = document.getElementById('teachers-count');
  const empty = document.getElementById('teachers-empty');
  const total = list.querySelectorAll('.teacher').length;

  count.textContent = 'Барлығы мұғалім: ' + total;
  empty.hidden = total > 0;
}

/**
 * Загружает всех преподавателей и выводит карточки.
 */
async function loadTeachers() {
  const list = document.getElementById('admin-teacher-list');
  const count = document.getElementById('teachers-count');
  const error = document.getElementById('teachers-error');

  showMessage(error, '');
  count.textContent = 'Жүктелуде…';

  try {
    const teachers = await requestJson(TEACHERS_API);
    list.replaceChildren();

    teachers.forEach(function (teacher) {
      list.appendChild(createTeacherCard(teacher));
    });

    refreshTeacherCounter();
  } catch (loadError) {
    list.replaceChildren();
    count.textContent = '';
    showMessage(error, 'Мұғалімдерді жүктеу мүмкін болмады. ' + describeError(loadError));
  }
}

/**
 * Удаляет преподавателя: DELETE /api/teachers/:id, затем убирает карточку из DOM.
 * @param {HTMLElement} card
 */
async function deleteTeacher(card) {
  const name = card.querySelector('h3').textContent;
  const error = document.getElementById('teachers-error');

  if (!window.confirm('«' + name + '» мұғалімін жою керек пе? Бұл әрекетті қайтару мүмкін емес.')) {
    return;
  }

  showMessage(error, '');

  try {
    await requestJson(TEACHERS_API + '/' + encodeURIComponent(card.dataset.id), {
      method: 'DELETE'
    });
    card.remove();
    refreshTeacherCounter();
  } catch (deleteError) {
    showMessage(error, 'Жою мүмкін болмады. ' + describeError(deleteError));
  }
}

/* ---------- Блок 2 · Форма добавления преподавателя ---------- */

/**
 * Собирает значения формы в объект для отправки на сервер.
 * @param {HTMLFormElement} form
 * @returns {{name: string, initials: string, role: string, category: string, details: string}}
 */
function readTeacherForm(form) {
  return {
    name: form.elements.name.value.trim(),
    initials: form.elements.initials.value.trim(),
    role: form.elements.role.value.trim(),
    category: form.elements.category.value,
    details: form.elements.details.value.trim()
  };
}

/**
 * Проверяет поля формы на клиенте и выводит ошибки рядом с полями.
 * Сервер всё равно проверит данные повторно (400 Bad Request).
 * @param {{name: string, initials: string, role: string, category: string, details: string}} data
 * @returns {boolean} true, если всё заполнено правильно
 */
function validateTeacherForm(data) {
  const errors = {
    name: '',
    initials: '',
    role: '',
    category: '',
    details: ''
  };

  if (data.name === '') {
    errors.name = 'Аты-жөнін енгізіңіз.';
  } else if (data.name.length > TEACHER_LIMITS.name) {
    errors.name = 'Аты-жөні ' + TEACHER_LIMITS.name + ' таңбадан аспауы керек.';
  }

  if (data.initials === '') {
    errors.initials = 'Бас әріптерді енгізіңіз.';
  } else if (data.initials.length > TEACHER_LIMITS.initials) {
    errors.initials = 'Бас әріптер ' + TEACHER_LIMITS.initials + ' таңбадан аспауы керек.';
  }

  if (data.role === '') {
    errors.role = 'Лауазымын енгізіңіз.';
  } else if (data.role.length > TEACHER_LIMITS.role) {
    errors.role = 'Лауазым ' + TEACHER_LIMITS.role + ' таңбадан аспауы керек.';
  }

  if (!Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, data.category)) {
    errors.category = 'Бағытты таңдаңыз.';
  }

  if (data.details === '') {
    errors.details = 'Толық ақпаратты енгізіңіз.';
  } else if (data.details.length > TEACHER_LIMITS.details) {
    errors.details = 'Ақпарат ' + TEACHER_LIMITS.details + ' таңбадан аспауы керек.';
  }

  let isValid = true;

  Object.keys(errors).forEach(function (field) {
    const errorElement = document.getElementById('teacher-' + field + '-error');
    const input = document.getElementById('teacher-' + field);
    const wrapper = input.closest('.field');

    errorElement.textContent = errors[field];
    wrapper.classList.toggle('invalid', errors[field] !== '');

    if (errors[field] !== '') {
      isValid = false;
    }
  });

  return isValid;
}

/**
 * Обрабатывает отправку формы: POST /api/teachers.
 * При успехе добавляет карточку в список и очищает форму.
 * @param {SubmitEvent} event
 */
async function handleTeacherSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const submitButton = document.getElementById('teacher-submit');
  const success = document.getElementById('teacher-success');
  const formError = document.getElementById('teacher-form-error');
  const data = readTeacherForm(form);

  showMessage(success, '');
  showMessage(formError, '');

  if (!validateTeacherForm(data)) {
    return;
  }

  submitButton.disabled = true;

  try {
    const created = await requestJson(TEACHERS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    // Новая карточка появляется сверху списка
    const list = document.getElementById('admin-teacher-list');
    list.prepend(createTeacherCard(created));
    refreshTeacherCounter();

    form.reset();
    document.getElementById('teacher-details-count').textContent = '0 / ' + TEACHER_LIMITS.details;
    showMessage(success, 'Мұғалім сәтті қосылды.');
  } catch (submitError) {
    showMessage(formError, 'Сақтау мүмкін болмады. ' + describeError(submitError));
  } finally {
    submitButton.disabled = false;
  }
}

/**
 * Обновляет счётчик символов в поле «Толық ақпарат».
 */
function updateDetailsCounter() {
  const details = document.getElementById('teacher-details');
  const counter = document.getElementById('teacher-details-count');
  counter.textContent = details.value.length + ' / ' + TEACHER_LIMITS.details;
}

/* ---------- Инициализация ---------- */

function initAdminPage() {
  document.getElementById('bookings-refresh').addEventListener('click', loadBookings);
  document.getElementById('teachers-refresh').addEventListener('click', loadTeachers);

  // Делегирование: одна подписка на список, а не на каждую кнопку Delete
  document.getElementById('admin-teacher-list').addEventListener('click', function (event) {
    const button = event.target.closest('button[data-action="delete"]');
    if (button !== null) {
      deleteTeacher(button.closest('.teacher'));
    }
  });

  const form = document.getElementById('teacher-form');
  form.addEventListener('submit', handleTeacherSubmit);

  document.getElementById('teacher-details').addEventListener('input', updateDetailsCounter);

  loadBookings();
  loadTeachers();
}

document.addEventListener('DOMContentLoaded', initAdminPage);
