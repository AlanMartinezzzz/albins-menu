/* curva del corte (tiempo normalizado, fracción cubierta) */
const K = [[0,0],[.031,.006],[.134,.012],[.206,.023],[.278,.047],[.34,.07],[.412,.105],[.485,.158],[.546,.246],[.583,.55],[.62,.825],[.69,.9],[.79,.94],[.85,.956],[.93,.975],[1,1]];
export function covered(t){
  for (let i=0;i<K.length-1;i++){
    const [t0,c0]=K[i],[t1,c1]=K[i+1];
    if (t <= t1){ let u=(t-t0)/(t1-t0); u=u*u*(3-2*u); return c0+(c1-c0)*u; }
  }
  return 1;
}

/* desplazamiento restante de la diapositiva entrante: 1 hasta t=.5, 0 desde t=.92 */
export function incomingDecay(t){
  const p = Math.min(1, Math.max(0, (t - .5) / .42));
  return (1-p)*(1-p);
}

/* tamaño del título: cabe en maxW (tinta medida a 100px), con tope */
export function titleSize(inkWidthAt100, maxW, cap){
  return Math.min(cap, 100*maxW/Math.max(1, inkWidthAt100));
}
