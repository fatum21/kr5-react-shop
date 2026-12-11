import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/ProductsContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import ProductGridSkeleton from "../components/ProductGridSkeleton.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  formatPrice,
  getCategoryLabel,
  imageUrl,
  plural,
} from "../utils/productUtils.js";

export default function CartPage() {
  const { products, loading, error, reload } = useProducts();
  const {
    items,
    count,
    promo,
    promoMessage,
    setQty,
    remove,
    clear,
    applyPromo,
    removePromo,
    getTotals,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [clearArmed, setClearArmed] = useState(false);

  useEffect(() => {
    document.title = "Корзина — Lumen";
  }, []);

  // Подтверждение очистки корзины действует 4 секунды.
  useEffect(() => {
    if (!clearArmed) {
      return undefined;
    }

    const timer = window.setTimeout(() => setClearArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [clearArmed]);

  // Соединяем позиции корзины (id и количество) с данными товаров.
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

  function handlePromoSubmit(event) {
    event.preventDefault();
    const applied = applyPromo(promoInput, totals.subtotal);
    if (applied) {
      setPromoInput("");
    }
  }

  function handleClear() {
    if (!clearArmed) {
      setClearArmed(true);
      return;
    }

    clear();
    setClearArmed(false);
  }

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="page-head">
            <h1 className="page-head__title">Корзина</h1>
            <p className="page-head__text">Загружаем данные корзины…</p>
          </div>
          <ProductGridSkeleton count={3} />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <div className="page-head">
            <h1 className="page-head__title">Корзина</h1>
          </div>
          <ErrorMessage message={error} onRetry={reload} />
        </div>
      </section>
    );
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
                Корзина
              </span>
            </li>
          </ol>
        </nav>

        <div className="page-head">
          <h1 className="page-head__title">Корзина</h1>
          <p className="page-head__text">
            {count > 0
              ? `${count} ${plural(count, "товар", "товара", "товаров")} готовы к оформлению.`
              : "Добавьте лампы из каталога, чтобы оформить заказ."}
          </p>
        </div>

        {lines.length === 0 ? (
          <EmptyState
            icon="cart"
            title="Корзина пуста"
            text="Выберите модель в каталоге — она появится здесь, а количество можно изменить."
          >
            <Link className="button" to="/catalog">
              Перейти в каталог
            </Link>
            <Link className="button button--secondary" to="/">
              На главную
            </Link>
          </EmptyState>
        ) : (
          <div className="cart-layout">
            <div className="cart-list">
              {lines.map(({ product, qty }) => (
                <article className="cart-item" key={product.id}>
                  <Link
                    className="cart-item__media"
                    to={`/catalog/${product.id}`}
                  >
                    <img
                      className="cart-item__image"
                      src={imageUrl(product.image, 480)}
                      alt={`Настольная лампа ${product.title}`}
                      width="480"
                      height="300"
                      loading="lazy"
                    />
                  </Link>

                  <div className="cart-item__body">
                    <p className="cart-item__category">
                      {getCategoryLabel(product.category)}
                    </p>
                    <h2 className="cart-item__title">
                      <Link to={`/catalog/${product.id}`}>{product.title}</Link>
                    </h2>
                    <p className="cart-item__meta">
                      Цвет: {product.color} · {formatPrice(product.price)} за
                      штуку
                    </p>

                    <div className="qty" style={{ marginTop: "10px" }}>
                      <button
                        className="qty__button"
                        type="button"
                        aria-label={`Уменьшить количество: ${product.title}`}
                        disabled={qty <= 1}
                        onClick={() => setQty(product.id, qty - 1)}
                      >
                        −
                      </button>
                      <input
                        className="qty__input"
                        type="number"
                        min="1"
                        max="99"
                        value={qty}
                        aria-label={`Количество: ${product.title}`}
                        onChange={(event) =>
                          setQty(
                            product.id,
                            Math.max(1, Number(event.target.value) || 1)
                          )
                        }
                      />
                      <button
                        className="qty__button"
                        type="button"
                        aria-label={`Увеличить количество: ${product.title}`}
                        disabled={qty >= 99}
                        onClick={() => setQty(product.id, qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-item__side">
                    <span className="cart-item__price">
                      {formatPrice(product.price * qty)}
                    </span>
                    <button
                      className="cart-item__remove"
                      type="button"
                      onClick={() => remove(product.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="cart-summary" aria-label="Итоги заказа">
              <h2 className="cart-summary__title">Итого</h2>

              <div className="cart-summary__rows">
                <div className="summary-row">
                  <span>Товары ({count})</span>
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
                  <span>К оплате</span>
                  <span className="summary-row__value">
                    {formatPrice(totals.total)}
                  </span>
                </div>
              </div>

              <form className="promo" onSubmit={handlePromoSubmit}>
                <label className="promo__label" htmlFor="promo-code">
                  Промокод
                </label>

                {promo ? (
                  <p className="promo__message promo__message--ok">
                    Применён код {promo}.{" "}
                    <button
                      className="cart-item__remove"
                      type="button"
                      onClick={removePromo}
                    >
                      Убрать
                    </button>
                  </p>
                ) : (
                  <div className="promo__row">
                    <input
                      className="promo__input"
                      id="promo-code"
                      type="text"
                      value={promoInput}
                      placeholder="LUMEN10"
                      autoComplete="off"
                      onChange={(event) => setPromoInput(event.target.value)}
                    />
                    <button
                      className="button button--secondary button--small"
                      type="submit"
                    >
                      Применить
                    </button>
                  </div>
                )}

                {!promo && promoMessage.text ? (
                  <p
                    className={`promo__message promo__message--${
                      promoMessage.tone === "ok" ? "ok" : "error"
                    }`}
                    role="status"
                  >
                    {promoMessage.text}
                  </p>
                ) : null}
              </form>

              <div className="cart-summary__actions">
                <Link className="button" to="/order">
                  Перейти к оформлению
                </Link>
                <Link
                  className="button button--secondary"
                  to="/catalog"
                  state={{ fromCart: true }}
                >
                  Продолжить покупки
                </Link>
                <button
                  className={`button button--secondary button--small${
                    clearArmed ? " button--danger-armed" : ""
                  }`}
                  type="button"
                  onClick={handleClear}
                >
                  {clearArmed ? "Точно очистить корзину?" : "Очистить корзину"}
                </button>
              </div>

              <p className="order-form__note">
                Промокоды: LUMEN10 — скидка 10%, LUMEN15 — 15% при заказе от
                5 000 ₽. Корзина сохраняется в браузере.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
