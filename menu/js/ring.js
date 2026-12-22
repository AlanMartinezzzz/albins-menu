/* Matemática del carrusel de la portada (pura, sin DOM).
   pos es la posición continua: 0 = primer producto al centro, 2.5 = entre el 3.º y el 4.º. */

/* medida base c: la foto del centro mide 1.5c × 2c. Lo más grande que quepa en el escenario (alto h) dejando ver a las vecinas */
export const fitCard = (W, h) => Math.floor(Math.max(90, Math.min(260, W * .46, (h - 12) / 2)));

/* distancia (con signo) de la tarjeta i al centro, dando la vuelta por el lado más corto */
export function offset(i, pos, n){
  const d = (((i - pos) % n) + n) % n;
  return d > n / 2 ? d - n : d;
}

/* qué tarjeta queda al centro */
export const activeIndex = (pos, n) => ((Math.round(pos) % n) + n) % n;

/* siguiente (dir 1) o anterior (dir -1), alineado a una tarjeta */
export const snapPos = (pos, dir) => Math.round(pos) + dir;

/* dónde va cada producto en la barra: el del centro adelante y grande; los demás más chicos y un poco atrás, parejos */
export function cover(d, c){
  const a = Math.abs(d), s = Math.sign(d), near = Math.min(a, 1);
  return {
    x: s * (near * c * .9 + Math.max(0, a - 1) * c * .72),
    y: -near * c * .07 || 0,   // sin -0 al centro
    scale: 1 - near * .42,
    opacity: Math.min(1, Math.max(0, 3.5 - a)),
    zIndex: 100 - Math.round(a * 10)
  };
}
