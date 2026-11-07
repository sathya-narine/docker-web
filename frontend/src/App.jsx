import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Government from './pages/Government.jsx';
import Elections from './pages/Elections.jsx';
import Taxes from './pages/Taxes.jsx';
import Park from './pages/Park.jsx';
import Cemeteries from './pages/Cemeteries.jsx';
import News from './pages/News.jsx';
import NewsArticle from './pages/NewsArticle.jsx';
import Contact from './pages/Contact.jsx';
import TownshipHall from './pages/TownshipHall.jsx';
import Accessibility from './pages/Accessibility.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="government" element={<Government />} />
        <Route path="elections" element={<Elections />} />
        <Route path="taxes" element={<Taxes />} />
        <Route path="park" element={<Park />} />
        <Route path="cemeteries" element={<Cemeteries />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<NewsArticle />} />
        <Route path="township-hall" element={<TownshipHall />} />
        <Route path="contact" element={<Contact />} />
        <Route path="accessibility" element={<Accessibility />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
