import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import InfoCard from '../components/InfoCard.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import Picture from '../components/Picture.jsx';
import { cemeteries } from '../content/images.js';
import { LEGACY_SITE, township } from '../content/site.js';

export default function Cemeteries() {
  return (
    <Page title="Cemeteries" lead="Burial lots, records, and cemetery questions.">
      {/* Photo card on the left, info card on the right, both the same height;
          on phones the photo comes first. */}
      <div className="two-col two-col--equal">
      <div className="card card--photo">
        <Picture img={cemeteries} className="card--photo__img" sizes="(min-width: 52rem) 34rem, 100vw" />
      </div>
      <InfoCard title="Cemetery information" id="info">
        <p>
          For burial lots, records, and cemetery rules, call the Township Hall at{' '}
          <a href={`tel:${township.phone.tel}`}>{township.phone.display}</a> during office
          hours ({township.officeHours}), or <Link to="/contact">send us a message</Link>.
        </p>
        <p>
          A cemetery information document is available on the{' '}
          <ExternalLink href={`${LEGACY_SITE}/claybanks-township-cemeteries/`}>previous township website</ExternalLink>.
          It is a Word document. If you need it in another format, contact us and we will provide it.
        </p>
      </InfoCard>
      </div>
    </Page>
  );
}
