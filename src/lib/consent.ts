/**
 * Consentimiento de cookies (RGPD / LSSI).
 * Guarda la decisión en localStorage y avisa al resto de la página con un evento.
 */
export type ConsentState = 'granted' | 'denied';

const STORAGE_KEY = 'cambvia-consent-v1';
const CONSENT_EVENT = 'consent:change';

export function getConsent(): ConsentState | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(state: ConsentState): void {
  try {
    localStorage.setItem(STORAGE_KEY, state);
  } catch {
    /* almacenamiento bloqueado: la decisión vale solo para esta visita */
  }
  window.dispatchEvent(new CustomEvent<ConsentState>(CONSENT_EVENT, { detail: state }));
}

export function onConsentChange(callback: (state: ConsentState) => void): void {
  window.addEventListener(CONSENT_EVENT, (e) => callback((e as CustomEvent<ConsentState>).detail));
}

/** Banner: #cookie-banner con botones [data-consent]; se reabre con [data-cookie-settings]. */
export function initCookieBanner(): void {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  if (getConsent() === null) banner.hidden = false;

  banner.querySelectorAll<HTMLButtonElement>('[data-consent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setConsent(btn.dataset.consent === 'granted' ? 'granted' : 'denied');
      banner.hidden = true;
    });
  });

  document.addEventListener('click', (e) => {
    if ((e.target as Element | null)?.closest('[data-cookie-settings]')) {
      e.preventDefault();
      banner.hidden = false;
    }
  });
}
