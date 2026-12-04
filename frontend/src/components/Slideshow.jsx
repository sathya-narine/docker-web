import { useEffect, useState } from 'react';
import Picture from './Picture.jsx';

const INTERVAL_MS = 6000;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Photo slideshow built to WCAG 2.1 AA (WAI-ARIA APG carousel pattern).
 * Two modes:
 *  - autoplay: changes every few seconds with a visible Pause/Play button
 *    (WCAG 2.2.2). Doesn't auto-play if the user asked for reduced motion.
 *    Changes aren't announced, so screen readers aren't interrupted.
 *  - manual: Previous/Next buttons (wrap around, so focus is never stranded).
 *    Each change announces "Photo X of Y" and what the photo shows (4.1.3).
 * Every photo keeps its alt text (1.1.1), and the photo sits in a fixed frame
 * (aspect = the photos' shape), so the buttons never move.
 */
export default function Slideshow({
  slides, label, mode = 'autoplay', startIndex = 0, aspect = '4 / 3', sizes = '100vw', className = '',
}) {
  const [index, setIndex] = useState(startIndex);
  const [playing, setPlaying] = useState(() => mode === 'autoplay' && !prefersReducedMotion());
  const total = slides.length;
  const slide = slides[index];
  const go = (step) => setIndex((i) => (i + step + total) % total);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % total), INTERVAL_MS);
    return () => clearInterval(id);
  }, [playing, total]);

  // Fetch the next photo ahead of time so changes don't flash
  useEffect(() => {
    const n = slides[(index + 1) % total];
    const img = new Image();
    img.src = `/images/${n.name}-${n.small}.webp`;
  }, [index, slides, total]);

  return (
    <section className={`slideshow ${className}`} aria-roledescription="carousel" aria-label={label}>
      <div className="slideshow__frame" style={{ aspectRatio: aspect }}>
        <Picture key={slide.name} img={slide} eager className="slideshow__img" sizes={sizes} />
      </div>

      {mode === 'autoplay' ? (
        <button
          type="button"
          className="button button--secondary slideshow__toggle"
          onClick={() => setPlaying((p) => !p)}
        >
          <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
          {playing ? 'Pause slideshow' : 'Play slideshow'}
        </button>
      ) : (
        <>
          <div className="slideshow__controls">
            <button type="button" className="button button--secondary slideshow__btn" onClick={() => go(-1)}>
              <span aria-hidden="true">←</span> Previous<span className="visually-hidden"> photo</span>
            </button>
            <p className="slideshow__count" aria-hidden="true">{index + 1} / {total}</p>
            <button type="button" className="button button--secondary slideshow__btn" onClick={() => go(1)}>
              Next<span className="visually-hidden"> photo</span> <span aria-hidden="true">→</span>
            </button>
          </div>
          {/* Announced politely when the photo changes (not on page load) */}
          <p className="visually-hidden" aria-live="polite" aria-atomic="true">
            Photo {index + 1} of {total}. {slide.alt}
          </p>
        </>
      )}
    </section>
  );
}
