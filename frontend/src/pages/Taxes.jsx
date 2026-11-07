import Page from '../components/Page.jsx';
import InfoCard from '../components/InfoCard.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import { treasurer, township } from '../content/site.js';

export default function Taxes() {
  return (
    <Page title="Tax information" lead="Pay your property taxes or look up tax records.">
      <div className="action-row">
        <ExternalLink href={treasurer.payOnline} className="button">Pay property taxes online</ExternalLink>
        <ExternalLink href={treasurer.searchRecords} className="button button--secondary">Search property tax records</ExternalLink>
      </div>

      <div className="two-col section">
        <InfoCard title="Pay by mail" id="mail">
          <p>Mail property tax payments to:</p>
          <address>
            {treasurer.title}
            <br />
            {treasurer.street}
            <br />
            {treasurer.city}
          </address>
        </InfoCard>
        <InfoCard title="Questions about your taxes" id="questions">
          <p>
            Email the Treasurer at{' '}
            <a href={`mailto:${treasurer.email}`}>{treasurer.email}</a>.
          </p>
          <p>
            For questions about assessments or property values, call the Township Hall at{' '}
            <a href={`tel:${township.phone.tel}`}>{township.phone.display}</a>.
          </p>
        </InfoCard>
      </div>
    </Page>
  );
}
