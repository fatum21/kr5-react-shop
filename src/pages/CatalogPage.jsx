import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/ProductsContext.jsx";
import CatalogControls from "../components/CatalogControls.jsx";
import ProductList from "../components/ProductList.jsx";
import ProductGridSkeleton from "../components/ProductGridSkeleton.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import {
  filterProducts,
  plural,
  sortProducts,
} from "../utils/productUtils.js";

const DEFAULT_FILTERS = {
  search: "",
  category: "all",
  sort: "popular",
  onlyAvailable: false,
};

export default function CatalogPage() {
  const { products, loading, error, reload } = useProducts();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  useEffect(() => {
    document.title = "Каталог настольных ламп — Lumen";
  }, []);

  // Фильтрация и сортировка пересчитываются только при изменении данных
  // или условий — useMemo хранит результат между рендерами.
  const visibleProducts = useMemo(() => {
    const filtered = filterProducts(products, {
      search: filters.search,
      category: filters.category,
      onlyAvailable: filters.onlyAvailable,
    });

    return sortProducts(filtered, filters.sort);
  }, [products, filters]);

  function updateFilter(field, value) {
    setFilters((previous) => ({ ...previous, [field]: value }));
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  const countLabel = loading
    ? "Загружаем товары…"
    : `Найдено: ${visibleProducts.length} ${plural(
        visibleProducts.length,
        "товар",
        "товара",
        "товаров"
      )}`;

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
                Каталог
              </span>
            </li>
          </ol>
        </nav>

        <div className="page-head">
          <h1 className="page-head__title">Каталог</h1>
          <p className="page-head__text">
            Восемь моделей настольных ламп. Ищите по названию, выбирайте
            категорию и сортируйте список — всё обновляется сразу.
          </p>
        </div>

        <div className="catalog__layout">
          <aside className="catalog__aside" aria-label="Фильтры каталога">
            <CatalogControls
              search={filters.search}
              onSearchChange={(value) => updateFilter("search", value)}
              category={filters.category}
              onCategoryChange={(value) => updateFilter("category", value)}
              sort={filters.sort}
              onSortChange={(value) => updateFilter("sort", value)}
              onlyAvailable={filters.onlyAvailable}
              onOnlyAvailableChange={(value) =>
                updateFilter("onlyAvailable", value)
              }
              onReset={resetFilters}
            />
          </aside>

          <div className="catalog__content">
            <div className="catalog__toolbar">
              <p
                className="catalog__count"
                id="catalog-count"
                role="status"
                aria-live="polite"
              >
                {countLabel}
              </p>
            </div>

            {loading ? (
              <ProductGridSkeleton />
            ) : error ? (
              <ErrorMessage message={error} onRetry={reload} />
            ) : visibleProducts.length === 0 ? (
              <EmptyState
                title="Ничего не нашлось"
                text={
                  filters.search
                    ? `По запросу «${filters.search}» товаров нет. Попробуйте изменить запрос или сбросить фильтры.`
                    : "Попробуйте изменить категорию или сбросить фильтры."
                }
              >
                <button
                  className="button"
                  type="button"
                  onClick={resetFilters}
                >
                  Сбросить фильтры
                </button>
                <Link className="button button--secondary" to="/catalog">
                  Показать все товары
                </Link>
              </EmptyState>
            ) : (
              <ProductList products={visibleProducts} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
