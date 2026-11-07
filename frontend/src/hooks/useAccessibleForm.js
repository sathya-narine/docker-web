import { useEffect, useRef, useState } from 'react';

/**
 * Shared form logic: client-side validation, error-summary focus, posting to
 * the backend, and focusing the confirmation message on success.
 */
export default function useAccessibleForm({ initial, validate, endpoint }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [reference, setReference] = useState('');
  const summaryRef = useRef(null);
  const successRef = useRef(null);
  const [focusSummary, setFocusSummary] = useState(0);

  useEffect(() => {
    if (focusSummary) summaryRef.current?.focus();
  }, [focusSummary]);

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const onChange = (id, value) => {
    setValues((v) => ({ ...v, [id]: value }));
    // Clear a field's error as soon as the user edits it.
    if (errors[id]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFocusSummary((n) => n + 1);
      return;
    }
    setStatus('submitting');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 400 && data.errors) {
        setErrors(data.errors);
        setStatus('idle');
        setFocusSummary((n) => n + 1);
        return;
      }
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
      setReference(data.reference || '');
      setStatus('success');
      setValues(initial);
    } catch {
      setStatus('error');
    }
  };

  const reset = () => {
    setStatus('idle');
    setReference('');
  };

  return { values, errors, status, reference, onChange, onSubmit, reset, summaryRef, successRef };
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
