export function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hash = s => [...s].reduce((a,c)=>Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261);
export const f1 = n => n.toFixed(1);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- geometría del vaso (cono, más ancho arriba) ---------- */
const TOP = 92, BOT = 318, ICE = 106;            // borde, fondo y superficie del helado
const XL0 = 26, XR0 = 194, XL1 = 52, XR1 = 168;  // esquinas arriba / abajo
const lx = y => XL0 + (XL1 - XL0) * (y - TOP) / (BOT - TOP);
const rx = y => XR0 - (XR0 - XR1) * (y - TOP) / (BOT - TOP);

/* contorno cerrado y suave a partir de puntos */
export const smooth = pts => {
  const mid = (a, b) => [(a[0]+b[0])/2, (a[1]+b[1])/2], n = pts.length, m0 = mid(pts[n-1], pts[0]);
  let d = `M${f1(m0[0])} ${f1(m0[1])}`;
  pts.forEach((p, i) => { const m = mid(p, pts[(i+1) % n]); d += ` Q${f1(p[0])} ${f1(p[1])} ${f1(m[0])} ${f1(m[1])}`; });
  return d + "Z";
};
/* forma orgánica (trocito) alrededor de x,y */
const blob = (r, x, y, rad, k, sharp) => {
  const pts = Array.from({ length: k }, (_, i) => { const t = i / k * Math.PI * 2 + r(), q = rad * (.7 + r() * .45);
    return [x + Math.cos(t) * q, y + Math.sin(t) * q * .8]; });
  return sharp ? "M" + pts.map(p => f1(p[0]) + " " + f1(p[1])).join("L") + "Z" : smooth(pts);
};
const star = (x, y, s) => `M${f1(x)} ${f1(y-s)}L${f1(x+s*.22)} ${f1(y-s*.22)}L${f1(x+s)} ${f1(y)}L${f1(x+s*.22)} ${f1(y+s*.22)}L${f1(x)} ${f1(y+s)}L${f1(x-s*.22)} ${f1(y+s*.22)}L${f1(x-s)} ${f1(y)}L${f1(x-s*.22)} ${f1(y-s*.22)}Z`;

/* ---------- lo que va encima: chocolate, manía, anicillo o hawaiana ----------
   con su propia semilla, para que el vaso no cambie al elegir toppings */
const SPRINKLES = ["#FF6B8B", "#FFD447", "#5EC7F2", "#7BD389", "#B57BFF", "#FFFFFF"];
function toppings(f, uid, st){
  const r = rng(hash(f.key + "top"));
  // punto al azar sobre la cúpula de chocolate (más angosta arriba)
  const onDome = () => { const h = r(), y = TOP + 4 - h * 26, w = 74 * Math.sqrt(1 - h * h * .9); return [110 + (r() - .5) * 2 * w, y]; };
  let inside = "", dome = "";
  if (st.choco){
    let d = `M28 ${ICE}`;   // chorreados por dentro del vaso
    for (let x = 28; x < 192; x += 12){
      const y = ICE + 2 + r() * 3;
      d += r() < .5 ? `L${x + 2} ${f1(y)}Q${x + 3} ${f1(y + 18 + r() * 26)} ${x + 6} ${f1(y + 20 + r() * 22)}Q${x + 9} ${f1(y + 16)} ${x + 10} ${f1(y)}L${x + 12} ${f1(y)}`
                     : `Q${x + 6} ${f1(y + 4)} ${x + 12} ${f1(y)}`;
    }
    inside += `<path d="${d}L192 ${ICE - 12}L28 ${ICE - 12}Z" fill="url(#cc${uid})"/>`;
    dome += `<path d="M30 ${TOP + 3}C34 ${TOP - 16} 70 ${TOP - 27} 110 ${TOP - 28}C150 ${TOP - 27} 186 ${TOP - 16} 190 ${TOP + 3}Q110 ${TOP + 13} 30 ${TOP + 3}Z" fill="url(#cc${uid})"/>
    <path d="M50 ${TOP - 6}C62 ${TOP - 19} 84 ${TOP - 24} 106 ${TOP - 25}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="140" cy="${TOP - 18}" rx="7" ry="2.5" fill="#fff" opacity=".18"/>`;
  }
  if (st.mani) for (let i = 0; i < 26; i++){ const [x, y] = onDome(), a = (r() * 180) | 0;
    dome += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(2.8 + r() * 1.4)}" ry="${f1(1.8 + r() * .8)}" fill="#D9A562" stroke="#A8702F" stroke-width=".6" transform="rotate(${a} ${f1(x)} ${f1(y)})"/>`; }
  if (st.anis) for (let i = 0; i < 70; i++){ const [x, y] = onDome();
    dome += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.1 + r() * .6)}" fill="${SPRINKLES[i % SPRINKLES.length]}"/>`; }
  if (st.hawa){
    for (let i = 0; i < 40; i++){ const x = 44 + r() * 132, y = ICE - 4 + r() * 9;   // pepita molida
      inside += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.8 + r() * .8)}" fill="${["#B9A46A", "#8FA65A", "#D8C79A"][i % 3]}"/>`; }
    // rodaja de limón en el borde
    dome += `<g transform="translate(172 ${TOP - 4}) rotate(-18)"><circle r="20" fill="#E9F5C9"/><circle r="17" fill="#B8DC5C"/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M0 0L${f1(15 * Math.cos(i * Math.PI / 4))} ${f1(15 * Math.sin(i * Math.PI / 4))}" stroke="#E9F5C9" stroke-width="1.6"/>`).join("")}
      <circle r="2.5" fill="#E9F5C9"/></g>`;
  }
  const defs = st.choco ? `<linearGradient id="cc${uid}" x1="0" x2="1"><stop offset="0" stop-color="#7A4A2E"/><stop offset=".4" stop-color="#55301B"/><stop offset="1" stop-color="#2E170C"/></linearGradient>` : "";
  return { defs, inside, dome };
}

/* ---------- el vaso (SVG) ---------- */
export function cupSVG(f, uid, decorative = false, state = {}){
  const r = rng(hash(f.key)), id = s => s + uid;
  const body  = `M${XL0} ${TOP} L${XL1} ${BOT} Q110 ${BOT+7} ${XR1} ${BOT} L${XR0} ${TOP} Z`;
  const inner = `M${XL0+4} ${TOP+2} L${XL1+3} ${BOT-3} Q110 ${BOT+3} ${XR1-3} ${BOT-3} L${XR0-4} ${TOP+2} Z`;
  const pos = (m = 8) => { const y = ICE + 16 + r() * (BOT - ICE - 30), a = lx(y) + m, b = rx(y) - m; return [a + r() * (b - a), y]; };

  // superficie granizada: óvalo con borde irregular y grumos al frente
  const surf = [];
  for (let k = 0; k < 28; k++){ const t = k / 28 * Math.PI * 2, n = 1 + (r() - .5) * .07;
    surf.push([110 + Math.cos(t) * 80 * n, ICE + Math.sin(t) * 9 * (1 + (r() - .5) * .3)]); }
  let lumps = "";
  for (let k = 0; k < 16; k++){ const t = .1 + k / 15 * (Math.PI - .2), x = 110 + Math.cos(t) * 76, y = ICE + Math.sin(t) * 8 + 1;
    lumps += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.5 + r() * 3.5)}" fill="${f.j}"/>`; }

  // detalle por sabor: trocitos con volumen (cuerpo + brillo)
  let det = "";
  const piece = (x, y, rad, fill, k = 7, sharp = false, op = .85) =>
    `<path d="${blob(r, x, y, rad, k, sharp)}" fill="${fill}" opacity="${op}"/>` +
    (sharp ? "" : `<path d="${blob(r, x - rad * .25, y - rad * .3, rad * .4, 5)}" fill="#fff" opacity=".3"/>`);
  if (f.detail === "fruit") for (let i = 0; i < 17; i++){ const [x, y] = pos(); det += piece(x, y, 3.5 + r() * 4, f.bits[i % f.bits.length], 7, false, .6 + r() * .3); }
  if (f.detail === "nuts") for (let i = 0; i < 20; i++){
    const [x, y] = pos(), a = (r() * 180) | 0, c = f.bits[i % f.bits.length];
    det += `<g transform="rotate(${a} ${f1(x)} ${f1(y)})" opacity=".85"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(3.5 + r() * 2.5)}" ry="${f1(2.6 + r() * 1.4)}" fill="${c}"/><ellipse cx="${f1(x - 1)}" cy="${f1(y - 1)}" rx="1.6" ry="1" fill="#fff" opacity=".35"/></g>`;
  }
  if (f.detail === "cookie"){
    for (let i = 0; i < 15; i++){ const [x, y] = pos(); det += piece(x, y, 2.5 + r() * 4, f.bits[i % f.bits.length], 6, true, .75 + r() * .2); }
    for (let i = 0; i < 26; i++){ const [x, y] = pos(4); det += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.7 + r())}" fill="${f.bits[0]}" opacity=".5"/>`; }
  }
  if (f.detail === "flakes") for (let i = 0; i < 22; i++){
    const [x, y] = pos(), a = (r() * 180) | 0;
    det += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(3 + r() * 3.5)}" ry="${f1(1 + r() * .7)}" fill="#fff" stroke="${f.bits[0]}" stroke-width=".7" opacity=".9" transform="rotate(${a} ${f1(x)} ${f1(y)})"/>`;
  }
  if (f.detail === "swirl") for (let i = 0; i < 4; i++){
    const y = ICE + 34 + i * 50 + r() * 14, a = lx(y), b = rx(y), w = b - a;
    det += `<path d="M${f1(a)} ${f1(y)} C${f1(a+w*.3)} ${f1(y-16)} ${f1(a+w*.55)} ${f1(y+20)} ${f1(b)} ${f1(y+4)}" fill="none" stroke="${f.sp}" stroke-opacity=".28" stroke-width="${f1(4 + r() * 4)}" stroke-linecap="round"/>`;
  }

  // cristalitos de hielo
  let ice = "";
  const nDots = f.detail === "plain" ? 26 : 48;
  for (let i = 0; i < nDots; i++){ const [x, y] = pos(4);
    ice += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.5 + r() * 1.1)}" fill="#fff" opacity="${(.25 + r() * .4).toFixed(2)}"/>`; }
  for (let i = 0; i < 6; i++){ const [x, y] = pos(10); ice += `<path d="${star(x, y, 2 + r() * 2.5)}" fill="#fff" opacity=".85"/>`; }
  for (let i = 0; i < 9; i++){ const x = 50 + r() * 120, y = ICE - 3 + r() * 7; ice += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.7 + r())}" fill="#fff" opacity=".8"/>`; }

  // gotitas de condensación por fuera del vaso
  let dew = "";
  for (let i = 0; i < 16; i++){
    const y = ICE + 40 + r() * (BOT - ICE - 60), x = lx(y) + 10 + r() * (rx(y) - lx(y) - 20), s = 1 + r() * 1.8;
    dew += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(s)}" ry="${f1(s * 1.25)}" fill="#fff" fill-opacity=".22" stroke="#3A2540" stroke-opacity=".08" stroke-width=".5"/><circle cx="${f1(x - s * .35)}" cy="${f1(y - s * .45)}" r="${f1(s * .3)}" fill="#fff" opacity=".9"/>`;
  }

  const extras = toppings(f, uid, state);
  const lab = decorative ? `aria-hidden="true" focusable="false"` : `role="img" aria-label="Vaso de helado de ${esc(f.name)}"`;
  return `<svg class="cup" viewBox="0 -45 220 385" ${lab}>
  <defs>${extras.defs}
    <clipPath id="${id("c")}"><path d="${inner}"/></clipPath>
    <linearGradient id="${id("j")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f.j}"/><stop offset=".3" stop-color="${f.j}"/><stop offset="1" stop-color="${f.j2}"/></linearGradient>
    <linearGradient id="${id("v")}" x1="0" x2="1"><stop offset="0" stop-color="${f.sp}" stop-opacity=".3"/><stop offset=".22" stop-color="${f.sp}" stop-opacity="0"/><stop offset=".72" stop-color="${f.sp}" stop-opacity="0"/><stop offset="1" stop-color="${f.sp}" stop-opacity=".36"/></linearGradient>
    <radialGradient id="${id("t")}" cx=".42" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id("w")}" x1="0" x2="1"><stop offset="0" stop-color="#F6E6C6"/><stop offset=".45" stop-color="#EDD3A4"/><stop offset="1" stop-color="#CFA86E"/></linearGradient>
    <linearGradient id="${id("g")}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".16" stop-color="#fff" stop-opacity=".08"/><stop offset=".7" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".28"/></linearGradient>
    <linearGradient id="${id("h")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id("s")}"><stop offset="0" stop-color="#3A2540" stop-opacity=".28"/><stop offset="1" stop-color="#3A2540" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id("k")}"><stop offset="0" stop-color="${f.j2}" stop-opacity=".45"/><stop offset="1" stop-color="${f.j2}" stop-opacity="0"/></radialGradient>
    <filter id="${id("n")}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${hash(f.key) & 255}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.1 -.45"/></filter>
  </defs>
  <ellipse cx="112" cy="${BOT+10}" rx="80" ry="10" fill="url(#${id("s")})"/>
  <ellipse cx="124" cy="${BOT+12}" rx="56" ry="7" fill="url(#${id("k")})"/>
  <path d="M${XL0+2} ${TOP} A84 9 0 0 1 ${XR0-2} ${TOP}" fill="none" stroke="#3A2540" stroke-opacity=".12" stroke-width="1.2"/>
  <g transform="translate(118 ${ICE+4}) rotate(14)">
    <rect x="-8" y="-150" width="16" height="158" rx="5" fill="url(#${id("w")})"/>
    <path d="M-3 -146C-1 -110 -4 -70 -2 -10M3.5 -138C5 -100 2 -60 4 -6M-5.5 -120C-5 -90 -6 -50 -5 -20" fill="none" stroke="#B88A55" stroke-opacity=".3" stroke-width=".8"/>
    <rect x="4.5" y="-148" width="2" height="154" rx="1" fill="#fff" opacity=".28"/>
    <text transform="translate(3.4 -42) rotate(-90)" font-family="Fredoka,ui-rounded,'Arial Rounded MT Bold',sans-serif" font-size="9.5" font-weight="600" fill="#6E4C28" letter-spacing=".5">${esc(f.name)}</text>
  </g>
  <g clip-path="url(#${id("c")})">
    <rect x="0" y="${ICE}" width="220" height="${BOT-ICE+10}" fill="url(#${id("j")})"/>
    ${det}
    <rect x="0" y="${ICE}" width="220" height="${BOT-ICE+10}" filter="url(#${id("n")})" opacity=".55"/>
    <rect x="0" y="${ICE}" width="220" height="${BOT-ICE+10}" fill="url(#${id("v")})"/>
    ${lumps}
    <path d="${smooth(surf)}" fill="${f.j}"/>
    <path d="${smooth(surf)}" fill="url(#${id("t")})"/>
    <ellipse cx="119" cy="${ICE+2}" rx="11" ry="2.6" fill="${f.sp}" opacity=".22"/>
    ${ice}
    ${extras.inside}
    <path d="${inner}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>
  </g>
  <path d="${body}" fill="url(#${id("g")})" stroke="#fff" stroke-opacity=".85" stroke-width="1.6"/>
  <path d="${body}" fill="none" stroke="#3A2540" stroke-opacity=".14" stroke-width="1"/>
  ${dew}
  <path d="M${f1(lx(112)+6)} 112 L${f1(lx(112)+14)} 112 L${f1(lx(300)+11)} 300 L${f1(lx(300)+6)} 300 Z" fill="url(#${id("h")})"/>
  <path d="M${f1(rx(120)-9)} 120 L${f1(rx(280)-7)} 280" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/>
  ${extras.dome}
  <path d="M${XL0+2} ${TOP} A84 9 0 0 0 ${XR0-2} ${TOP}" fill="none" stroke="#3A2540" stroke-opacity=".14" stroke-width="1"/>
  <ellipse cx="110" cy="${TOP}" rx="84" ry="9" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="5.5"/>
  <ellipse cx="110" cy="${TOP+1.5}" rx="83" ry="8.5" fill="none" stroke="#3A2540" stroke-opacity=".08" stroke-width="1"/>
  <ellipse cx="110" cy="${TOP}" rx="87" ry="11" fill="none" stroke="#3A2540" stroke-opacity=".12" stroke-width="1"/>
  <ellipse cx="110" cy="${BOT+1}" rx="56" ry="4.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>
  <path d="${star(44, TOP+2, 6)}" fill="#fff" opacity=".9"/>
</svg>`;
}
