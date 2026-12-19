/* =====================================================
   common.js — общий скрипт для всех страниц
   R1 · Burger menu
   R2 · Светлая и тёмная тема
   ===================================================== */

/**
 * R1 · Бургер-меню.
 * Нажатие на #burger переключает класс "open" у #nav и обновляет aria-expanded.
 * Меню закрывается: по клику на ссылку, по клавише Esc, при клике вне меню
 * и при переходе на широкий экран (≥1024px), где меню всегда видно.
 */
function initBurgerMenu() {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  // Если на странице нет меню — выходим, чтобы не было ошибок в консоли
  if (burger === null || nav === null) {
    return;
  }

  /**
   * Открывает или закрывает меню.
   * @param {boolean} isOpen — true, чтобы открыть; false, чтобы закрыть
   */
  function setMenuState(isOpen) {
    nav.classList.toggle('open', isOpen);
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  }

  burger.addEventListener('click', function () {
    setMenuState(!nav.classList.contains('open'));
  });

  // Клик по ссылке в меню — переход на страницу, меню закрываем
  nav.addEventListener('click', function (event) {
    if (event.target.tagName === 'A') {
      setMenuState(false);
    }
  });

  // Клавиша Esc закрывает меню
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenuState(false);
      burger.focus();
    }
  });

  // Клик вне шапки закрывает открытое меню (только на телефоне и планшете)
  document.addEventListener('click', function (event) {
    const clickedInside = nav.contains(event.target) || burger.contains(event.target);
    if (!clickedInside && nav.classList.contains('open')) {
      setMenuState(false);
    }
  });

  // На широком экране меню всегда видно через CSS — сбрасываем состояние JS
  const wideScreen = window.matchMedia('(min-width: 1024px)');
  wideScreen.addEventListener('change', function (event) {
    if (event.matches) {
      setMenuState(false);
    }
  });
}

/* ---------- R2 · Светлая и тёмная тема ---------- */

const THEME_KEY = 'theme';
const MOON_PATH = 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z';
const SUN_PATH = 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4';

/**
 * Применяет тему: класс "dark" на body, подпись и значок кнопки.
 * @param {string} theme — строка "dark" или "light"
 */
function applyTheme(theme) {
  const isDark = theme === 'dark';
  const button = document.getElementById('theme-toggle');

  document.body.classList.toggle('dark', isDark);

  if (button === null) {
    return;
  }
  button.setAttribute('aria-pressed', String(isDark));
  button.setAttribute('aria-label', isDark ? 'Жарық тақырыпқа ауысу' : 'Қараңғы тақырыпқа ауысу');

  const icon = button.querySelector('path');
  if (icon !== null) {
    icon.setAttribute('d', isDark ? SUN_PATH : MOON_PATH);
  }
}

/**
 * Читает сохранённый выбор. localStorage может быть запрещён настройками браузера.
 * @returns {string|null} "dark", "light" или null, если пользователь ещё не выбирал
 */
function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (error) {
    return null;
  }
}

/** Сохраняет выбор темы; если хранилище недоступно, тема действует только на этой странице. */
function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.warn('Тақырыпты сақтау мүмкін болмады:', error.message);
  }
}

/**
 * Применяет тему и переключает её по кнопке.
 * Пока пользователь не выбрал тему сам, берётся тема операционной системы.
 */
function initThemeToggle() {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(readSavedTheme() || (systemDark ? 'dark' : 'light'));

  const button = document.getElementById('theme-toggle');
  if (button === null) {
    return;
  }
  button.addEventListener('click', function () {
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    saveTheme(next);
    applyTheme(next);
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initBurgerMenu();
  initThemeToggle();
});
