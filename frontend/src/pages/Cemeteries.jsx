import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import InfoCard from '../components/InfoCard.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import { LEGACY_SITE, township } from '../content/site.js';

export default function Cemeteries() {
  return (
    <Page title="Cemeteries" lead="Burial lots, records, and cemetery questions.">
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
    </Page>
  );
}
