// Generado desde menu/js y promo/promo.js para abrir las piezas sin servidor. No editar a mano.
const M = {};
// ---- menu/js/config.js
M['config'] = (() => {
/* =========================================================
   CONFIGURACIÓN — cambia aquí el nombre, precios y sabores
   ========================================================= */
const CONFIG = {
  brand: "Albin's",
  about: "Somos un pequeño emprendimiento de smooths y helados de fruta. Licuamos cada vaso al momento con fruta, hielo y mucho cariño, para que tengas algo fresco y rico a buen precio.",
  prices: { base: 4.00, choco: 4.50, topping: 5.00, hawaiana: 5.00 },  // solo · con chocolate · con chocolate + manía o anicillo · hawaiana (vaso completo)
  chocoPrices: { base: 5.00, extra: 0.50 },  // chocos: ya traen chocolate · + manía o anicillo
  order: ""   // cómo pedir (WhatsApp, en persona…): pendiente; vacío = no se muestra
};

/* s = fondo pastel · k = tinta · j/j2 = helado arriba/abajo · sp = vetas y volumen
   detail = fruit | nuts | cookie | flakes | swirl | plain · bits = colores de trocitos
   hawaiana = admite el extra Hawaiana (limón y pepita) */
const FLAVORS = [
  { key:"fresa",     name:"Fresa",     s:"#FFD6E0", k:"#5E1A30", j:"#F5A3B5", j2:"#DD6683", sp:"#B23A58",
    detail:"fruit",  bits:["#C42F4E","#E2506E","#A8203F"],
    note:"Fresa · Dulce · Refrescante", copy:"Fresas licuadas con hielo, con trocitos de fruta que se sienten en cada sorbo. El clásico que nunca falla." },
  { key:"oreo",      name:"Oreo",      s:"#E6E0EE", k:"#2F2A38", j:"#E9E5EC", j2:"#BDB4C3", sp:"#6F6577",
    detail:"cookie", bits:["#2B2630","#3D3542","#1F1B22"],
    note:"Galleta · Crema · Cacao", copy:"Base cremosa con galleta Oreo triturada: suave, dulce y con pedacitos crujientes de galleta negra." },
  { key:"vainilla",  name:"Vainilla",  s:"#FFF3C4", k:"#54400F", j:"#FFF2CF", j2:"#EDD28E", sp:"#C9A85A",
    detail:"plain",  bits:[],
    note:"Vainilla · Suave · Dulce", copy:"Vainilla suave y cremosa, perfecta sola o con chocolate y anicillo encima." },
  { key:"coco",      name:"Coco",      s:"#E3F0FA", k:"#1F3D57", j:"#FAF8F3", j2:"#D5E2EC", sp:"#8DAAC2",
    detail:"flakes", bits:["#BFDDF2"],
    note:"Coco · Cremoso · Tropical", copy:"Coco cremoso con hojuelas suaves, sabor a playa y vacaciones en un solo vaso." },
  { key:"pina",      name:"Piña",      hawaiana:true, s:"#FFF0B3", k:"#574200", j:"#FFE89A", j2:"#F6CF55", sp:"#D9A520",
    detail:"fruit",  bits:["#F2B300","#FFD447","#E39E00"],
    note:"Piña · Tropical · Jugosa", copy:"Piña dulce y jugosa licuada con hielo, refrescante y con su toque ácido natural." },
  { key:"frutas",    name:"Frutas",    s:"#FFDAD1", k:"#621F16", j:"#FFB4A3", j2:"#EF7F6C", sp:"#C2483A",
    detail:"fruit",  bits:["#D63A55","#F2B300","#F2871C","#7A3C8C","#4FAE5C"],
    note:"Mixto · Tropical · Frutal", copy:"Una mezcla de frutas de temporada: fresa, piña, mango y más. Cada vaso es una fiesta." },
  { key:"moca",      name:"Moca",      s:"#F1E3D5", k:"#4A2E1C", j:"#E8D1BA", j2:"#C9A283", sp:"#8E6247",
    detail:"swirl",  bits:[],
    note:"Café · Cacao · Cremoso", copy:"Café con un toque de chocolate, frío y cremoso. Para los que necesitan energía con sabor." },
  { key:"chocolate", name:"Chocolate", s:"#ECDCD2", k:"#3E2116", j:"#C79E88", j2:"#946655", sp:"#5E3628",
    detail:"swirl",  bits:[],
    note:"Cacao · Intenso · Cremoso", copy:"Chocolate intenso y cremoso. Si le agregas manía queda como un chocobanano en vaso." },
  { key:"mango",     name:"Mango",     hawaiana:true, s:"#FFE0CC", k:"#663008", j:"#FFCC8F", j2:"#F8A452", sp:"#D27A22",
    detail:"fruit",  bits:["#F2871C","#FFB040","#E06F0A"],
    note:"Mango · Maduro · Dulce", copy:"Mango maduro, espeso y dulcísimo. Sabe a mango recién cortado." },
  { key:"mora",      name:"Mora",      s:"#ECDDF4", k:"#3F1A4A", j:"#C48BC2", j2:"#874486", sp:"#55204F",
    detail:"fruit",  bits:["#3B1240","#5A1F5E","#7A2E73"],
    note:"Mora · Silvestre · Ácida", copy:"Moras licuadas con su color profundo y un sabor entre dulce y ácido que refresca." },
  { key:"mania",     name:"Manía",     s:"#F6E7D3", k:"#4D3015", j:"#EBD3AE", j2:"#CFA673", sp:"#9A6A35",
    detail:"nuts",   bits:["#C48A4A","#D9A562","#A8702F"],
    note:"", copy:"",   // descripción pendiente
    photo:"" }          // foto real (ej. "img/mania.webp", recortada sin fondo); vacío = dibujo
];

/* Chocos: fruta (o pan) en palito, bañada en chocolate.
   shape = forma del dibujo · c/c2 = color de la fruta (claro/oscuro) */
const CHOCOS = [
  { key:"banano", name:"Chocobanano", shape:"banano", s:"#FFF3C4", k:"#54400F", c:"#FBE7A1", c2:"#E9C65A" },
  { key:"sandia", name:"Chocosandía", shape:"sandia", s:"#FFD6E0", k:"#5E1A30", c:"#F4707F", c2:"#D9465C" },
  { key:"papaya", name:"Chocopapaya", shape:"papaya", s:"#FFE0CC", k:"#663008", c:"#FBA466", c2:"#E87A30" },
  { key:"fresa",  name:"Chocofresa",  shape:"fresa",  s:"#FFDAD1", k:"#621F16", c:"#EC5068", c2:"#C42F4E" },
  { key:"pina",   name:"Chocopiña",   shape:"pina",   s:"#FFF0B3", k:"#574200", c:"#FFDA57", c2:"#EDB400" },
  { key:"pan",    name:"Chocopan",    shape:"pan",    s:"#F1E3D5", k:"#4A2E1C", c:"#EBC285", c2:"#C9934B" }
];

return { CONFIG, FLAVORS, CHOCOS };
})();
// ---- menu/js/cup.js
M['cup'] = (() => {
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => [...s].reduce((a,c)=>Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261);
const f1 = n => n.toFixed(1);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- geometría del vaso (cono, más ancho arriba) ---------- */
const TOP = 92, BOT = 318, ICE = 106;            // borde, fondo y superficie del helado
const XL0 = 26, XR0 = 194, XL1 = 52, XR1 = 168;  // esquinas arriba / abajo
const lx = y => XL0 + (XL1 - XL0) * (y - TOP) / (BOT - TOP);
const rx = y => XR0 - (XR0 - XR1) * (y - TOP) / (BOT - TOP);

/* contorno cerrado y suave a partir de puntos */
const smooth = pts => {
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
function cupSVG(f, uid, decorative = false, state = {}){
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

return { rng, hash, f1, esc, smooth, cupSVG };
})();
// ---- menu/js/choco.js
M['choco'] = (() => {
const { rng, hash, f1, esc } = M['cup'];

/* contorno de cada fruta (viewBox 0 0 200 300; el palito entra por abajo) */
const SHAPES = {
  banano: "M100 22C118 22 130 50 132 100C134 160 126 210 108 232Q100 238 92 232C74 210 66 160 68 100C70 50 82 22 100 22Z",
  sandia: "M100 24Q107 24 110 32L162 206Q100 226 38 206L90 32Q93 24 100 24Z",
  papaya: "M100 24Q107 24 110 32L162 206Q100 226 38 206L90 32Q93 24 100 24Z",
  fresa:  "M100 34C114 34 150 98 152 154C154 200 128 222 100 222C72 222 46 200 48 154C50 98 86 34 100 34Z",
  pina:   "M66 44Q100 30 134 44L142 204Q100 220 58 204Z",
  pan:    "M60 56Q60 34 84 34L116 34Q140 34 140 56L142 204Q100 216 58 204Z"
};
const COAT = 148;   // hasta dónde llega el chocolate
const SPRINKLES = ["#FF6B8B", "#FFD447", "#5EC7F2", "#7BD389", "#B57BFF", "#FFFFFF"];

/* detalles de la parte de fruta que queda sin chocolate */
function fruitDetail(f, r){
  let d = "";
  const dots = (n, color, y0, y1, w, h) => { for (let i = 0; i < n; i++){
    const y = y0 + r() * (y1 - y0), x = 100 + (r() - .5) * (60 + (y - y0) * .5);
    d += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${w}" ry="${h}" fill="${color}" transform="rotate(${(r() * 40 - 20) | 0} ${f1(x)} ${f1(y)})"/>`; } };
  if (f.shape === "sandia"){
    dots(9, "#2B1A1A", COAT + 10, 196, 1.8, 3);
    d += `<path d="M38 206Q100 226 162 206L166 218Q100 240 34 218Z" fill="#4FAE5C"/><path d="M40 203Q100 222 160 203" fill="none" stroke="#EEF8DC" stroke-width="5"/>`;
  }
  if (f.shape === "papaya"){
    dots(8, "#2B1A1A", COAT + 12, 192, 2.4, 2.4);
    d += `<path d="M38 206Q100 226 162 206L166 216Q100 236 34 216Z" fill="#B9C24A"/>`;
  }
  if (f.shape === "fresa"){
    dots(16, "#FFE08A", COAT + 4, 214, 1, 1.6);
    d += `<path d="M100 212l-30 8 20 1-12 13 19-8 3 14 6-14 14 9-6-14 22 1z" fill="#4FAE5C"/>`;
  }
  if (f.shape === "pina") for (let y = COAT + 8; y < 204; y += 12)
    d += `<path d="M60 ${y}L140 ${y + 10}M60 ${y + 10}L140 ${y}" stroke="${f.c2}" stroke-opacity=".45" stroke-width="1.2"/>`;
  if (f.shape === "pan"){
    dots(18, f.c2, COAT + 8, 200, 1.4, 1);
    d += `<path d="${SHAPES.pan}" fill="none" stroke="#B07A3A" stroke-opacity=".6" stroke-width="5"/>`;
  }
  if (f.shape === "banano") d += `<path d="M90 160C88 190 92 214 100 228M110 160C112 190 108 214 100 228" fill="none" stroke="${f.c2}" stroke-opacity=".5" stroke-width="1.2"/>`;
  return d;
}

/* state.mani / state.anis: lo que va encima del chocolate */
function chocoSVG(f, uid, decorative = false, state = {}){
  const r = rng(hash("choco" + f.key)), id = s => s + uid, shape = SHAPES[f.shape];

  // borde inferior del chocolate, con chorreados
  let coat = `M0 0H200V${COAT}`;
  for (let x = 200; x > 0; x -= 14){
    if (r() < .4){ const L = 12 + r() * 22;
      coat += `L${x - 2} ${COAT}Q${x - 3} ${f1(COAT + L)} ${x - 7} ${f1(COAT + L)}Q${x - 11} ${f1(COAT + L)} ${x - 12} ${COAT}`;
    } else coat += `Q${x - 7} ${f1(COAT + r() * 7)} ${x - 14} ${f1(COAT + (r() - .5) * 5)}`;
  }
  coat += "V0Z";
  const det = fruitDetail(f, r);   // antes de los toppings: la fruta no cambia al elegirlos

  let top = "";
  if (state.mani) for (let i = 0; i < 34; i++){
    const x = 50 + r() * 100, y = 30 + r() * (COAT - 36), a = (r() * 180) | 0;
    top += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(2.6 + r() * 1.6)}" ry="${f1(1.8 + r())}" fill="#D9A562" stroke="#A8702F" stroke-width=".6" transform="rotate(${a} ${f1(x)} ${f1(y)})"/>`;
  }
  if (state.anis) for (let i = 0; i < 80; i++){
    const x = 50 + r() * 100, y = 30 + r() * (COAT - 36);
    top += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1 + r() * .7)}" fill="${SPRINKLES[i % SPRINKLES.length]}"/>`;
  }

  const lab = decorative ? `aria-hidden="true" focusable="false"` : `role="img" aria-label="${esc(f.name)}"`;
  return `<svg class="cup choco" viewBox="0 0 200 300" ${lab}>
  <defs>
    <clipPath id="${id("f")}"><path d="${shape}"/></clipPath>
    <linearGradient id="${id("w")}" x1="0" x2="1"><stop offset="0" stop-color="#F6E6C6"/><stop offset=".5" stop-color="#EDD3A4"/><stop offset="1" stop-color="#CFA86E"/></linearGradient>
    <linearGradient id="${id("c")}" x1="0" x2="1"><stop offset="0" stop-color="#7A4A2E"/><stop offset=".35" stop-color="#55301B"/><stop offset="1" stop-color="#2E170C"/></linearGradient>
    <linearGradient id="${id("v")}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
    <radialGradient id="${id("s")}"><stop offset="0" stop-color="#3A2540" stop-opacity=".28"/><stop offset="1" stop-color="#3A2540" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="100" cy="290" rx="54" ry="7" fill="url(#${id("s")})"/>
  <rect x="92" y="196" width="16" height="92" rx="5" fill="url(#${id("w")})"/>
  <path d="M97 204C96 230 99 256 97 284" fill="none" stroke="#B88A55" stroke-opacity=".4" stroke-width=".9"/>
  <g clip-path="url(#${id("f")})">
    <path d="${shape}" fill="${f.c}"/>
    ${det}
    <path d="${coat}" fill="url(#${id("c")})"/>
    ${top}
    <rect width="200" height="240" fill="url(#${id("v")})"/>
    <path d="M78 44C70 80 70 112 74 ${COAT - 8}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="118" cy="62" rx="4" ry="9" fill="#fff" opacity=".2"/>
  </g>
</svg>`;
}

return { chocoSVG };
})();
// ---- promo/promo.js
M['promo'] = (() => {
// Pinta los dibujos reales del menú dentro de las piezas promocionales.
const { FLAVORS, CHOCOS } = M['config'];
const { cupSVG, esc } = M['cup'];
const { chocoSVG } = M['choco'];

const byKey = (list, k) => list.find(f => f.key === k);
let uid = 0;
const art = (list, k) => { const f = byKey(list, k); return list === CHOCOS ? chocoSVG(f, "p" + uid++, true) : cupSVG(f, "p" + uid++, true); };

// Dibujos sueltos: <div data-cup="fresa"> o <div data-choco="banano">
document.querySelectorAll("[data-cup]").forEach(el => el.innerHTML = art(FLAVORS, el.dataset.cup));
document.querySelectorAll("[data-choco]").forEach(el => el.innerHTML = art(CHOCOS, el.dataset.choco));

// Catálogo completo con nombres
const tile = (list, f) => `<figure class="tile" style="--s:${f.s}">${art(list, f.key)}<figcaption>${esc(f.name)}</figcaption></figure>`;
const all = (sel, list) => { const el = document.querySelector(sel); if (el) el.innerHTML = list.map(f => tile(list, f)).join(""); };
all("#allCups", FLAVORS);
all("#allChocos", CHOCOS);

document.fonts.ready.then(() => document.body.classList.add("ready"));

return {  };
})();
