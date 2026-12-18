/* =====================================================
   contacts.js — страница «Байланыс»
   Клиентская валидация (R4), счётчик символов и отправка заявки
   на сервер: POST /api/bookings.
   Ошибки ставятся рядом с полями; ответ сервера выводится через textContent.
   ===================================================== */

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 300;
const COUNTER_WARN_AT = 270;

/**
 * Возвращает сегодняшнюю дату в формате YYYY-MM-DD (для атрибута min и проверки).
 * @returns {string}
 */
function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day;
}

/**
 * Считает символы в поле сообщения и подсвечивает счётчик у предела.
 */
function updateCharCount() {
  const message = document.getElementById('message');
  const counter = document.getElementById('char-count');
  const length = message.value.length;

  counter.textContent = length + ' / ' + MESSAGE_MAX;
  counter.classList.toggle('warn', length >= COUNTER_WARN_AT);
}

/**
 * Ставит или снимает ошибку у поля.
 * @param {string} fieldId — id поля (например, "name")
 * @param {string} text — текст ошибки, пустая строка снимает ошибку
 */
function setFieldError(fieldId, text) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + '-error');
  error.textContent = text;
  input.closest('.field').classList.toggle('invalid', text !== '');
  input.setAttribute('aria-invalid', String(text !== ''));
}

/**
 * Проверяет все поля формы.
 * @returns {boolean} true, если ошибок нет
 */
function validateForm() {
  const nameInput = document.getElementById('name');
  const phoneInput = document.getElementById('phone');
  const emailInput = document.getElementById('email');
  const dateInput = document.getElementById('date');
  const messageInput = document.getElementById('message');

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const date = dateInput.value;
  const message = messageInput.value.trim();

  const digits = phone.replace(/\D/g, '');
  let isValid = true;
  let firstInvalidInput = null;

  // Аты-жөні: не пустое, только буквы, пробелы, дефис и апостроф
  if (name === '') {
    setFieldError('name', 'Аты-жөніңізді енгізіңіз.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || nameInput;
  } else if (!/^[\p{L}\s'-]+$/u.test(name)) {
    setFieldError('name', 'Аты-жөнде тек әріптер болуы керек.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || nameInput;
  } else {
    setFieldError('name', '');
  }

  // Телефон: 11 цифр, начинается с 7 или 8
  if (phone === '') {
    setFieldError('phone', 'Телефон нөмірін енгізіңіз.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || phoneInput;
  } else if (digits.length !== 11 || (digits[0] !== '7' && digits[0] !== '8')) {
    setFieldError('phone', 'Телефон 11 цифрадан тұруы керек және 7 немесе 8-ден басталуы керек.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || phoneInput;
  } else {
    setFieldError('phone', '');
  }

  // Email необязателен, но если заполнен — должен быть корректным
  if (email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError('email', 'Email пішімі дұрыс емес, мысалы name@mail.kz.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || emailInput;
  } else {
    setFieldError('email', '');
  }

  // Дата урока не может быть раньше сегодняшней
  if (date === '') {
    setFieldError('date', 'Сабақ күнін таңдаңыз.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || dateInput;
  } else if (date < todayISO()) {
    setFieldError('date', 'Күн бүгіннен бұрын бола алмайды.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || dateInput;
  } else {
    setFieldError('date', '');
  }

  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
    setFieldError('message', 'Хабарлама 10–300 таңба болуы керек.');
    isValid = false;
    firstInvalidInput = firstInvalidInput || messageInput;
  } else {
    setFieldError('message', '');
  }

  if (firstInvalidInput !== null) {
    firstInvalidInput.focus();
  }

  return isValid;
}

/**
 * Показывает сообщение об успехе (зелёный блок) или скрывает его.
 * @param {string} text
 */
function showSuccess(text) {
  const box = document.getElementById('form-success');
  box.textContent = text;
  box.hidden = text === '';
}

/**
 * Показывает общую ошибку (например, ответ сервера 400 или сеть недоступна).
 * Сообщение создаётся рядом с кнопкой отправки, текст — через textContent.
 * @param {string} text
 */
function showFormError(text) {
  const form = document.getElementById('contact-form');
  let box = document.getElementById('form-error');

  if (box === null) {
    box = document.createElement('p');
    box.id = 'form-error';
    box.className = 'error';
    box.setAttribute('role', 'alert');
    form.querySelector('button[type="submit"]').before(box);
  }
  box.textContent = text;
  box.hidden = text === '';
}

function clearFormError() {
  const box = document.getElementById('form-error');
  if (box !== null) {
    box.textContent = '';
    box.hidden = true;
  }
}

/**
 * Отправляет заявку на сервер и обрабатывает ответ.
 * 201 — форма очищается и показывается успех; 400 — текст ошибки валидации от сервера.
 * @param {SubmitEvent} event
 */
async function handleSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');

  showSuccess('');
  clearFormError();

  if (!validateForm()) {
    return;
  }

  const payload = {
    name: document.getElementById('name').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    email: document.getElementById('email').value.trim(),
    lesson_date: document.getElementById('date').value,
    message: document.getElementById('message').value.trim()
  };

  submitButton.disabled = true;

  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(function () {
      return null;
    });

    if (response.status === 201) {
      form.reset();
      updateCharCount();
      showSuccess('Өтінішіңіз қабылданды! Біз сізбен жақын арада хабарласамыз.');
      return;
    }

    const serverMessage = data !== null && typeof data.error === 'string'
      ? data.error
      : 'Сервер қатесі. Кейінірек қайталап көріңіз.';
    showFormError(serverMessage);
  } catch (error) {
    // TypeError — сервер не отвечает (нет сети или сервер не запущен)
    showFormError('Серверге қосылу мүмкін болмады. Интернетті немесе серверді тексеріңіз.');
  } finally {
    submitButton.disabled = false;
  }
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const date = document.getElementById('date');
  const message = document.getElementById('message');

  // Нельзя выбрать прошедшую дату в календаре
  date.min = todayISO();

  form.addEventListener('submit', handleSubmit);
  // Ошибка под полем исчезает, как только посетитель начинает его исправлять
  form.addEventListener('input', function (event) {
    const target = event.target;
    if (target && target.id && target.getAttribute('aria-invalid') === 'true') {
      setFieldError(target.id, '');
    }
  });
  message.addEventListener('input', updateCharCount);
  updateCharCount();
}

document.addEventListener('DOMContentLoaded', initContactForm);
