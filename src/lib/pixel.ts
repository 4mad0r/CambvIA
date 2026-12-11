/**
 * Meta (Facebook) Pixel. Solo se carga con consentimiento.
 * track()/trackCustom() son seguras aunque el pixel no esté cargado (no hacen nada).
 */
import { getConfig } from './config';
import { getConsent, onConsentChange } from './consent';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let loaded = false;

function loadPixel(pixelId: string): void {
  if (loaded) return;
  loaded = true;

  // Snippet oficial de Meta, tipado y sin minificar.
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq ??= fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  fbq('init', pixelId);
  fbq('track', 'PageView');
}

export function initPixel(): void {
  const { pixelId } = getConfig();
  if (!pixelId) return;

  if (getConsent() === 'granted') loadPixel(pixelId);
  onConsentChange((state) => {
    if (state === 'granted') loadPixel(pixelId);
    else if (loaded) window.location.reload(); // revocado: descarga el pixel
  });
}

/** Evento estándar: https://developers.facebook.com/docs/meta-pixel/reference#standard-events */
export function track(event: string, params?: Record<string, unknown>): void {
  window.fbq?.('track', event, params);
}

export function trackCustom(event: string, params?: Record<string, unknown>): void {
  window.fbq?.('trackCustom', event, params);
}
