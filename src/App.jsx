import './App.css';
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Resume from './pages/Resume';
import Contact from './pages/Contact';
import Utilities from './pages/Utilities';
import Blog from './pages/Blog';
import Footer from './components/Footer';
import { useSeo } from './seo';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function NotFound() {
  const { pathname } = useLocation();
  useSeo({
    title: 'Page not found | Deep Pancholi',
    description: 'The requested page could not be found on deepintheai.com.',
    path: pathname,
    robots: 'noindex, follow',
  });

  return (
    <main className="blog-post-page">
      <p className="resume-eyebrow">404</p>
      <h1>That page does not exist.</h1>
      <p>
        Head back to the <Link className="back-link" to="/">homepage</Link> or browse the{' '}
        <Link className="back-link" to="/blog/">blog archive</Link>.
      </p>
    </main>
  );
}

export function AppShell() {
  return (
    <div className="App">
      <ScrollToTop />
      <header className="App-header">
        <nav className="App-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/resume/">Resume</NavLink>
          <NavLink to="/blog/">Blog</NavLink>
          <NavLink to="/utilities/">Utilities</NavLink>
          <NavLink to="/contact/">Contact</NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/utilities" element={<Utilities />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<Blog />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}

export default App;
