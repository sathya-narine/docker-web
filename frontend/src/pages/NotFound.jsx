import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';

export default function NotFound() {
  return (
    <Page title="Page not found">
      <div className="prose">
        <p>Sorry, we couldn't find that page. It may have moved or no longer exists.</p>
        <ul>
          <li><Link to="/">Go to the home page</Link></li>
          <li><Link to="/contact">Contact the township</Link></li>
        </ul>
      </div>
    </Page>
  );
}
