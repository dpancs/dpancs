import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const publicDir = path.join(rootDir, 'public');

const SITE_URL = 'https://deepintheai.com';
const SITE_NAME = 'Deep Pancholi';
const SITE_DESCRIPTION =
  'Personal essays, practical engineering notes, and observations about technology, phones, travel, food, and life by Deep Pancholi.';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(humanDate) {
  const parsed = new Date(`${humanDate} UTC`);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date(humanDate);
    if (Number.isNaN(fallback.getTime())) return undefined;
    return fallback.toISOString().slice(0, 10);
  }
  return parsed.toISOString().slice(0, 10);
}

function buildHeadTags(seo) {
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots || 'index, follow')}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.url)}" />`,
    `<meta property="og:type" content="${escapeHtml(seo.type)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    '<meta property="og:locale" content="en_US" />',
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.url)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.imageAlt)}" />`,
  ];

  if (seo.imageWidth && seo.imageHeight) {
    tags.push(`<meta property="og:image:width" content="${escapeHtml(seo.imageWidth)}" />`);
    tags.push(`<meta property="og:image:height" content="${escapeHtml(seo.imageHeight)}" />`);
  }

  tags.push(
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:site" content="@DPancs" />',
    '<meta name="twitter:creator" content="@DPancs" />',
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(seo.imageAlt)}" />`,
  );

  if (seo.type === 'article' && seo.publishedTime) {
    tags.push(`<meta property="article:published_time" content="${escapeHtml(seo.publishedTime)}" />`);
  }
  if (seo.type === 'article' && seo.modifiedTime) {
    tags.push(`<meta property="article:modified_time" content="${escapeHtml(seo.modifiedTime)}" />`);
  }

  if (seo.schema) {
    const jsonLd = JSON.stringify(seo.schema).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json" data-seo-jsonld="true">${jsonLd}</script>`);
  }

  return tags.map((tag) => `    ${tag}`).join('\n');
}

function stripDefaultSeoTags(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="(?:description|robots|twitter:[^"]+)"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="(?:og:[^"]+|article:[^"]+)"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
}

function injectRouteHtml(template, routeHtml, seo) {
  let output = stripDefaultSeoTags(template);
  output = output.replace('</head>', `${buildHeadTags(seo)}\n  </head>`);
  output = output.replace('<div id="root"></div>', `<div id="root">${routeHtml}</div>`);
  return output;
}

function buildSitemapXml(posts) {
  const latestPostDate = toIsoDate(posts[0]?.date) || new Date().toISOString().slice(0, 10);
  const coreRoutes = [
    { path: '/', lastmod: latestPostDate, changefreq: 'weekly', priority: '1.0' },
    { path: '/blog/', lastmod: latestPostDate, changefreq: 'weekly', priority: '0.9' },
    { path: '/resume/', lastmod: latestPostDate, changefreq: 'monthly', priority: '0.8' },
    { path: '/utilities/', lastmod: latestPostDate, changefreq: 'monthly', priority: '0.6' },
    { path: '/contact/', lastmod: latestPostDate, changefreq: 'yearly', priority: '0.5' },
  ];

  const urls = [
    ...coreRoutes.map((route) => ({
      loc: `${SITE_URL}${route.path}`,
      lastmod: route.lastmod,
      changefreq: route.changefreq,
      priority: route.priority,
    })),
    ...posts.map((post) => ({
      loc: `${SITE_URL}/blog/${post.slug}/`,
      lastmod: toIsoDate(post.date) || latestPostDate,
      changefreq: 'yearly',
      priority: post.date.includes('2026') || post.date.includes('2021') || post.date.includes('2020') ? '0.7' : '0.6',
    })),
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${escapeXml(u.changefreq)}</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Auto-generated from src/pages/Blog.jsx during yarn build. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function buildRssXml(posts) {
  const latestPost = posts[0];
  const lastBuildDate = latestPost ? new Date(`${latestPost.date} UTC`).toUTCString() : new Date().toUTCString();
  const items = posts
    .slice(0, 25)
    .map((post) => {
      const link = `${SITE_URL}/blog/${post.slug}/`;
      const pubDate = new Date(`${post.date} UTC`).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${SITE_NAME} — Blog`)}</title>
    <link>${escapeXml(`${SITE_URL}/blog/`)}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

async function main() {
  try {
    const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    const entryCandidate = ['entry-server.mjs', 'entry-server.js']
      .map((name) => path.join(ssrDir, name))
      .find((filePath) => fs.existsSync(filePath));
    if (!entryCandidate) {
      throw new Error(`Could not find SSR entry bundle in ${ssrDir}`);
    }
    const serverEntryUrl = pathToFileURL(entryCandidate).href;
    const { render, posts } = await import(serverEntryUrl);

    const routes = [
      '/',
      '/resume/',
      '/blog/',
      '/utilities/',
      '/contact/',
      ...posts.map((post) => `/blog/${post.slug}/`),
    ];

    for (const route of routes) {
      const { html, seo } = render(route);
      if (!seo) {
        throw new Error(`No SEO metadata collected for route ${route}`);
      }
      const rendered = injectRouteHtml(template, html, seo);
      const outputDir = route === '/' ? distDir : path.join(distDir, route.slice(1));
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(path.join(outputDir, 'index.html'), rendered, 'utf8');
    }

    const sitemapXml = buildSitemapXml(posts);
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

    const rssXml = buildRssXml(posts);
    fs.writeFileSync(path.join(distDir, 'rss.xml'), rssXml, 'utf8');

    console.log(`Prerendered ${routes.length} routes, sitemap.xml, and rss.xml.`);
  } finally {
    fs.rmSync(ssrDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
