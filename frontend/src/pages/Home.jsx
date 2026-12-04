import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import NewsList from '../components/NewsList.jsx';
import Slideshow from '../components/Slideshow.jsx';
import { township } from '../content/site.js';
import { lakeshore, hallTimeline } from '../content/images.js';
import { nextBoardMeeting, formatLongDate } from '../hooks/dates.js';

const tasks = [
  { to: '/taxes', title: 'Pay property taxes', text: 'Pay online, by mail, or look up your tax records.' },
  { to: '/park', title: 'Camp at the Township Park', text: 'Lake Michigan beach, campsites, and season dates.' },
  { to: '/government', title: 'Find meeting minutes', text: 'Board minutes, budget, zoning ordinance, and forms.' },
  { to: '/elections', title: 'Vote in an election', text: 'Election dates, registration, and absentee ballots.' },
  { to: '/government#burn-permits', title: 'Get a burn permit', text: 'Apply online with the State of Michigan.' },
  { to: '/contact', title: 'Contact the township', text: 'Send a message to the right official.' },
];

export default function Home() {
  const meeting = nextBoardMeeting();

  return (
    <Page
      variant="home"
      banner={lakeshore}
      title="Home"
      heading="Welcome to Claybanks Township"
      lead={`A rural lakeshore community in ${township.county}, serving residents since ${township.established}.`}
    >
      {/* DOM order matches visual order: left column (About), then right column
          (Board meeting, Latest news). On phones they stack in this same order. */}
      <div className="two-col two-col--top section">
        <section aria-labelledby="about-heading" className="card card--media">
          {/* Opens on the finished hall, then steps through how it was built */}
          <Slideshow
            slides={hallTimeline}
            startIndex={hallTimeline.length - 1}
            label="Township Hall construction photos"
            sizes="(min-width: 52rem) 34rem, 100vw"
            className="slideshow--card"
          />
          <h2 id="about-heading" className="card__title">About Claybanks Township</h2>
          <p>
            Claybanks Township was established in 1855 as one of the three original townships of
            Oceana County. Its present boundaries were set in 1866, when parts were split off to
            form new townships.
          </p>
          <p>
            Small family farms shaped the township's early years. Today it is a rural bedroom
            community, with small residential areas set among farmland and natural habitat along
            the Lake Michigan shore. The Township Board works to make sure development does not
            exceed what the land and its resources can support.
          </p>
          <p><Link to="/township-hall">See how the new hall was built</Link></p>
        </section>

        <div className="stack">
          <section aria-labelledby="meeting-heading" className="card card--accent">
            <h2 id="meeting-heading" className="card__title">Next Board meeting</h2>
            <p className="big-date">
              <time dateTime={meeting.toISOString()}>{formatLongDate(meeting)}</time>
              <br />
              7:00 p.m.
            </p>
            <p>
              {township.hall.name}, {township.hall.street}, {township.hall.city}. Meetings are
              open to the public and held on the second Monday of each month.
            </p>
            <p><Link to="/government">Board meetings and minutes</Link></p>
          </section>

          <section aria-labelledby="news-heading" className="card card--news">
            <h2 id="news-heading" className="card__title">Latest news</h2>
            <NewsList limit={3} headingLevel={3} />
            <p><Link to="/news">All news<span className="visually-hidden"> articles</span></Link></p>
          </section>
        </div>
      </div>

      <section aria-labelledby="tasks-heading" className="section">
        <h2 id="tasks-heading">How can we help you today?</h2>
        <ul className="task-grid">
          {tasks.map((t) => (
            <li key={t.to}>
              <Link to={t.to} className="task-card">
                <span className="task-card__title">{t.title}</span>
                <span className="task-card__text">{t.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
