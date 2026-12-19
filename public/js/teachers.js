/* =====================================================
   teachers.js — страница «Мұғалімдер»
   Данные: GET /api/teachers (статический data.js больше не используется).
   Поиск по имени, должности и описанию, фильтр по категории, модальное окно.
   Вывод только через textContent и createElement.
   ===================================================== */

const CATEGORY_LABELS = {
  ielts: 'IELTS',
  speaking: 'Сөйлеу клубы',
  beginner: 'Бастауыш',
  business: 'Business English'
};

const teacherState = {
  all: [],
  category: 'all',
  query: ''
};

/**
 * Создаёт карточку преподавателя.
 * @param {{id:number, name:string, initials:string, role:string, category:string}} teacher
 * @returns {HTMLElement}
 */
function createTeacherCard(teacher) {
  const card = document.createElement('article');
  card.className = 'teacher';

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = teacher.initials;

  const body = document.createElement('div');
  body.className = 'teacher-body';

  const name = document.createElement('h3');
  name.textContent = teacher.name;

  const role = document.createElement('p');
  role.className = 'role';
  role.textContent = teacher.role;

  const category = document.createElement('p');
  category.textContent = CATEGORY_LABELS[teacher.category] || teacher.category;

  body.append(name, role, category);

  const button = document.createElement('button');
  button.className = 'btn btn-small';
  button.type = 'button';
  button.textContent = 'Толығырақ';
  button.dataset.id = String(teacher.id);
  button.setAttribute('aria-label', teacher.name + ' туралы толығырақ');

  card.append(avatar, body, button);
  return card;
}

/**
 * Выводит список карточек и обновляет счётчик и сообщение «ничего не найдено».
 * @param {Array<object>} teachers
 */
function renderCards(teachers) {
  const list = document.getElementById('teacher-list');
  const count = document.getElementById('result-count');
  const empty = document.getElementById('no-results');

  list.replaceChildren();
  teachers.forEach(function (teacher) {
    list.appendChild(createTeacherCard(teacher));
  });

  count.textContent = 'Табылды: ' + teachers.length;
  empty.hidden = teachers.length > 0;
}

/**
 * Применяет текущие поиск и категорию к загруженным преподавателям.
 */
function applyFilters() {
  // Каждое слово запроса должно найтись: «айгерим ielts» найдёт Айгерим из IELTS
  const words = teacherState.query.toLowerCase().split(/\s+/).filter(Boolean);

  const filtered = teacherState.all.filter(function (teacher) {
    const matchesCategory = teacherState.category === 'all' || teacher.category === teacherState.category;
    const direction = CATEGORY_LABELS[teacher.category] || '';
    const haystack = [teacher.name, teacher.role, direction, teacher.details].join(' ').toLowerCase();
    const matchesQuery = words.every(function (word) {
      return haystack.includes(word);
    });
    return matchesCategory && matchesQuery;
  });

  renderCards(filtered);
}

/**
 * Показывает сообщение в контейнере списка (загрузка или ошибка).
 * @param {string} text
 */
function showListMessage(text, withRetry) {
  const list = document.getElementById('teacher-list');
  const count = document.getElementById('result-count');
  const message = document.createElement('p');
  message.className = 'no-results';
  message.textContent = text;
  list.replaceChildren(message);

  if (withRetry === true) {
    const retry = document.createElement('button');
    retry.className = 'btn btn-small';
    retry.type = 'button';
    retry.textContent = 'Қайталау';
    retry.addEventListener('click', loadTeachers);
    list.appendChild(retry);
  }
  count.textContent = '';
}

/**
 * Загружает преподавателей с сервера.
 * Во время запроса показывается «Жүктелуде…», при ошибке — понятное сообщение.
 */
async function loadTeachers() {
  showListMessage('Жүктелуде...');

  try {
    const response = await fetch('/api/teachers');
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    teacherState.all = await response.json();
    applyFilters();
  } catch (error) {
    // TypeError — сети нет или сервер не запущен; HTTP-ошибка — сервер ответил с кодом 500 и т. п.
    const reason = error instanceof TypeError
      ? 'Сервермен байланыс жоқ.'
      : 'Сервер қатесі.';
    showListMessage('Каталогты жүктеу мүмкін болмады. ' + reason + ' Кейінірек қайталап көріңіз.', true);
  }
}

/* ---------- Модальное окно ---------- */

let lastModalTrigger = null;

/**
 * Открывает модальное окно с подробной информацией о преподавателе.
 * @param {object} teacher
 */
function openTeacherModal(teacher) {
  // Запоминаем кнопку, чтобы вернуть на неё фокус после закрытия
  lastModalTrigger = document.activeElement;
  const modal = document.getElementById('teacher-modal');
  document.getElementById('modal-avatar').textContent = teacher.initials;
  document.getElementById('modal-title').textContent = teacher.name;
  document.getElementById('modal-role').textContent = teacher.role;
  document.getElementById('modal-category').textContent = CATEGORY_LABELS[teacher.category] || teacher.category;
  document.getElementById('modal-details').textContent = teacher.details;

  modal.classList.add('open');
  document.body.classList.add('no-scroll');
  document.getElementById('modal-close').focus();
}

/**
 * Закрывает модальное окно.
 */
function closeTeacherModal() {
  const modal = document.getElementById('teacher-modal');
  if (!modal.classList.contains('open')) {
    return;
  }
  modal.classList.remove('open');
  document.body.classList.remove('no-scroll');
  if (lastModalTrigger !== null) {
    lastModalTrigger.focus();
    lastModalTrigger = null;
  }
}

function initTeacherModal() {
  const modal = document.getElementById('teacher-modal');

  document.getElementById('modal-close').addEventListener('click', closeTeacherModal);

  // Клик по затемнённому фону (вне окна) закрывает модалку
  modal.addEventListener('click', function (event) {
    if (event.target === modal) {
      closeTeacherModal();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeTeacherModal();
    }
  });
}

/* ---------- Инициализация ---------- */

function initTeacherCards() {
  // Делегирование: одна подписка на весь список вместо кнопки на каждой карточке
  document.getElementById('teacher-list').addEventListener('click', function (event) {
    const button = event.target.closest('button[data-id]');
    if (button === null) {
      return;
    }
    const teacher = teacherState.all.find(function (item) {
      return String(item.id) === button.dataset.id;
    });
    if (teacher !== undefined) {
      openTeacherModal(teacher);
    }
  });

  document.getElementById('teacher-search').addEventListener('input', function (event) {
    teacherState.query = event.target.value.trim();
    applyFilters();
  });

  document.getElementById('teacher-filters').addEventListener('click', function (event) {
    const button = event.target.closest('button[data-category]');
    if (button === null) {
      return;
    }
    teacherState.category = button.dataset.category;

    document.querySelectorAll('#teacher-filters .filter-btn').forEach(function (item) {
      const isActive = item === button;
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });

    applyFilters();
  });

  initTeacherModal();
  loadTeachers();
}

document.addEventListener('DOMContentLoaded', initTeacherCards);
