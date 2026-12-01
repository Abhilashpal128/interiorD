import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { SeoCollectorProvider, type ResolvedSeo } from './context/SeoContext';
import { services } from './data/services';
import { projects } from './data/projects';

export const prerenderRoutes = [
  '/',
  '/privacy',
  '/terms',
  ...services.map((s) => `/services/${s.id}`),
  ...projects.map((p) => `/projects/${p.slug}`),
];

export function render(url: string): { html: string; seo: ResolvedSeo | null } {
  let seo: ResolvedSeo | null = null;
  const html = renderToString(
    <SeoCollectorProvider onCollect={(data) => { seo = data; }}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </SeoCollectorProvider>,
  );
  return { html, seo };
}
