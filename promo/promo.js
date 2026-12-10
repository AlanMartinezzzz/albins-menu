// Pinta los dibujos reales del menú dentro de las piezas promocionales.
import { FLAVORS, CHOCOS } from "../menu/js/config.js";
import { cupSVG, esc } from "../menu/js/cup.js";
import { chocoSVG } from "../menu/js/choco.js";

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
