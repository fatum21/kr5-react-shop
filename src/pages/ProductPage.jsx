import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductById } from "../api/productsApi.js";
import { useCart } from "../context/CartContext.jsx";
import { useProducts } from "../context/ProductsContext.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ProductList from "../components/ProductList.jsx";
import {
  formatPrice,
  getCategoryLabel,
  imageSrcSet,
  imageUrl,
  plural,
} from "../utils/productUtils.js";

const DETAIL_SIZES = "(min-width: 900px) 46vw, 90vw";

export default function ProductPage() {
  const { productId } = useParams();
  const { add } = useCart();
  const { products } = useProducts();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Загрузка товара по параметру маршрута — через API-слой.
  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setProduct(null);
    setQty(1);
    setJustAdded(false);

    getProductById(productId)
      .then((found) => {
        if (active) {
          setProduct(found);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Не удалось загрузить товар.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [productId, reloadKey]);

  useEffect(() => {
    if (product) {
      document.title = `${product.title} — Lumen`;
    } else if (!loading) {
      document.title = "Товар не найден — Lumen";
    }
  }, [product, loading]);

  const related = products
    .filter(
      (candidate) =>
        candidate.category === product?.category && candidate.id !== product?.id
    )
    .slice(0, 3);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state" role="status">
            <p className="empty-state__text">Загружаем товар…</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <ErrorMessage
            message={error}
            onRetry={() => setReloadKey((value) => value + 1)}
          />
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="section">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Хлебные крошки">
            <ol className="breadcrumbs__list">
              <li className="breadcrumbs__item">
                <Link to="/">Главная</Link>
              </li>
              <li className="breadcrumbs__item">
                <Link to="/catalog">Каталог</Link>
              </li>
              <li className="breadcrumbs__item">
                <span className="breadcrumbs__current" aria-current="page">
                  Товар не найден
                </span>
              </li>
            </ol>
          </nav>

          <EmptyState
            title="Товар не найден"
            text={`Модели с номером «${productId}» нет в каталоге. Возможно, ссылка устарела.`}
          >
            <Link className="button" to="/catalog">
              Вернуться в каталог
            </Link>
            <Link className="button button--secondary" to="/">
              На главную
            </Link>
          </EmptyState>
        </div>
      </section>
    );
  }

  function handleAdd() {
    add(product.id, qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  }

  function changeQty(next) {
    setQty(Math.min(99, Math.max(1, Math.round(Number(next) || 1))));
  }

  return (
    <>
      <section className="section">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Хлебные крошки">
            <ol className="breadcrumbs__list">
              <li className="breadcrumbs__item">
                <Link to="/">Главная</Link>
              </li>
              <li className="breadcrumbs__item">
                <Link to="/catalog">Каталог</Link>
              </li>
              <li className="breadcrumbs__item">
                <span className="breadcrumbs__current" aria-current="page">
                  {product.title}
                </span>
              </li>
            </ol>
          </nav>

          <div className="product-detail">
            <div className="product-detail__media" data-product-media>
              <picture>
                <source
                  type="image/webp"
                  srcSet={imageSrcSet(product.image, "webp")}
                  sizes={DETAIL_SIZES}
                />
                <img
                  className="product-detail__image"
                  src={imageUrl(product.image, 640)}
                  srcSet={imageSrcSet(product.image, "png")}
                  sizes={DETAIL_SIZES}
                  alt={`Настольная лампа ${product.title}, цвет: ${product.color}`}
                  width="800"
                  height="500"
                  decoding="async"
                />
              </picture>
            </div>

            <div>
              <p className="product-detail__category">
                {getCategoryLabel(product.category)} / {product.color}
              </p>
              <h1 className="product-detail__title">{product.title}</h1>

              <div className="product-detail__rating">
                <span aria-hidden="true">★</span> {product.rating.toFixed(1)} ·{" "}
                {product.reviews}{" "}
                {plural(product.reviews, "отзыв", "отзыва", "отзывов")}
              </div>

              <p>{product.description}</p>

              <div className="product-detail__price-row">
                <span className="product-detail__price">
                  {formatPrice(product.price)}
                </span>
                {product.oldPrice ? (
                  <span className="product-detail__price-old">
                    {formatPrice(product.oldPrice)}
                  </span>
                ) : null}
              </div>

              <p className="product-detail__stock">
                <span
                  className={`status-pill status-pill--${
                    product.isAvailable ? "in" : "out"
                  }`}
                >
                  {product.isAvailable ? "В наличии" : "Нет в наличии"}
                </span>
              </p>

              <ul className="product-features">
                {product.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <div className="product-purchase">
                <span className="product-purchase__label" id="product-qty-label">
                  Количество
                </span>

                <div className="qty">
                  <button
                    className="qty__button"
                    type="button"
                    aria-label="Уменьшить количество"
                    disabled={qty <= 1}
                    onClick={() => changeQty(qty - 1)}
                  >
                    −
                  </button>
                  <input
                    className="qty__input"
                    id="product-qty"
                    type="number"
                    min="1"
                    max="99"
                    value={qty}
                    aria-labelledby="product-qty-label"
                    onChange={(event) => changeQty(event.target.value)}
                  />
                  <button
                    className="qty__button"
                    type="button"
                    aria-label="Увеличить количество"
                    disabled={qty >= 99}
                    onClick={() => changeQty(qty + 1)}
                  >
                    +
                  </button>
                </div>

                <button
                  className="button"
                  type="button"
                  disabled={!product.isAvailable}
                  onClick={handleAdd}
                >
                  {!product.isAvailable
                    ? "Нет в наличии"
                    : justAdded
                      ? "Добавлено"
                      : "В корзину"}
                </button>

                <Link
                  className="button button--secondary"
                  to={`/order?model=${encodeURIComponent(product.slug)}`}
                  aria-disabled={!product.isAvailable}
                >
                  Оформить заказ
                </Link>
              </div>

              <div className="stack-actions">
                <Link className="button button--secondary" to="/catalog">
                  Вернуться в каталог
                </Link>
              </div>

              <aside
                className="info-panel"
                aria-label="Условия покупки"
                style={{ marginTop: "24px" }}
              >
                <h2 className="info-panel__title">Условия покупки</h2>
                <div className="info-panel__list">
                  <div className="info-panel__row">
                    <span>Доставка</span>
                    <span className="info-panel__value">1–2 дня</span>
                  </div>
                  <div className="info-panel__row">
                    <span>Гарантия</span>
                    <span className="info-panel__value">12 месяцев</span>
                  </div>
                  <div className="info-panel__row">
                    <span>Возврат</span>
                    <span className="info-panel__value">14 дней</span>
                  </div>
                  <div className="info-panel__row">
                    <span>Оплата</span>
                    <span className="info-panel__value">при получении</span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--muted" aria-labelledby="specs-title">
        <div className="container">
          <div className="section__head">
            <div>
              <h2 className="section__title" id="specs-title">
                Технические характеристики
              </h2>
              <p className="section__text">
                Параметры выбранной модели. Таблица заполняется из данных
                товара.
              </p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="specs-table">
              <caption className="specs-table__caption">
                Настольная лампа {product.title}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Параметр</th>
                  <th scope="col">Значение</th>
                </tr>
              </thead>
              <tbody>
                {product.specs.map((spec, index) => (
                  <tr key={`${spec.label}-${index}`}>
                    <th scope="row">{spec.label}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section" aria-labelledby="related-title">
          <div className="container">
            <div className="section__head">
              <div>
                <h2 className="section__title" id="related-title">
                  Похожие товары
                </h2>
                <p className="section__text">
                  Другие лампы Lumen, которые могут подойти.
                </p>
              </div>
              <Link
                className="button button--secondary button--small"
                to="/catalog"
              >
                Весь каталог
              </Link>
            </div>

            <ProductList products={related} />
          </div>
        </section>
      ) : null}
    </>
  );
}
