// The showcase site's crawler files and JSON-LD. site/app/seo.ts has no runtime imports,
// so Node runs it directly (type stripping).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_URL, TITLE, DESCRIPTION, AI_CRAWLERS, robots, sitemap, structuredData,
} from '../site/app/seo.ts';

describe('site metadata', () => {
  test('the canonical host is the custom domain', () => {
    assert.equal(SITE_URL, 'https://tidyroll-legal.lscaturchio.xyz');
  });

  test('title and description fit search result snippets', () => {
    assert.ok(TITLE.length >= 50 && TITLE.length <= 60, `title is ${TITLE.length} chars`);
    assert.ok(DESCRIPTION.length >= 120 && DESCRIPTION.length <= 160, `description is ${DESCRIPTION.length} chars`);
  });
});

describe('robots.txt', () => {
  const { rules, sitemap: map } = robots();

  test('allows everyone, and names the AI search bots in their own group', () => {
    assert.deepEqual(rules.map((r) => r.userAgent), ['*', AI_CRAWLERS]);
    for (const rule of rules) assert.equal(rule.allow, '/');
    for (const bot of ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Bingbot']) {
      assert.ok(AI_CRAWLERS.includes(bot), bot);
    }
  });

  test('points at the sitemap', () => {
    assert.equal(map, `${SITE_URL}/sitemap.xml`);
  });
});

describe('sitemap.xml', () => {
  test('lists the home page and the three legal pages', () => {
    const entries = sitemap();
    assert.deepEqual(entries.map((e) => e.url), [
      SITE_URL, `${SITE_URL}/privacy`, `${SITE_URL}/terms`, `${SITE_URL}/support`,
    ]);
    for (const e of entries) assert.ok(e.lastModified);
  });
});

describe('JSON-LD', () => {
  const graph = structuredData()['@graph'];
  const app = graph.find((n) => n['@type'] === 'SoftwareApplication');

  test('describes the free app on the platforms the repo ships', () => {
    assert.equal(app.operatingSystem, 'Android, iOS, Chrome');
    assert.deepEqual(app.offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' });
    assert.equal(app.url, `${SITE_URL}/`);
  });

  test('credits Lorenzo through the shared Person entity', () => {
    assert.deepEqual(app.creator, { '@id': 'https://lscaturchio.xyz/#person' });
    assert.ok(graph.some((n) => n['@type'] === 'Person' && n['@id'] === 'https://lscaturchio.xyz/#person'));
  });

  test('carries no ratings or review counts', () => {
    assert.ok(!JSON.stringify(graph).includes('aggregateRating'));
  });
});
