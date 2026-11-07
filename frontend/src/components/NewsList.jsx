import { Link } from 'react-router-dom';
import useNews from '../hooks/useNews.js';
import { formatLongDate } from '../hooks/dates.js';

export default function NewsList({ limit, headingLevel = 2 }) {
  const { status, items } = useNews();
  const Heading = `h${headingLevel}`;
  const shown = limit ? items.slice(0, limit) : items;

  return (
    // aria-live lets screen readers hear when loading finishes (WCAG 4.1.3)
    <div aria-live="polite" aria-busy={status === 'loading'}>
      {status === 'loading' && <p>Loading news…</p>}
      {status === 'error' && (
        <p className="notice notice--warning">
          News could not be loaded right now. Please try again later or call the Township Hall.
        </p>
      )}
      {status === 'ready' && shown.length === 0 && <p>There is no news at this time.</p>}
      {status === 'ready' && shown.length > 0 && (
        <ul className="news-list">
          {shown.map((n) => (
            <li key={n.slug} className="news-item">
              <article>
                <Heading className="news-item__title">
                  <Link to={`/news/${n.slug}`}>{n.title}</Link>
                </Heading>
                <p className="news-item__date">
                  <time dateTime={n.date}>{formatLongDate(n.date)}</time>
                </p>
                <p>{n.summary}</p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
