/**
 * Vídeo del hero con "fachada": no carga YouTube hasta que el usuario pulsa play
 * (mejor velocidad y sin cookies de YouTube gracias a youtube-nocookie.com).
 */
import { getConfig } from './config';
import { trackCustom } from './pixel';

export function initVideo(): void {
  const videoId = getConfig().youtubeId;
  document.querySelectorAll<HTMLButtonElement>('[data-video]').forEach((btn) => {
    const id = btn.dataset.video || videoId;
    if (!id) return; // sin vídeo configurado se queda el placeholder

    const thumb = btn.querySelector<HTMLImageElement>('[data-video-thumb]');
    if (thumb) {
      // maxresdefault solo existe en vídeos de 720p o más; si falta, YouTube devuelve una imagen gris
      // de 120 px de ancho (o un error). En ese caso se usa hqdefault, que existe siempre.
      const fallback = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      const useFallback = () => {
        if (thumb.src !== fallback) thumb.src = fallback;
      };
      thumb.addEventListener('load', () => {
        if (thumb.naturalWidth <= 120) useFallback();
      });
      thumb.addEventListener('error', useFallback);
      thumb.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
      thumb.hidden = false;
    }

    btn.addEventListener(
      'click',
      () => {
        trackCustom('VideoPlay');
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
        iframe.title = btn.getAttribute('aria-label') ?? 'Vídeo';
        iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        iframe.allowFullscreen = true;
        iframe.className = 'absolute inset-0 size-full';
        btn.replaceWith(iframe);
      },
      { once: true },
    );
  });
}
