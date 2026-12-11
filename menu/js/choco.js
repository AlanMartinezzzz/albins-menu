import { rng, hash, f1, esc } from "./cup.js";

/* contorno de cada fruta (viewBox 0 0 200 300; el palito entra por abajo) */
const SHAPES = {
  banano: "M100 22C118 22 130 50 132 100C134 160 126 210 108 232Q100 238 92 232C74 210 66 160 68 100C70 50 82 22 100 22Z",
  sandia: "M100 24Q107 24 110 32L162 206Q100 226 38 206L90 32Q93 24 100 24Z",
  papaya: "M100 24Q107 24 110 32L162 206Q100 226 38 206L90 32Q93 24 100 24Z",
  fresa:  "M100 34C114 34 150 98 152 154C154 200 128 222 100 222C72 222 46 200 48 154C50 98 86 34 100 34Z",
  pina:   "M66 44Q100 30 134 44L142 204Q100 220 58 204Z",
  coco:   "M100 26C134 34 152 90 150 150C148 196 126 220 100 224C74 220 52 196 50 150C48 90 66 34 100 26Z",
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
  if (f.shape === "coco") d += `<path d="M52 170C58 204 78 220 100 224C122 220 142 204 148 170" fill="none" stroke="#8A5A33" stroke-width="5"/>`;
  if (f.shape === "banano") d += `<path d="M90 160C88 190 92 214 100 228M110 160C112 190 108 214 100 228" fill="none" stroke="${f.c2}" stroke-opacity=".5" stroke-width="1.2"/>`;
  return d;
}

/* state.mani / state.anis: lo que va encima del chocolate */
export function chocoSVG(f, uid, decorative = false, state = {}){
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
    ${state.solo ? "" : `<path d="${coat}" fill="url(#${id("c")})"/>
    ${top}`}
    <rect width="200" height="240" fill="url(#${id("v")})"/>
    <path d="M78 44C70 80 70 112 74 ${COAT - 8}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="118" cy="62" rx="4" ry="9" fill="#fff" opacity=".2"/>
  </g>
</svg>`;
}
