/**
 * Las fotos de producto y de portada se publican en dos tamaños (ver `scripts/optimize-images.mjs`):
 * `<nombre>.jpg` (hasta 1200 px de ancho) y `<nombre>-sm.jpg` (hasta 480 px de ancho). Los JSON guardan la grande.
 */
const LARGE_WIDTH = 1200;
const SMALL_WIDTH = 480;

/** Ruta de la versión pequeña; si la foto no es de las generadas, devuelve la misma ruta. */
export function smallImage(url: string): string {
  return url.endsWith('.jpg') ? url.replace(/\.jpg$/, '-sm.jpg') : url;
}

/** `srcset` con los dos tamaños, o `null` si la foto no tiene versión pequeña. */
export function imageSrcset(url: string): string | null {
  const small = smallImage(url);
  return small === url ? null : `${small} ${SMALL_WIDTH}w, ${url} ${LARGE_WIDTH}w`;
}
