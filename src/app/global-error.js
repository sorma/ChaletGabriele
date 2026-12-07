'use client';

import { phone } from '@/config/business';

export default function GlobalError({ reset }) {
  return <html lang="it"><body>
    <h1>Pagina temporaneamente non disponibile / Page temporarily unavailable</h1>
    <button type="button" onClick={reset}>Riprova / Retry</button>
    <a href={phone.href}>{phone.international}</a>
  </body></html>;
}
