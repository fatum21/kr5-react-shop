import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useProducts } from "../context/ProductsContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import FormField from "../components/FormField.jsx";
import {
  formatPrice,
  plural,
} from "../utils/productUtils.js";
import { hasErrors, validateOrder } from "../utils/formValidation.js";

const DRAFT_KEY = "lumen-order-draft-v1";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  model: "",
  comment: "",
  consent: false,
};

function asText(value) {
  return typeof value === "string" ? value : "";
}

function readDraft() {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return EMPTY_FORM;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return EMPTY_FORM;
    }

    return {
      name: asText(parsed.name),
      email: asText(parsed.email),
      phone: asText(parsed.phone),
      model: asText(parsed.model),
      comment: asText(parsed.comment),
      consent: Boolean(parsed.consent),
    };
  } catch {
    return EMPTY_FORM;
  }
}

export default function OrderPage() {
  const { products, loading } = useProducts();
  const {
    items,
    count,
    promo,
    clear,
    getTotals,
  } = useCart();
  const [searchParams] = useSearchParams();
  const modelParam = searchParams.get("model") || "";

  // Черновик формы восстанавливается из localStorage при первом рендере.
  const [values, setValues] = useState(readDraft);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(null);

  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    document.title = "Оформление заявки — Lumen";
  }, []);

  // Любое изменение формы сразу сохраняется в localStorage.
  useEffect(() => {
    const hasContent =
      values.name ||
      values.email ||
      values.phone ||
      values.model ||
      values.comment ||
      values.consent;

    try {
      if (hasContent) {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
      } else {
        window.localStorage.removeItem(DRAFT_KEY);
      }
    } catch {
      /* localStorage может быть недоступен — форма работает и без него. */
    }
  }, [values]);

  // Переход со страницы товара: /order?model=<slug> подставляет модель.
  useEffect(() => {
    if (!modelParam) {
      return;
    }

    const exists = products.some((product) => product.slug === modelParam);
    if (!exists) {
      return;
    }

    setValues((previous) =>
      previous.model ? previous : { ...previous, model: modelParam }
    );
  }, [modelParam, products]);

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find(
            (candidate) => candidate.id === item.id
          );
          return product ? { ...item, product } : null;
        })
        .filter(Boolean),
    [items, products]
  );

  const totals = getTotals(products);

  const modelOptions = useMemo(
    () =>
      products.map((product) => ({
        value: product.slug,
        label: `${product.title} — ${formatPrice(product.price)}`,
      })),
    [products]
  );

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setValues((previous) => ({ ...previous, [name]: nextValue }));

    if (errors[name]) {
      setErrors((previous) => {
        const copy = { ...previous };
        delete copy[name];
        return copy;
      });
    }

    if (formError) {
      setFormError("");
    }
  }

  function handleBlur(event) {
    const { name } = event.target;
    const nextErrors = validateOrder(values);

    setErrors((previous) => {
      const copy = { ...previous };
      if (nextErrors[name]) {
        copy[name] = nextErrors[name];
      } else {
        delete copy[name];
      }
      return copy;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (sending) {
      return;
    }

    const nextErrors = validateOrder(values);
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      setFormError(
        "Заявка не отправлена: проверьте выделенные поля и попробуйте снова."
      );

      const firstField = Object.keys(nextErrors)[0];
      const element = document.getElementById(`order-${firstField}`);
      if (element) {
        element.focus();
      }
      return;
    }

    setFormError("");
    setSending(true);

    const snapshot = { ...values };
    const total = totals.total;
    const hadCart = lines.length > 0;

    // Имитация запроса к backend API.
    await new Promise((resolve) => {
      window.setTimeout(resolve, 700);
    });

    if (!mountedRef.current) {
      return;
    }

    if (hadCart) {
      clear();
    }

    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* тихо игнорируем */
    }

    setValues(EMPTY_FORM);
    setErrors({});
    setSending(false);
    setSuccess({
      name: snapshot.name.trim(),
      number: `LU-${String(Date.now()).slice(-6)}`,
      total,
      hadCart,
    });
  }

  function startNewRequest() {
    setSuccess(null);
    setValues(EMPTY_FORM);
    setErrors({});
    setFormError("");
  }

  return (
    <section className="section">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <ol className="breadcrumbs__list">
            <li className="breadcrumbs__item">
              <Link to="/">Главная</Link>
            </li>
            <li className="breadcrumbs__item">
              <span className="breadcrumbs__current" aria-current="page">
                Оформление заявки
              </span>
            </li>
          </ol>
        </nav>

        <div className="page-head">
          <h1 className="page-head__title">Оформление заявки</h1>
          <p className="page-head__text">
            Заполните контактные данные — менеджер подтвердит наличие, цену
            и удобное время доставки.
          </p>
        </div>

        {success ? (
          <div className="order-form">
            <p className="form-message" role="status">
              Заявка №{success.number} принята. Мы свяжемся с вами в течение
              рабочего дня.
            </p>

            <h2>Спасибо, {success.name}!</h2>
            <p>
              Данные сохранены. Если вы указали товар из корзины, сумма заказа
              составила {formatPrice(success.total)}.
              {success.hadCart
                ? " Корзина очищена, а черновик формы удалён."
                : " Черновик формы удалён."}
            </p>

            <div className="stack-actions">
              <Link className="button" to="/catalog">
                Вернуться в каталог
              </Link>
              <button
                className="button button--secondary"
                type="button"
                onClick={startNewRequest}
              >
                Отправить ещё одну заявку
              </button>
              <Link className="button button--secondary" to="/">
                На главную
              </Link>
            </div>
          </div>
        ) : (
          <div className="order-layout">
            <form className="order-form" onSubmit={handleSubmit} noValidate>
              {formError ? (
                <p className="form-message form-message--error" role="alert">
                  {formError}
                </p>
              ) : null}

              <div className="order-form__grid">
                <FormField
                  id="order-name"
                  name="name"
                  label="Имя"
                  required
                  value={values.name}
                  placeholder="Как к вам обращаться"
                  autoComplete="name"
                  maxLength={60}
                  error={errors.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                <FormField
                  id="order-email"
                  name="email"
                  label="E-mail"
                  type="email"
                  required
                  value={values.email}
                  placeholder="name@example.ru"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={80}
                  error={errors.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                <FormField
                  id="order-phone"
                  name="phone"
                  label="Телефон"
                  type="tel"
                  required
                  value={values.phone}
                  placeholder="+7 900 000-00-00"
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={20}
                  error={errors.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                <FormField
                  id="order-model"
                  name="model"
                  label="Товар / тема"
                  required
                  value={values.model}
                  options={modelOptions}
                  error={errors.model}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                <FormField
                  id="order-comment"
                  name="comment"
                  label="Комментарий"
                  textarea
                  fullWidth
                  rows={5}
                  maxLength={500}
                  value={values.comment}
                  placeholder="Например: нужна доставка после 18:00"
                  error={errors.comment}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />

                <FormField
                  id="order-consent"
                  name="consent"
                  label="Согласен на обработку персональных данных"
                  checkbox
                  required
                  value={values.consent}
                  error={errors.consent}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </div>

              <div className="order-form__actions">
                <button className="button" type="submit" disabled={sending}>
                  {sending ? "Отправляем…" : "Отправить заявку"}
                </button>
                <Link className="button button--secondary" to="/cart">
                  Вернуться в корзину
                </Link>
              </div>

              <p className="order-form__note">
                Черновик формы автоматически сохраняется в браузере
                и очищается после отправки. Учебный проект: данные не уходят
                на сервер.
              </p>
            </form>

            <aside className="order-summary" aria-label="Состав заказа">
              <h2 className="order-summary__title">Ваш заказ</h2>

              {loading ? (
                <p className="order-summary__empty">Загружаем товары…</p>
              ) : lines.length > 0 ? (
                <ul className="order-summary__list">
                  {lines.map(({ product, qty }) => (
                    <li className="order-summary__item" key={product.id}>
                      <span className="order-summary__item-name">
                        {product.title} × {qty}
                      </span>
                      <span className="order-summary__item-value">
                        {formatPrice(product.price * qty)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="order-summary__empty">
                  Корзина пуста. Заявку можно отправить и без товаров из
                  корзины — выберите модель в форме.
                </p>
              )}

              <div className="order-summary__totals">
                <div className="summary-row">
                  <span>
                    {count > 0
                      ? `Товары (${count} ${plural(
                          count,
                          "шт.",
                          "шт.",
                          "шт."
                        )})`
                      : "Товары"}
                  </span>
                  <span className="summary-row__value">
                    {formatPrice(totals.subtotal)}
                  </span>
                </div>

                {totals.discount > 0 ? (
                  <div className="summary-row summary-row--discount">
                    <span>Скидка {promo}</span>
                    <span className="summary-row__value">
                      −{formatPrice(totals.discount)}
                    </span>
                  </div>
                ) : null}

                <div className="summary-row summary-row--total">
                  <span>Итого</span>
                  <span className="summary-row__value">
                    {formatPrice(totals.total)}
                  </span>
                </div>
              </div>

              <Link className="button button--secondary" to="/cart">
                Изменить корзину
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
