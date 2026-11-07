import { forwardRef } from 'react';

/**
 * Lists all form errors at the top of the form, receives focus on a failed
 * submit, and links each message to its field (WCAG 3.3.1, 3.3.3, 2.4.3).
 */
const ErrorSummary = forwardRef(function ErrorSummary({ errors, labels }, ref) {
  const entries = Object.entries(errors);
  if (entries.length === 0) return null;
  const focusField = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    el?.focus();
    el?.scrollIntoView({ block: 'center' });
  };
  return (
    <div className="error-summary" ref={ref} tabIndex={-1} aria-labelledby="error-summary-title">
      <h2 id="error-summary-title">
        There {entries.length === 1 ? 'is 1 problem' : `are ${entries.length} problems`} with your submission
      </h2>
      <ul>
        {entries.map(([id, msg]) => (
          <li key={id}>
            <a href={`#${id}`} onClick={(e) => focusField(e, id)}>
              {labels[id] ? `${labels[id]}: ` : ''}{msg}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
});

export default ErrorSummary;
