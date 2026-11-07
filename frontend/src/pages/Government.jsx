import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import InfoCard from '../components/InfoCard.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import { governmentDocuments, township } from '../content/site.js';
import { nextBoardMeeting, formatLongDate } from '../hooks/dates.js';

function upcomingMeetings(count) {
  const list = [];
  let from = new Date();
  for (let i = 0; i < count; i += 1) {
    const m = nextBoardMeeting(from);
    list.push(m);
    from = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 1);
  }
  return list;
}

export default function Government() {
  const meetings = upcomingMeetings(4);
  return (
    <Page
      title="Government"
      lead="The Township Board, public meetings, budget, ordinances, and permits."
    >
      <div className="two-col">
        <InfoCard title="Board meetings" id="meetings">
          <p>
            {township.boardMeetings}. All meetings are open to the public.{' '}
            <Link to="/township-hall">About the new Township Hall</Link>
          </p>
          <table className="data-table">
            <caption>Upcoming Board meeting dates</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.toISOString()}>
                  <td><time dateTime={m.toISOString()}>{formatLongDate(m)}</time></td>
                  <td>7:00 p.m.</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small">
            Dates are calculated from the regular schedule. Check{' '}
            <Link to="/news">township news</Link> for cancellations or special meetings.
          </p>
        </InfoCard>

        <InfoCard title="Office hours" id="office-hours">
          <p>
            Board members are at the Township Hall on <strong>{township.officeHours}</strong> to
            take care of township business and answer questions.
          </p>
          <p>
            Need an accommodation to take part in a meeting, such as an interpreter or materials
            in another format? <Link to="/contact">Contact the Clerk</Link> at least five business
            days before the meeting.
          </p>
        </InfoCard>
      </div>

      <section aria-labelledby="docs-heading" className="section">
        <h2 id="docs-heading">Documents and records</h2>
        <p>
          These documents are currently hosted on the previous township website.
        </p>
        <ul className="link-list">
          {governmentDocuments.map((d) => (
            <li key={d.href}>
              <ExternalLink href={d.href} className="link-list__title">{d.title}</ExternalLink>
              <p>{d.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <InfoCard title="Burn permits" id="burn-permits">
        <p>
          Burn permits for Claybanks Township are issued by the Michigan Department of Natural
          Resources. You can apply at any time.
        </p>
        <ul>
          <li>
            Online:{' '}
            <ExternalLink href="https://www.michigan.gov/burnpermit">michigan.gov/burnpermit</ExternalLink>
          </li>
          <li>
            By phone: <a href="tel:+18669222876">866-922-2876</a>, 8:00 a.m. to 8:00 p.m., seven days a week
          </li>
        </ul>
      </InfoCard>
    </Page>
  );
}
