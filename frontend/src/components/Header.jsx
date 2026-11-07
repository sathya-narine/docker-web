import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { navItems, township } from '../content/site.js';

export default function Header() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const location = useLocation();

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Escape closes the menu and returns focus to the toggle (WCAG 2.1.2, 2.4.3).
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="container utility-bar__inner">
          <span>
            Township Hall office hours: <strong>{township.officeHours}</strong>
          </span>
          <a href={`tel:${township.phone.tel}`}>Call {township.phone.display}</a>
        </div>
      </div>

      <div className="container header__inner">
        <Link to="/" className="brand">
          {/* Decorative: the township name is right next to it as text */}
          <img className="brand__mark" src="/images/township-seal.webp" alt="" width="160" height="160" />
          <span className="brand__text">
            <span className="brand__name">{township.name}</span>
            <span className="brand__sub">{township.county}</span>
          </span>
        </Link>

        <button
          ref={buttonRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-toggle__icon" aria-hidden="true" />
          Menu
        </button>
      </div>

      <nav id="primary-nav" aria-label="Main" className={`primary-nav${open ? ' is-open' : ''}`}>
        <ul className="container primary-nav__list">
          {navItems.map((item) => (
            <li key={item.to}>
              {/* NavLink sets aria-current="page" on the active link */}
              <NavLink to={item.to} end={item.to === '/'}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
