export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="empty-state" role="alert">
      <div className="empty-state__icon">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 7.5v5.5M12 16.5h.01"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h2 className="empty-state__title">Не удалось загрузить товары</h2>
      <p className="empty-state__text">{message}</p>
      {onRetry ? (
        <div className="empty-state__actions">
          <button className="button" type="button" onClick={onRetry}>
            Повторить загрузку
          </button>
        </div>
      ) : null}
    </div>
  );
}
