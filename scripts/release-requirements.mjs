// Requisiti per pubblicare: dati in src/config/site.json e testi privacy in tutti i dizionari.
// `dictionaries` è un oggetto { it: {...}, en: {...}, ... } con il contenuto dei file in src/i18n/locales.
export function releaseRequirements(site, dictionaries = {}) {
  const missing = [];
  try {
    const url = new URL(site.url);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error();
  } catch { missing.push('site.json url: dominio definitivo HTTPS, senza percorsi o query'); }
  for (const [key, label] of Object.entries({ legalName: 'ragione sociale del titolare', address: 'indirizzo completo', privacyEmail: 'email privacy', vatId: 'partita IVA' })) {
    if (!site.business?.[key]?.trim()) missing.push(`site.json business.${key}: ${label}`);
  }
  if (site.business?.privacyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.business.privacyEmail)) missing.push('site.json business.privacyEmail: email non valida');
  if (!Object.keys(dictionaries).length) missing.push('dizionari: nessuna lingua fornita al controllo');
  for (const [lang, dictionary] of Object.entries(dictionaries)) {
    for (const key of ['retention', 'legalBasis', 'internationalTransfers']) {
      if (!dictionary.privacy?.details?.[key]?.trim()) missing.push(`${lang}.json privacy.details.${key}: da confermare con il titolare`);
    }
  }
  if (site.privacy?.approved !== true) missing.push('site.json privacy.approved: informativa completa da approvare');
  if (site.termsApproved !== true) missing.push('site.json termsApproved: condizioni di utilizzo/prenotazione da approvare');
  return missing;
}
