import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/ProductsContext.jsx";
import ProductList from "../components/ProductList.jsx";
import ProductGridSkeleton from "../components/ProductGridSkeleton.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { imageSrcSet, imageUrl } from "../utils/productUtils.js";

const FEATURED_IDS = [1, 2, 6];

export default function HomePage() {
  const { products, loading, error, reload } = useProducts();

  useEffect(() => {
    document.title = "Lumen — SPA-каталог настольных ламп";
  }, []);

  const featured = useMemo(() => {
    const picked = FEATURED_IDS.map((id) =>
      products.find((product) => product.id === id)
    ).filter(Boolean);

    if (picked.length === FEATURED_IDS.length) {
      return picked;
    }

    return products
      .slice()
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 3);
  }, [products]);

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <span className="hero__eyebrow">Настольные лампы · React SPA</span>
            <h1 className="hero__title">
              Свет, который удобно выбрать и заказать
            </h1>
            <p className="hero__text">
              Lumen — одностраничное приложение на React. Каталог, поиск,
              фильтры, сортировка, страница товара, корзина и форма заявки
              работают без перезагрузки страницы.
            </p>
            <div className="hero__actions">
              <Link className="button" to="/catalog">
                Перейти в каталог
              </Link>
              <Link className="button button--secondary" to="/order">
                Оставить заявку
              </Link>
            </div>
          </div>

          <figure className="hero__media">
            <picture>
              <source
                type="image/webp"
                srcSet={imageSrcSet("lamp-arc", "webp")}
                sizes="(min-width: 900px) 42vw, 90vw"
              />
              <img
                src={imageUrl("lamp-arc", 640)}
                srcSet={imageSrcSet("lamp-arc", "png")}
                sizes="(min-width: 900px) 42vw, 90vw"
                alt="Настольная лампа Lumen Arc с изогнутой дугой и круглым абажуром"
                width="800"
                height="500"
                decoding="async"
              />
            </picture>
            <figcaption className="hero__media-caption">
              Lumen Arc — мягкий свет для вечернего чтения
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" id="popular" aria-labelledby="popular-title">
        <div className="container">
          <div className="section__head">
            <div>
              <h2 className="section__title" id="popular-title">
                Популярные модели
              </h2>
              <p className="section__text">
                Три лампы, которые чаще всего выбирают для рабочего стола
                и спальни. Данные загружаются через API-слой.
              </p>
            </div>
            <Link
              className="button button--secondary button--small"
              to="/catalog"
            >
              Все модели
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={3} />
          ) : error ? (
            <ErrorMessage message={error} onRetry={reload} />
          ) : (
            <ProductList products={featured} />
          )}
        </div>
      </section>

      <section
        className="section section--muted"
        id="react"
        aria-labelledby="react-title"
      >
        <div className="container">
          <div className="section__head">
            <div>
              <h2 className="section__title" id="react-title">
                Что умеет SPA
              </h2>
              <p className="section__text">
                Три сценария, которые перевели каталог из КР4
                в компонентную архитектуру React.
              </p>
            </div>
          </div>

          <div className="js-feature-grid">
            <article className="js-feature">
              <span className="js-feature__num">01</span>
              <h3 className="js-feature__title">Данные и API</h3>
              <p className="js-feature__text">
                Товары загружаются из <code>public/products.json</code> через{" "}
                <code>getProducts()</code>. Показываются состояния загрузки,
                ошибки и повторной загрузки.
              </p>
            </article>
            <article className="js-feature">
              <span className="js-feature__num">02</span>
              <h3 className="js-feature__title">Маршруты</h3>
              <p className="js-feature__text">
                React Router отвечает за главную, каталог, страницу товара
                по <code>:productId</code>, корзину, заявку и страницу 404.
              </p>
            </article>
            <article className="js-feature">
              <span className="js-feature__num">03</span>
              <h3 className="js-feature__title">Состояние и формы</h3>
              <p className="js-feature__text">
                Корзина хранится в Context и <code>localStorage</code>,
                а заявка — controlled-форма с проверкой полей и сообщением
                об успехе.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section
        className="section"
        id="advantages"
        aria-labelledby="advantages-title"
      >
        <div className="container">
          <div className="section__head">
            <div>
              <h2 className="section__title" id="advantages-title">
                Почему Lumen
              </h2>
              <p className="section__text">
                Простой дизайн, понятные характеристики и несколько базовых
                моделей.
              </p>
            </div>
          </div>

          <div className="advantage-grid">
            <article className="advantage">
              <h3 className="advantage__title">Тёплый свет</h3>
              <p className="advantage__text">
                Лампы с мягким светом 3000 K подходят для работы и вечернего
                чтения.
              </p>
            </article>
            <article className="advantage">
              <h3 className="advantage__title">Компактные размеры</h3>
              <p className="advantage__text">
                Модели занимают немного места на столе и легко перемещаются
                по дому.
              </p>
            </article>
            <article className="advantage">
              <h3 className="advantage__title">Понятный выбор</h3>
              <p className="advantage__text">
                Восемь моделей с разными абажурами и оттенками — без десятков
                лишних параметров.
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
