/**
 * Accessible form field.
 *  - Visible <label> tied to the control (WCAG 1.3.1, 3.3.2, 4.1.2)
 *  - "(required)" written in text, not only an asterisk or color (1.4.1)
 *  - Hint and error text connected with aria-describedby (3.3.1)
 *  - aria-invalid when there is an error
 *  - autoComplete hints for personal data (1.3.5 Identify Input Purpose)
 */
export default function FormField({
  id, label, type = 'text', value, onChange, error, hint, required = false,
  autoComplete, options, rows = 6, ...rest
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const common = {
    id,
    name: id,
    value,
    onChange: (e) => onChange(id, e.target.value),
    required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    autoComplete,
    ...rest,
  };

  let control;
  if (type === 'textarea') {
    control = <textarea rows={rows} {...common} />;
  } else if (type === 'select') {
    control = (
      <select {...common}>
        <option value="">Choose one</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  } else {
    control = <input type={type} {...common} />;
  }

  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={id}>
        {label}{' '}
        <span className="field__req">{required ? '(required)' : '(optional)'}</span>
      </label>
      {hint && <p id={hintId} className="field__hint">{hint}</p>}
      {error && (
        <p id={errorId} className="field__error">
          <span className="visually-hidden">Error: </span>{error}
        </p>
      )}
      {control}
    </div>
  );
}
