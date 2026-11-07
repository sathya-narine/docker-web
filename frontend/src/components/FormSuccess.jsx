import { forwardRef } from 'react';

// Confirmation that receives focus after a successful submit (WCAG 3.3.4, 4.1.3).
const FormSuccess = forwardRef(function FormSuccess({ children, reference, onReset }, ref) {
  return (
    <div className="notice notice--success" ref={ref} tabIndex={-1} role="status">
      <h3>Message sent</h3>
      <p>{children}</p>
      {reference && (
        <p>Your reference number is <strong>{reference}</strong>. Please keep it for your records.</p>
      )}
      <button type="button" className="button button--secondary" onClick={onReset}>
        Send another message
      </button>
    </div>
  );
});

export default FormSuccess;
