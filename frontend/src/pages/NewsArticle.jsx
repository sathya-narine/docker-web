import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Page from '../components/Page.jsx';
import { formatLongDate } from '../hooks/dates.js';

export default function NewsArticle() {
  const { slug } = useParams();
  const [state, setState] = useState({ status: 'loading', article: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', article: null });
    fetch(`/api/news/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) return setState({ status: 'notfound', article: null });
        if (!res.ok) throw new Error();
        return res.json().then((article) => setState({ status: 'ready', article }));
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', article: null });
      });
    return () => controller.abort();
  }, [slug]);

  const { status, article } = state;
  const title =
    status === 'ready' ? article.title
    : status === 'notfound' ? 'Article not found'
    : status === 'error' ? 'News unavailable'
    : 'Loading article';

  return (
    <Page title={title}>
      <div aria-live="polite" aria-busy={status === 'loading'} className="prose">
        {status === 'loading' && <p>Loading…</p>}
        {status === 'notfound' && <p>We couldn't find that article. It may have been removed.</p>}
        {status === 'error' && <p>The article could not be loaded. Please try again later.</p>}
        {status === 'ready' && (
          <article>
            <p className="news-item__date">
              Posted <time dateTime={article.date}>{formatLongDate(article.date)}</time>
            </p>
            {article.body.map((para, i) => <p key={i}>{para}</p>)}
          </article>
        )}
        <p><Link to="/news">Back to all news</Link></p>
      </div>
    </Page>
  );
}
