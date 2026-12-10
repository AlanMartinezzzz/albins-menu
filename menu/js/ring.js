/* Matemática del coverflow de la portada (pura, sin DOM).
   pos es la posición continua: 0 = primer producto al centro, 2.5 = entre el 3.º y el 4.º. */

/* ancho de tarjeta: lo más grande que quepa en el escenario (alto h) sin pasar del 42 % del ancho.
   La tarjeta mide 1.38 de alto y la del centro crece 8 %: 1.38 × 1.08 ≈ 1.5 */
export const fitCard = (W, h) => Math.floor(Math.max(100, Math.min(270, W * .42, h / 1.5)));

/* distancia (con signo) de la tarjeta i al centro, dando la vuelta por el lado más corto */
export function offset(i, pos, n){
  const d = (((i - pos) % n) + n) % n;
  return d > n / 2 ? d - n : d;
}

/* qué tarjeta queda al centro */
export const activeIndex = (pos, n) => ((Math.round(pos) % n) + n) % n;

/* siguiente (dir 1) o anterior (dir -1), alineado a una tarjeta */
export const snapPos = (pos, dir) => Math.round(pos) + dir;

/* dónde va cada tarjeta: la del centro de frente; las demás giradas como portadas y hacia el fondo */
export function cover(d, c){
  const a = Math.abs(d), s = Math.sign(d), near = Math.min(a, 1);
  return {
    x: s * (near * c * .78 + Math.max(0, a - 1) * c * .42),
    z: -near * c * .55 - Math.max(0, a - 1) * c * .3,
    ry: -s * near * 52 || 0,   // sin -0 al centro
    scale: 1 + (1 - near) * .08,
    opacity: Math.min(1, Math.max(0, 3.2 - a)),
    zIndex: 100 - Math.round(a * 10)
  };
}
