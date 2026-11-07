import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Picture from './Picture.jsx';

let isFirstLoad = true;

/**
 * Wraps every page so that:
 *  - document.title is unique and descriptive (WCAG 2.4.2 Page Titled)
 *  - after client-side navigation, focus moves to the page's <h1> so screen
 *    reader and keyboard users know the page changed (WCAG 2.4.3, 4.1.3)
 *  - each page has exactly one <h1> (WCAG 1.3.1, 2.4.6)
 */
export default function Page({ title, heading, lead, variant = 'default', image, banner, children }) {
  const headingRef = useRef(null);
  const { hash } = useLocation();

  useEffect(() => {
    document.title = variant === 'home'
      ? 'Claybanks Township, Oceana County, Michigan'
      : `${title} | Claybanks Township`;

    if (isFirstLoad) {
      isFirstLoad = false;
      if (!hash) return;
    }
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.scrollIntoView();
        target.focus({ preventScroll: true });
        return;
      }
    }
    window.scrollTo(0, 0);
    headingRef.current?.focus();
  }, [title, hash, variant]);

  return (
    <>
      {banner ? (
        /*
         * Full-width banner. The photo and the text panel share one grid cell,
         * so the banner grows with the text: enlarged or zoomed text is never
         * clipped (WCAG 1.4.4, 1.4.12). Text sits on a solid panel, so contrast
         * doesn't depend on the photo (1.4.3). On narrow screens the panel
         * stacks below the photo (1.4.10).
         */
        <div className="banner">
          <Picture img={banner} eager className="banner__img" sizes="100vw" />
          <div className="banner__content container">
            <div className="banner__panel">
              <h1 ref={headingRef} tabIndex={-1}>{heading ?? title}</h1>
              {lead && <p className="page-hero__lead">{lead}</p>}
            </div>
          </div>
        </div>
      ) : (
        <div className={`page-hero page-hero--${variant}${image ? ' page-hero--image' : ''}`}>
          <div className="container page-hero__inner">
            <div className="page-hero__text">
              <h1 ref={headingRef} tabIndex={-1}>{heading ?? title}</h1>
              {lead && <p className="page-hero__lead">{lead}</p>}
            </div>
            {image && (
              <div className="page-hero__media">
                <Picture img={image} eager sizes="(min-width: 52rem) 36rem, 100vw" />
              </div>
            )}
          </div>
        </div>
      )}
      <div className="container page-body">{children}</div>
    </>
  );
}
