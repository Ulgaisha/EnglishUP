/* =====================================================
   courses.js — скрипт страницы «Курстар»
   R1 · FAQ accordion
   Баға калькуляторы (Price calculator)
   ===================================================== */

/**
 * FAQ-аккордеон.
 * Нажатие на вопрос открывает его ответ и закрывает остальные.
 * Состояние отражается классом "open" у .faq-item и атрибутом aria-expanded
 * у кнопки .faq-question, поэтому доступно с клавиатуры и читалкой экрана.
 */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');

  if (items.length === 0) {
    return;
  }

  items.forEach(function (item) {
    const button = item.querySelector('.faq-question');

    if (button === null) {
      return;
    }

    button.addEventListener('click', function () {
      const willOpen = !item.classList.contains('open');

      // Сначала закрываем все вопросы, затем открываем нужный (если он был закрыт)
      items.forEach(function (other) {
        other.classList.remove('open');
        const otherButton = other.querySelector('.faq-question');
        if (otherButton !== null) {
          otherButton.setAttribute('aria-expanded', 'false');
        }
      });

      if (willOpen) {
        item.classList.add('open');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ---------- Калькулятор цены ---------- */

const INDIVIDUAL_FACTOR = 1.5;

/**
 * Скидка за срок обучения: 3 месяца — 5%, 6 — 10%, 12 — 15%.
 * @param {number} months
 * @returns {number} доля скидки (0.05 = 5%)
 */
function getDiscountRate(months) {
  if (months >= 12) {
    return 0.15;
  }
  if (months >= 6) {
    return 0.1;
  }
  return months >= 3 ? 0.05 : 0;
}

/** Форматирует сумму в тенге: 25000 → «25 000 ₸». */
function formatTenge(value) {
  return Math.round(value).toLocaleString('ru-RU') + ' ₸';
}

/**
 * Пересчитывает стоимость при любом изменении полей калькулятора.
 */
function initPriceCalculator() {
  const form = document.getElementById('calc-form');
  if (form === null) {
    return;
  }
  const course = document.getElementById('calc-course');
  const months = document.getElementById('calc-months');
  const individual = document.getElementById('calc-individual');

  function update() {
    const count = Number(months.value);
    const monthly = Number(course.value) * (individual.checked ? INDIVIDUAL_FACTOR : 1);
    const rate = getDiscountRate(count);
    const discount = monthly * count * rate;

    document.getElementById('calc-months-value').textContent = count + ' ай';
    document.getElementById('calc-monthly').textContent = formatTenge(monthly);
    document.getElementById('calc-full').textContent = formatTenge(monthly * count);
    document.getElementById('calc-discount').textContent = discount > 0
      ? Math.round(rate * 100) + '% (үнемдейсіз ' + formatTenge(discount) + ')'
      : '3 айдан бастап';
    document.getElementById('calc-total').textContent = formatTenge(monthly * count - discount);
  }

  form.addEventListener('input', update);
  // Enter внутри формы не должен перезагружать страницу
  form.addEventListener('submit', function (event) {
    event.preventDefault();
  });
  update();
}

document.addEventListener('DOMContentLoaded', function () {
  initFaqAccordion();
  initPriceCalculator();
});
