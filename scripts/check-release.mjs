import { readFileSync } from 'node:fs';
import { releaseRequirements } from './release-requirements.mjs';
import { locales } from '../src/i18n/config.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const site = read('../src/config/site.json');
const dictionaries = Object.fromEntries(locales.map(lang => [lang, read(`../src/i18n/locales/${lang}.json`)]));
const missing = releaseRequirements(site, dictionaries);
if (missing.length) {
  console.error('Pubblicazione non pronta. Completare:\n' + missing.map(item => `- ${item}`).join('\n'));
  process.exitCode = 1;
} else console.log('Configurazione di pubblicazione completa.');
