import site from '../config/site.json' with { type: 'json' };
import { locales } from '../i18n/config.js';
import { businessName, phone, location } from '../config/business.js';
export { publicPaths } from '../config/routes.js';

export { site };
export function siteUrl() {
  if (!site.url) return null;
  let url;
  try { url = new URL(site.url); } catch {
    throw new Error(`site.url non valido ("${site.url}"): deve iniziare con https://, es. https://www.esempio.it`);
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('site.url deve essere un dominio HTTPS senza percorso, query o credenziali.');
  }
  return url.origin;
}
// Immagine di anteprima per social e app di messaggistica (percorso relativo a site.url).
export const shareImage = { url: '/images/vista.webp', width: 3000, height: 1688 };

export function pageMetadata(lang, path, title, description) {
  const base = siteUrl();
  return {
    title: path === '' ? { absolute: title } : title, description,
    ...(base ? {
      alternates: {
        canonical: `${base}/${lang}${path}`,
        languages: Object.fromEntries([...locales.map(locale => [locale, `${base}/${locale}${path}`]), ['x-default', `${base}/it${path}`]]),
      },
      openGraph: { title, description, url: `${base}/${lang}${path}`, siteName: businessName, type: 'website', locale: lang, images: [{ ...shareImage, alt: businessName }] },
      twitter: { card: 'summary_large_image', title, description, images: [shareImage.url] },
    } : {}),
  };
}

/** Dati strutturati schema.org per la home (scheda ristorante nei risultati di ricerca). */
export function restaurantJsonLd(lang, description) {
  const base = siteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: businessName,
    description,
    telephone: phone.international,
    servesCuisine: ['Italian', 'Polenta'],
    acceptsReservations: 'True',
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.business.address || location.locality,
      addressLocality: location.city,
      addressRegion: location.province,
      addressCountry: location.country,
    },
    inLanguage: lang,
    ...(base ? { url: `${base}/${lang}`, image: `${base}${shareImage.url}` } : {}),
  };
}
