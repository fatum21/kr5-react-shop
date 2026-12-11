import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import {
  formatPrice,
  getCategoryLabel,
  imageSrcSet,
  imageUrl,
  plural,
} from "../utils/productUtils.js";
import { useState } from "react";

const CARD_SIZES =
  "(min-width: 1200px) 300px, (min-width: 900px) 40vw, (min-width: 480px) 45vw, 90vw";

export default function ProductCard({ product }) {
  const { add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  function handleAdd() {
    add(product.id, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <article
      className={`product-card${
        product.isAvailable ? "" : " product-card--unavailable"
      }`}
    >
      {product.badge ? (
        <span
          className={`product-card__badge${
            product.isAvailable ? "" : " product-card__badge--muted"
          }`}
        >
          {product.badge}
        </span>
      ) : null}

      <picture>
        <source
          type="image/webp"
          srcSet={imageSrcSet(product.image, "webp")}
          sizes={CARD_SIZES}
        />
        <img
          className="product-card__image"
          src={imageUrl(product.image, 640)}
          srcSet={imageSrcSet(product.image, "png")}
          sizes={CARD_SIZES}
          alt={`Настольная лампа ${product.title}, цвет: ${product.color}`}
          width="800"
          height="500"
          loading="lazy"
          decoding="async"
        />
      </picture>

      <div className="product-card__content">
        <p className="product-card__category">
          {getCategoryLabel(product.category)}
        </p>

        <h2 className="product-card__title">
          <Link className="product-card__link" to={`/catalog/${product.id}`}>
            {product.title}
          </Link>
        </h2>

        <p className="product-card__rating">
          <span className="product-card__rating-star" aria-hidden="true">
            ★
          </span>
          {product.rating.toFixed(1)} · {product.reviews}{" "}
          {plural(product.reviews, "отзыв", "отзыва", "отзывов")}
        </p>

        <p className="product-card__text">{product.short}</p>

        <div className="product-card__meta">
          <p className="product-card__price">
            {formatPrice(product.price)}
            {product.oldPrice ? (
              <span className="product-card__price-old">
                {formatPrice(product.oldPrice)}
              </span>
            ) : null}
          </p>
          <span
            className={`product-card__stock${
              product.isAvailable ? "" : " product-card__stock--out"
            }`}
          >
            {product.isAvailable ? "В наличии" : "Нет в наличии"}
          </span>
        </div>

        <div className="product-card__actions">
          <Link
            className="button button--secondary button--small"
            to={`/catalog/${product.id}`}
          >
            Подробнее
          </Link>
          <button
            className="button button--small"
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
        </div>
      </div>
    </article>
  );
}
