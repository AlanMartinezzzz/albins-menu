// Pinta las fotos y los precios reales del menú dentro de las piezas promocionales.
import { CONFIG, FLAVORS, CHOCOS } from "../menu/js/config.js";
import { esc } from "../menu/js/cup.js";
import { chocoPrice, money } from "../menu/js/pricing.js";

const P = CONFIG.prices, C = CONFIG.chocoPrices;
const img = (src, alt = "") => `<img src="../menu/${src}" alt="${esc(alt)}">`;
const tile = (f, src, name, sub) => `<figure class="tile"><div style="--s:${f.s}">${img(src)}</div><figcaption>${esc(name)}${sub ? `<b>${sub}</b>` : ""}</figcaption></figure>`;
const fill = (sel, html) => document.querySelectorAll(sel).forEach(el => el.innerHTML = html);

// Fotos sueltas: <div data-img="img/fresa.webp">
document.querySelectorAll("[data-img]").forEach(el => el.innerHTML = img(el.dataset.img));

const hawa = FLAVORS.find(f => f.photoHawa);
fill("#allCups", FLAVORS.map(f => tile(f, f.photo, f.name)).join("") + tile(hawa, hawa.photoHawa, "Hawaiana"));
fill("#allChocos", CHOCOS.map(f => tile(f, f.photos.solo, f.name, money(chocoPrice({}, C, f)))).join(""));
fill("#cupPrices", [["Solo", P.base], ["Con chocolate", P.choco], ["Con manía o anicillo", P.topping], ["Hawaiana", P.hawaiana]]
  .map(([t, n]) => `<li>${t} <b>${money(n)}</b></li>`).join(""));
fill("[data-desde=helados]", money(P.base));
fill("[data-desde=chocos]", money(Math.min(...CHOCOS.map(f => chocoPrice({}, C, f)))));
fill("[data-extra]", money(C.extra));
fill("[data-wa]", esc(CONFIG.whatsapp));
