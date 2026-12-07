import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { releaseRequirements } from '../scripts/release-requirements.mjs';

const valid = {
  url: 'https://example.com',
  business: { legalName: 'Test', address: 'Test address', privacyEmail: 'privacy@example.com', vatId: '12345678901' },
  privacy: { approved: true },
  termsApproved: true,
};
const details = { retention: 'Confirmed', legalBasis: 'Confirmed', internationalTransfers: 'Confirmed' };
const dictionaries = { it: { privacy: { details } }, en: { privacy: { details } } };
test('release requires real configuration and approved documents', () => {
  assert.deepEqual(releaseRequirements(valid, dictionaries), []);
  assert.ok(releaseRequirements({}, {}).length >= 8);
  assert.ok(releaseRequirements({ ...valid, privacy: { approved: false } }, dictionaries).some(item => item.includes('approved')));
});
test('privacy details must be filled in every language', () => {
  const missingEnglish = { ...dictionaries, en: { privacy: { details: { ...details, retention: ' ' } } } };
  assert.deepEqual(releaseRequirements(valid, missingEnglish), ['en.json privacy.details.retention: da confermare con il titolare']);
  assert.ok(releaseRequirements(valid).some(item => item.startsWith('dizionari')));
});
test('invalid domains and privacy email are rejected', () => {
  for (const url of ['http://example.com', 'https://example.com/path', 'https://example.com?x=1', 'https://user:password@example.com']) {
    assert.ok(releaseRequirements({ ...valid, url }, dictionaries).some(item => item.includes(' url:')));
  }
  assert.ok(releaseRequirements({ ...valid, business: { ...valid.business, privacyEmail: 'not-an-email' } }, dictionaries).length);
});
function keys(value, prefix = '') {
  return Object.entries(value).flatMap(([key, item]) => item && typeof item === 'object' && !Array.isArray(item) ? keys(item, `${prefix}${key}.`) : [`${prefix}${key}`]).sort();
}
test('all dictionaries keep the same translation keys', () => {
  const dictionaries = ['it', 'en', 'es', 'de'].map(lang => JSON.parse(readFileSync(new URL(`../src/i18n/locales/${lang}.json`, import.meta.url), 'utf8')));
  for (const dictionary of dictionaries) assert.deepEqual(keys(dictionary), keys(dictionaries[0]));
});
