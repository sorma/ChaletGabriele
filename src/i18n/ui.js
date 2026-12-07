import { phone } from '../config/business.js';

export const errorLabels = {
  it: { title: 'Pagina temporaneamente non disponibile', text: `Riprova tra poco oppure contattaci al numero ${phone.display}.`, retry: 'Riprova' },
  en: { title: 'Page temporarily unavailable', text: `Please try again shortly or call us on ${phone.international}.`, retry: 'Retry' },
  es: { title: 'Página temporalmente no disponible', text: `Vuelve a intentarlo o llámanos al ${phone.international}.`, retry: 'Reintentar' },
  de: { title: 'Seite vorübergehend nicht verfügbar', text: `Versuchen Sie es erneut oder rufen Sie uns unter ${phone.international} an.`, retry: 'Erneut versuchen' },
};

export const notFoundLabels = {
  it: { title: 'Pagina non trovata', text: 'La pagina che cerchi non esiste o è stata spostata.', home: 'Torna alla home' },
  en: { title: 'Page not found', text: 'The page you are looking for does not exist or has been moved.', home: 'Back to home' },
  es: { title: 'Página no encontrada', text: 'La página que buscas no existe o ha sido movida.', home: 'Volver al inicio' },
  de: { title: 'Seite nicht gefunden', text: 'Die gesuchte Seite existiert nicht oder wurde verschoben.', home: 'Zur Startseite' },
};
