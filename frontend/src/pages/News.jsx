import Page from '../components/Page.jsx';
import NewsList from '../components/NewsList.jsx';

export default function News() {
  return (
    <Page title="News" lead="Announcements from the Claybanks Township Board.">
      <NewsList headingLevel={2} />
    </Page>
  );
}
