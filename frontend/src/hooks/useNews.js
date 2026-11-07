import { useEffect, useState } from 'react';

// Fetches news from the Node backend. Returns { status, items }.
export default function useNews() {
  const [state, setState] = useState({ status: 'loading', items: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/news', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((items) => setState({ status: 'ready', items }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', items: [] });
      });
    return () => controller.abort();
  }, []);

  return state;
}
