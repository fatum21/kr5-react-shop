/* =====================================================================
   Файл: src/utils/formValidation.js
   Назначение: правила проверки формы заявки.
   ===================================================================== */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(\+7|7|8)\d{10}$/;

export function normalizePhone(value) {
  return String(value || "").replace(/[\s\-()]/g, "");
}

export function validateOrder(values) {
  const errors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Введите имя.";
  } else if (name.length < 2) {
    errors.name = "Имя должно содержать минимум 2 символа.";
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Введите e-mail.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Введите корректный e-mail, например name@example.ru.";
  }

  const phone = values.phone.trim();
  if (!phone) {
    errors.phone = "Введите телефон.";
  } else if (!PHONE_PATTERN.test(normalizePhone(phone))) {
    errors.phone = "Введите телефон в формате +7 900 000-00-00.";
  }

  if (!values.model) {
    errors.model = "Выберите модель.";
  }

  const comment = values.comment.trim();
  if (comment && comment.length < 10) {
    errors.comment = "Комментарий должен содержать минимум 10 символов.";
  }

  if (!values.consent) {
    errors.consent = "Подтвердите согласие на обработку персональных данных.";
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
