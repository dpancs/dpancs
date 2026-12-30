import { createContext, createElement, useContext, useEffect } from 'react';

// Single source of truth for site-wide SEO values.
export const SITE = {
  name: 'Deep Pancholi',
  url: 'https://deepintheai.com',
  author: 'Deep Pancholi',
  image: 'https://deepintheai.com/og-image.jpg',
  imageWidth: '1200',
  imageHeight: '630',
  imageAlt: 'Deep Pancholi — Senior Software Engineering Manager',
  twitterHandle: '@DPancs',
  locale: 'en_US',
  description:
    'Personal essays, practical engineering notes, and observations about technology, phones, travel, food, and life by Deep Pancholi.',
};

const SeoContext = createContext(null);

export function SeoProvider({ collector, children }) {
  return createElement(SeoContext.Provider, { value: collector }, children);
}

export function normalizePath(path = '/') {
  const cleaned = `/${String(path).split('?')[0].split('#')[0]}`.replace(/\/+/g, '/');
  if (cleaned === '/') return '/';
  return cleaned.endsWith('/') ? cleaned : `${cleaned}/`;
}

export function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return SITE.image;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE.url}${normalized}`;
}

// Trim descriptions to fit search result snippets cleanly at a word boundary.
export function toMetaDescription(text, maxLength = 158) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;

  const withoutEllipsis = normalized.replace(/[…]+$/u, '').trim();
  if (withoutEllipsis.length <= maxLength) return `${withoutEllipsis}…`;

  const slice = withoutEllipsis.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > 80 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,;:\-–—]+$/u, '').trim()}…`;
}

// "January 16, 2026" -> "2026-01-16" for schema.org date fields without timezone drift.
export function toIsoDate(humanDate) {
  const parsed = new Date(`${humanDate} UTC`);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date(humanDate);
    if (Number.isNaN(fallback.getTime())) return undefined;
    return fallback.toISOString().slice(0, 10);
  }
  return parsed.toISOString().slice(0, 10);
}

function setMetaByName(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setMetaByProperty(property, content) {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaByProperty(property) {
  const el = document.querySelector(`meta[property="${property}"]`);
  if (el) el.remove();
}

function setCanonical(href) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setJsonLd(data) {
  const selector = 'script[data-seo-jsonld="true"]';
  let el = document.querySelector(selector);
  if (!data) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.setAttribute('type', 'application/ld+json');
    el.setAttribute('data-seo-jsonld', 'true');
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function resolveSeo({
  title,
  description,
  path,
  type = 'website',
  publishedTime,
  modifiedTime,
  image,
  imageAlt,
  robots = 'index, follow',
  schema,
}) {
  const canonicalPath = normalizePath(path);
  const url = `${SITE.url}${canonicalPath}`;
  const resolvedImage = toAbsoluteUrl(image || SITE.image);
  const isDefaultImage = resolvedImage === SITE.image;
  return {
    title,
    description: toMetaDescription(description),
    path: canonicalPath,
    url,
    type,
    publishedTime,
    modifiedTime: modifiedTime || publishedTime,
    image: resolvedImage,
    imageWidth: isDefaultImage ? SITE.imageWidth : undefined,
    imageHeight: isDefaultImage ? SITE.imageHeight : undefined,
    imageAlt: imageAlt || (isDefaultImage ? SITE.imageAlt : title),
    robots,
    schema,
  };
}

// Sets title, description, robots, canonical, Open Graph / Twitter tags, and
// optional JSON-LD structured data for the current route. During SSR, records
// the resolved metadata into SeoProvider so static HTML matches the client.
export function useSeo(options) {
  const collector = useContext(SeoContext);
  const resolved = resolveSeo(options);

  if (collector) {
    collector.seo = resolved;
  }

  useEffect(() => {
    document.title = resolved.title;
    setMetaByName('description', resolved.description);
    setMetaByName('robots', resolved.robots);
    setCanonical(resolved.url);

    setMetaByProperty('og:title', resolved.title);
    setMetaByProperty('og:description', resolved.description);
    setMetaByProperty('og:type', resolved.type);
    setMetaByProperty('og:url', resolved.url);
    setMetaByProperty('og:image', resolved.image);
    setMetaByProperty('og:image:alt', resolved.imageAlt);
    setMetaByProperty('og:site_name', SITE.name);
    setMetaByProperty('og:locale', SITE.locale);

    if (resolved.imageWidth && resolved.imageHeight) {
      setMetaByProperty('og:image:width', resolved.imageWidth);
      setMetaByProperty('og:image:height', resolved.imageHeight);
    } else {
      removeMetaByProperty('og:image:width');
      removeMetaByProperty('og:image:height');
    }

    setMetaByName('twitter:card', 'summary_large_image');
    setMetaByName('twitter:site', SITE.twitterHandle);
    setMetaByName('twitter:creator', SITE.twitterHandle);
    setMetaByName('twitter:title', resolved.title);
    setMetaByName('twitter:description', resolved.description);
    setMetaByName('twitter:image', resolved.image);
    setMetaByName('twitter:image:alt', resolved.imageAlt);

    if (resolved.type === 'article' && resolved.publishedTime) {
      setMetaByProperty('article:published_time', resolved.publishedTime);
    } else {
      removeMetaByProperty('article:published_time');
    }

    if (resolved.type === 'article' && resolved.modifiedTime) {
      setMetaByProperty('article:modified_time', resolved.modifiedTime);
    } else {
      removeMetaByProperty('article:modified_time');
    }

    setJsonLd(resolved.schema);
  }, [
    resolved.title,
    resolved.description,
    resolved.url,
    resolved.type,
    resolved.publishedTime,
    resolved.modifiedTime,
    resolved.image,
    resolved.imageWidth,
    resolved.imageHeight,
    resolved.imageAlt,
    resolved.robots,
    resolved.schema,
  ]);
}
