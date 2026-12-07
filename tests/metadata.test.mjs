import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { site, siteUrl, pageMetadata, publicPaths, restaurantJsonLd } from '../src/lib/site.js';
import { phone, openingHours, hoursExceptions } from '../src/config/business.js';

test('metadata never invents a domain when site configuration is incomplete', () => {
  const previous = site.url;
  try {
    site.url = '';
    assert.equal(siteUrl(), null);
    assert.equal(pageMetadata('it', '/menu', 'Menu', 'Description').alternates, undefined);
    assert.deepEqual(pageMetadata('it', '', 'Chalet', 'Description').title, { absolute: 'Chalet' });
  } finally { site.url = previous; }
});
test('canonical and hreflang use the configured domain and matching page', () => {
  const previous = site.url;
  try {
    site.url = 'https://example.com/';
    const metadata = pageMetadata('de', '/menu', 'Speisekarte', 'Description');
    assert.equal(metadata.alternates.canonical, 'https://example.com/de/menu');
    assert.equal(metadata.alternates.languages.en, 'https://example.com/en/menu');
    assert.equal(metadata.alternates.languages['x-default'], 'https://example.com/it/menu');
    assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
  } finally { site.url = previous; }
});
test('unfinished pages are excluded from public sitemap paths', () => {
  assert.ok(!publicPaths.includes('/news') && !publicPaths.includes('/webcam'));
  assert.ok(publicPaths.includes('/menu') && publicPaths.includes('/contatti'));
});
test('share image and structured data use the configured domain', () => {
  const previous = site.url;
  try {
    site.url = 'https://example.com/';
    const metadata = pageMetadata('en', '', 'Chalet', 'Description');
    assert.ok(metadata.openGraph.images[0].url.startsWith('/images/'));
    assert.equal(metadata.twitter.card, 'summary_large_image');
    const jsonLd = restaurantJsonLd('en', 'Description');
    assert.equal(jsonLd['@type'], 'Restaurant');
    assert.equal(jsonLd.url, 'https://example.com/en');
    assert.ok(jsonLd.image.startsWith('https://example.com/images/'));
    site.url = '';
    assert.equal(restaurantJsonLd('it', 'x').url, undefined);
  } finally { site.url = previous; }
});
test('phone links always carry the international prefix', () => {
  assert.match(phone.href, /^tel:\+39\d+$/);
});
test('opening hours cover the whole week with known states', () => {
  assert.equal(openingHours.length, 7);
  assert.ok(openingHours.every(({ state }) => ['aperto', 'solo-pranzo', 'chiuso'].includes(state)));
  const exceptions = hoursExceptions();
  assert.ok(exceptions.every(group => group.state !== 'aperto' && group.days.length));
});
test('dictionaries contain no corrupted characters', () => {
  for (const lang of ['it', 'en', 'es', 'de']) {
    const raw = readFileSync(new URL(`../src/i18n/locales/${lang}.json`, import.meta.url), 'utf8');
    assert.ok(!/\p{L}\?\p{L}|\s\?\s|�/u.test(raw), `Caratteri corrotti in ${lang}.json`);
  }
});
test('a domain without https:// produces a clear error', () => {
  const previous = site.url;
  try {
    site.url = 'example.com';
    assert.throws(() => siteUrl(), /deve iniziare con https:\/\//);
  } finally { site.url = previous; }
});
