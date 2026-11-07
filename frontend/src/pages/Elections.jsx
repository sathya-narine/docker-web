import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import InfoCard from '../components/InfoCard.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import { elections2026, township } from '../content/site.js';
import { formatLongDate } from '../hooks/dates.js';

export default function Elections() {
  return (
    <Page title="Elections" lead="Election dates, voter registration, and absentee voting.">
      <InfoCard title="2026 election dates" id="dates">
        <p>Claybanks Township elections in 2026:</p>
        <ul>
          {elections2026.map((e) => (
            <li key={e.date}>
              <strong>{e.label}:</strong> <time dateTime={e.date}>{formatLongDate(e.date)}</time>
            </li>
          ))}
        </ul>
      </InfoCard>

      <div className="two-col section">
        <InfoCard title="Register or check your registration" id="register">
          <p>
            Michigan residents can register to vote, confirm their registration, see a sample
            ballot, and find their polling place through the state's voter information site.
          </p>
          <p>
            <ExternalLink href="https://mvic.sos.state.mi.us/">Michigan Voter Information Center</ExternalLink>
          </p>
        </InfoCard>
        <InfoCard title="Absentee voting" id="absentee">
          <p>
            Any registered Michigan voter can vote by absentee ballot. You can request a ballot
            online through the Michigan Voter Information Center or by contacting the Township
            Clerk.
          </p>
          <p><Link to="/contact">Contact the Clerk</Link></p>
        </InfoCard>
      </div>

      <InfoCard title="Accessible voting" id="accessible-voting">
        <p>
          Every polling place in Michigan offers an accessible voting system. If you need help
          voting, or need assistance reaching your polling place, contact the Clerk before
          Election Day or call the Township Hall at{' '}
          <a href={`tel:${township.phone.tel}`}>{township.phone.display}</a>.
        </p>
      </InfoCard>
    </Page>
  );
}
