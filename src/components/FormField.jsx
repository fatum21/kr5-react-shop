export default function FormField({
  id,
  name,
  label,
  error,
  required = false,
  type = "text",
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  inputMode,
  maxLength,
  minLength,
  rows = 4,
  options,
  textarea = false,
  checkbox = false,
  fullWidth = false,
}) {
  const errorId = `${id}-error`;
  const common = {
    id,
    name: name || id,
    onBlur,
    "aria-invalid": error ? "true" : undefined,
    "aria-describedby": error ? errorId : undefined,
  };

  if (checkbox) {
    return (
      <div
        className={`order-form__field order-form__field--full${
          error ? " is-invalid" : ""
        }`}
      >
        <label className="order-form__checkbox" htmlFor={id}>
          <input
            {...common}
            type="checkbox"
            checked={Boolean(value)}
            onChange={onChange}
          />
          <span>
            {label}
            {required ? (
              <span className="order-form__required"> *</span>
            ) : null}
          </span>
        </label>
        {error ? (
          <p className="field-error" id={errorId} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`order-form__field${
        fullWidth ? " order-form__field--full" : ""
      }${error ? " is-invalid" : ""}`}
    >
      <label className="order-form__label" htmlFor={id}>
        {label}
        {required ? <span className="order-form__required"> *</span> : null}
      </label>

      {textarea ? (
        <textarea
          className="order-form__textarea"
          {...common}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
      ) : options ? (
        <select
          className="order-form__select"
          key={`${id}-options-${options.length}`}
          {...common}
          value={value}
          onChange={onChange}
        >
          {/* key пересоздаёт select, когда асинхронные options появились:
              иначе браузер оставляет placeholder, хотя value уже задан. */}
          <option value="">Выберите модель</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          className="order-form__input"
          {...common}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          minLength={minLength}
          onChange={onChange}
        />
      )}

      {error ? (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
