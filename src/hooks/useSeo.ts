import { useEffect } from 'react';
import { company, seo } from '../config/site';
import { useSeoCollector, type ResolvedSeo } from '../context/SeoContext';

interface SeoOptions {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noindex?: boolean;
  jsonLd?: object | object[];
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Sets unique title/description/canonical/OG tags per page and optional JSON-LD. */
export function useSeo({ title, description, path = '/', image, noindex, jsonLd }: SeoOptions = {}) {
  const collector = useSeoCollector();
  const fullTitle = title ? `${title} | ${company.name}` : seo.defaultTitle;
  const desc = description ?? seo.defaultDescription;
  const baseUrl = company.siteUrl.replace(/\/$/, '');
  const normalizedPath = path === '/' ? '/' : path.replace(/\/$/, '');
  const url = `${baseUrl}${normalizedPath}`;
  const imageUrl = image ? new URL(image, `${baseUrl}/`).href : new URL(company.logoImage, `${baseUrl}/`).href;
  const robots = noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const items = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  const jsonKey = items.length ? JSON.stringify(items) : '';

  if (collector) {
    const payload: ResolvedSeo = { title: fullTitle, description: desc, url, image: imageUrl, robots, jsonLd: items };
    collector(payload);
  }

  useEffect(() => {
    document.title = fullTitle;
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', company.name);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', url);
    setMeta('meta[property="og:image"]', 'property', 'og:image', imageUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);
    setMeta('meta[name="robots"]', 'name', 'robots', robots);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((n) => n.remove());
    if (jsonKey) {
      for (const item of items) {
        const s = document.createElement('script');
        s.type = 'application/ld+json';
        s.dataset.seoJsonld = 'true';
        s.text = JSON.stringify(item);
        document.head.appendChild(s);
      }
    }
    return () => document.head.querySelectorAll('script[data-seo-jsonld]').forEach((n) => n.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullTitle, desc, url, imageUrl, robots, jsonKey]);
}
