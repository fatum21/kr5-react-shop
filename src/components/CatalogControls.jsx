import { CATEGORIES, SORT_OPTIONS } from "../utils/productUtils.js";

export default function CatalogControls({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  onlyAvailable,
  onOnlyAvailableChange,
  onReset,
}) {
  return (
    <details className="filter-panel" open>
      <summary>Фильтры</summary>

      <form className="filter" onSubmit={(event) => event.preventDefault()}>
        <h2 className="filter__title">Фильтры</h2>

        <div className="filter__group">
          <label className="filter__label" htmlFor="catalog-search">
            Поиск
          </label>
          <div className="search-field">
            <svg
              className="search-field__icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <circle
                cx="11"
                cy="11"
                r="7"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="m16.5 16.5 4 4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <input
              className="search-field__input"
              id="catalog-search"
              type="search"
              value={search}
              placeholder="Найти лампу по названию"
              autoComplete="off"
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>
        </div>

        <div className="filter__group">
          <label className="filter__label" htmlFor="category-filter">
            Категория
          </label>
          <select
            className="filter__select"
            id="category-filter"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
          >
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter__group">
          <label className="filter__label" htmlFor="sort-select">
            Сортировка
          </label>
          <select
            className="filter__select"
            id="sort-select"
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
          >
            {SORT_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <label className="filter__check">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(event) => onOnlyAvailableChange(event.target.checked)}
          />
          <span>Только в наличии</span>
        </label>

        <div className="filter__actions">
          <button
            className="button button--secondary button--small"
            type="button"
            onClick={onReset}
          >
            Сбросить фильтры
          </button>
        </div>

        <p className="filter__hint">
          Поиск работает по названию. Фильтры и сортировка применяются сразу.
        </p>
      </form>
    </details>
  );
}
