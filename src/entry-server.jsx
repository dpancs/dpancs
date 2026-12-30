import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './App';
import { SeoProvider } from './seo';
import { posts } from './pages/Blog';

export { posts };

export function render(url) {
  const collector = { seo: null };
  const html = renderToString(
    <SeoProvider collector={collector}>
      <StaticRouter location={url}>
        <AppShell />
      </StaticRouter>
    </SeoProvider>,
  );

  return { html, seo: collector.seo };
}
