import Page from '../components/Page.jsx';
import InfoCard from '../components/InfoCard.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import { park } from '../content/site.js';
import { lakeshore } from '../content/images.js';

export default function Park() {
  return (
    <Page
      title="Claybanks Township Park"
      image={lakeshore}
      lead={`${park.acres} acres and ${park.shoreline}: swimming, campfires, and camping in Oceana County.`}
    >
      <div className="action-row">
        <ExternalLink href={park.campingUrl} className="button">Camping information and rates</ExternalLink>
        <ExternalLink href={park.directionsUrl} className="button button--secondary">Directions to the park</ExternalLink>
      </div>

      <div className="two-col section">
        <InfoCard title="Season and rules" id="season">
          <dl className="details-list">
            <dt>Park season</dt>
            <dd>{park.season}</dd>
            <dt>Pets</dt>
            <dd>Allowed on a leash</dd>
            <dt>Alcohol</dt>
            <dd>Not allowed</dd>
          </dl>
        </InfoCard>
        <InfoCard title="Contact the park" id="park-contact">
          <dl className="details-list">
            <dt>Park manager</dt>
            <dd>{park.manager}</dd>
            <dt>Phone</dt>
            <dd><a href={`tel:${park.phone.tel}`}>{park.phone.display}</a></dd>
            <dt>Email</dt>
            <dd><a href={`mailto:${park.email}`}>{park.email}</a></dd>
          </dl>
        </InfoCard>
      </div>

      <InfoCard title="Accessibility at the park" id="park-access">
        <p>
          If you have questions about accessible campsites, parking, or beach access, or need an
          accommodation during your visit, contact the park manager before you arrive.
        </p>
      </InfoCard>
    </Page>
  );
}
