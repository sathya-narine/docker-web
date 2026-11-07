import { Link } from 'react-router-dom';
import { township } from '../content/site.js';

export default function Footer() {
  const { hall, phone } = township;
  return (
    <footer className="site-footer">
      <div className="container footer__grid">
        <section aria-labelledby="footer-visit">
          <h2 id="footer-visit">Visit us</h2>
          <address>
            {hall.name}
            <br />
            {hall.street}
            <br />
            {hall.city}, {hall.state} {hall.zip}
          </address>
          <p>
            <a href={hall.mapUrl}>
              Get directions<span className="visually-hidden"> to the Township Hall (Google Maps)</span>
            </a>
          </p>
        </section>
        <section aria-labelledby="footer-contact">
          <h2 id="footer-contact">Contact</h2>
          <p>
            Phone: <a href={`tel:${phone.tel}`}>{phone.display}</a>
          </p>
          <p>Office hours: {township.officeHours}</p>
          <p>
            <Link to="/contact">Send us a message</Link>
          </p>
        </section>
        <section aria-labelledby="footer-links">
          <h2 id="footer-links">Helpful links</h2>
          <ul className="plain-list">
            <li><Link to="/accessibility">Accessibility statement</Link></li>
            <li><Link to="/accessibility#report">Report an accessibility barrier</Link></li>
            <li><Link to="/government">Meeting minutes and documents</Link></li>
            <li><Link to="/news">Township news</Link></li>
            <li><Link to="/township-hall">Our new Township Hall</Link></li>
          </ul>
        </section>
      </div>
      <div className="container footer__legal">
        <p>
          &copy; {new Date().getFullYear()} {township.name}, {township.county}.
        </p>
      </div>
    </footer>
  );
}
