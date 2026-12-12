// Search and AI-search metadata for the showcase site. No runtime imports, so the root
// test suite (tests/site-seo.test.mjs) runs this file directly in Node.
import type { MetadataRoute } from 'next';

// The custom domain is the canonical host. The vercel.app address and the vivancedata.com
// twin still serve the site (store listings link to vercel.app), but search engines and AI
// assistants should index this one.
export const SITE_URL = 'https://tidyroll-legal.lscaturchio.xyz';
export const TITLE = 'Tidy Roll: swipe your camera roll clean, free and private';
export const DESCRIPTION =
  'A Tinder-style swipe deck for cleaning up your photos: right to keep, left to toss, 100% on your device. Free Android and iOS app, no ads, no tracking.';

/** Search and AI answer-engine crawlers, welcomed by name. */
export const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'Amzn-SearchBot',
  'MistralAI-User',
];

export function robots(): MetadataRoute.Robots {
  // Every page is public, so neither group has a Disallow line.
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: AI_CRAWLERS, allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

export function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ['', '/privacy', '/terms', '/support'].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
  }));
}

const PERSON = {
  '@type': 'Person',
  '@id': 'https://lscaturchio.xyz/#person',
  name: 'Lorenzo Scaturchio',
  url: 'https://lscaturchio.xyz',
  sameAs: ['https://github.com/gr8monk3ys', 'https://linkedin.com/in/lorenzo-scaturchio'],
};

/** schema.org JSON-LD for the home page. */
export function structuredData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#app`,
        name: 'Tidy Roll',
        description: DESCRIPTION,
        url: `${SITE_URL}/`,
        applicationCategory: 'UtilitiesApplication',
        // mobile/ ships Android and iOS; extension/ is a desktop Chrome extension.
        operatingSystem: 'Android, iOS, Chrome',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        license: 'https://www.gnu.org/licenses/gpl-3.0.html',
        creator: { '@id': PERSON['@id'] },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'Tidy Roll',
        url: `${SITE_URL}/`,
        publisher: { '@id': PERSON['@id'] },
      },
      PERSON,
    ] as Record<string, unknown>[],
  };
}
