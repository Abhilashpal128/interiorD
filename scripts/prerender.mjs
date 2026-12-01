import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = process.cwd();
const distDir = resolve(root, 'dist');
const ssrDir = resolve(root, 'dist-ssr');

function escapeAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function replaceOrInject(html, pattern, replacement) {
  if (pattern.test(html)) return html.replace(pattern, replacement);
  return html.replace('</head>', `  ${replacement}\n  </head>`);
}

function applySeoToHtml(template, appHtml, seo) {
  let out = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  if (!seo) return out;

  out = replaceOrInject(out, /<title>[\s\S]*?<\/title>/, `<title>${escapeText(seo.title)}</title>`);
  out = replaceOrInject(
    out,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`,
  );
  out = replaceOrInject(
    out,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${escapeAttr(seo.robots)}" />`,
  );
  out = replaceOrInject(
    out,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeAttr(seo.url)}" />`,
  );
  out = replaceOrInject(
    out,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`,
  );
  out = replaceOrInject(
    out,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
  );
  out = replaceOrInject(
    out,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(seo.url)}" />`,
  );
  if (seo.image) {
    out = replaceOrInject(
      out,
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:image" content="${escapeAttr(seo.image)}" />`,
    );
    out = replaceOrInject(
      out,
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:image" content="${escapeAttr(seo.image)}" />`,
    );
  }
  out = replaceOrInject(
    out,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`,
  );
  out = replaceOrInject(
    out,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
  );

  if (seo.jsonLd?.length) {
    const scripts = seo.jsonLd
      .map((item) => {
        const json = JSON.stringify(item).replace(/<\/script/gi, '<\\/script');
        return `<script type="application/ld+json" data-seo-jsonld="true">${json}</script>`;
      })
      .join('\n    ');
    out = out.replace('</head>', `    ${scripts}\n  </head>`);
  }

  return out;
}

async function run() {
  const template = readFileSync(resolve(distDir, 'index.html'), 'utf8');

  await build({
    root,
    mode: 'production',
    logLevel: 'silent',
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: 'dist-ssr',
      emptyOutDir: true,
    },
  });

  try {
    const entryUrl = pathToFileURL(resolve(ssrDir, 'entry-server.js')).href;
    const { render, prerenderRoutes } = await import(entryUrl);

    for (const route of prerenderRoutes) {
      const { html, seo } = render(route);
      const pageHtml = applySeoToHtml(template, html, seo);
      const filePath = route === '/' ? resolve(distDir, 'index.html') : resolve(distDir, `${route.slice(1)}.html`);
      mkdirSync(dirname(filePath), { recursive: true });
      writeFileSync(filePath, pageHtml, 'utf8');
    }

    const siteUrl = (process.env.SITE_URL || 'https://sndbuildsolutions.com').replace(/\/$/, '');
    const today = new Date().toISOString().slice(0, 10);
    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${prerenderRoutes
      .map((p) => {
        const priority = p === '/' ? '1.0' : p.startsWith('/services/') ? '0.9' : p.startsWith('/projects/') ? '0.8' : '0.3';
        return `  <url><loc>${siteUrl}${p}</loc><lastmod>${today}</lastmod><priority>${priority}</priority></url>`;
      })
      .join('\n')}\n</urlset>\n`;
    writeFileSync(resolve(root, 'public/sitemap.xml'), sitemapXml, 'utf8');
    writeFileSync(resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

    console.log(`Pre-rendered ${prerenderRoutes.length} SEO routes and updated sitemap.xml`);
  } finally {
    rmSync(ssrDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
