/**
 * Configuración leída del <body> de cada página HTML, para poder cambiarla sin recompilar:
 *
 * <body data-pixel-id="123..." data-youtube-id="abc">
 */
export function getConfig() {
  const d = document.body.dataset;
  return {
    pixelId: d.pixelId?.trim() ?? '',
    youtubeId: d.youtubeId?.trim() ?? '',
  };
}
