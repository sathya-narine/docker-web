import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import Picture from '../components/Picture.jsx';
import { hallTimeline } from '../content/images.js';
import { township } from '../content/site.js';

export default function TownshipHall() {
  return (
    <Page
      title="Our new Township Hall"
      lead="From the original hall to the new building: a photo timeline of how Claybanks Township built its new home."
    >
      <p className="prose">
        The new Township Hall is at {township.hall.street}, {township.hall.city}. Board meetings
        are held there on the second Monday of each month at 7:00 p.m., and office hours are{' '}
        {township.officeHours} <Link to="/government">Meeting details</Link>
      </p>

      {/* An ordered list, because the photos tell a sequence (WCAG 1.3.1) */}
      <ol className="timeline" aria-label="Construction photo timeline">
        {hallTimeline.map((img, i) => (
          <li key={img.name} className="timeline__item">
            <figure>
              <Picture img={img} sizes="(min-width: 60rem) 34rem, (min-width: 40rem) 50vw, 100vw" />
              <figcaption>
                <span className="timeline__step">Step {i + 1} of {hallTimeline.length}</span>
                {img.caption}
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </Page>
  );
}
