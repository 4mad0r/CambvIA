/**
 * Medición de Calendly con el Meta Pixel.
 * Los widgets se insertan con el código oficial de Calendly en los HTML:
 *  - Inline embed en index.html (#reservar)
 *  - Popup en el botón "Agenda demo" de la cabecera ([data-calendly-popup])
 * Aquí solo registramos lo que pasa en ellos como eventos del Pixel.
 */
import { track, trackCustom } from './pixel';

export function initCalendly(): void {
  document.addEventListener('click', (e) => {
    if ((e.target as Element | null)?.closest('[data-calendly-popup]')) trackCustom('CalendlyPopupOpen');
  });

  window.addEventListener('message', (e: MessageEvent) => {
    if (e.origin !== 'https://calendly.com') return;
    const name = (e.data as { event?: unknown } | null)?.event;
    if (name === 'calendly.date_and_time_selected') trackCustom('CalendlyDateSelected');
    if (name === 'calendly.event_scheduled') track('Schedule'); // conversión principal
  });
}
