// Dati pubblici del locale: unica fonte per telefono, orari e indirizzo.
// I dati legali (ragione sociale, P.IVA, privacy) sono invece in site.json.

export const businessName = 'Polentoteca Chalet Gabriele';

export const phone = {
  display: '031 963624',
  international: '+39 031 963624',
  // Prefisso internazionale obbligatorio: senza, chi chiama da una SIM estera non raggiunge il locale.
  href: 'tel:+39031963624',
};

export const location = {
  locality: 'Piano Rancio',
  city: 'Bellagio',
  province: 'CO',
  country: 'IT',
  altitude: '1012 m',
  distanceFromBellagio: '12 km',
  mapsQuery: 'Polentoteca Chalet Gabriele Piano Rancio Bellagio',
};

// Stati possibili: 'aperto' (pranzo e cena), 'solo-pranzo', 'chiuso'.
// Le etichette tradotte sono in contact.cards.hoursDays / hoursStates dei dizionari.
export const openingHours = [
  { day: 'Lunedì', state: 'solo-pranzo' },
  { day: 'Martedì', state: 'chiuso' },
  { day: 'Mercoledì', state: 'solo-pranzo' },
  { day: 'Giovedì', state: 'solo-pranzo' },
  { day: 'Venerdì', state: 'aperto' },
  { day: 'Sabato', state: 'aperto' },
  { day: 'Domenica', state: 'aperto' },
];

/** Raggruppa i giorni non aperti a pranzo e cena, es. [{ state: 'chiuso', days: ['Martedì'] }]. */
export function hoursExceptions() {
  const groups = [];
  for (const { day, state } of openingHours) {
    if (state === 'aperto') continue;
    const group = groups.find(g => g.state === state);
    if (group) group.days.push(day);
    else groups.push({ state, days: [day] });
  }
  return groups;
}
