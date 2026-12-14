import { CONFIG, FLAVORS, CHOCOS } from "./config.js";
import { cupSVG, esc } from "./cup.js";
import { chocoSVG } from "./choco.js";
import { photoHTML, chocoPhotoHTML } from "./photo.js";
import { fitCard, offset, activeIndex, snapPos, cover } from "./ring.js";
import { pick, priceOf, chocoPrice, money, comboText, waLink } from "./pricing.js";
import { total, clean, swap, orderText } from "./cart.js";
import { norm, soldOut, sheetCsv } from "./stock.js";

const $ = s => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
/* foto real del helado; si no hay de esa combinación, el dibujo con sus toppings */
const heladoArt = (f, uid, deco, st = {}) => photoHTML(f, st) || cupSVG(f, uid, deco, st);
const chocoArt = (f, uid, deco, st = {}) => chocoPhotoHTML(f, st) || chocoSVG(f, uid, deco, st);
/* anillo de la portada: muestra helados o chocos, según el selector */
const RINGS = { helados: FLAVORS.map(f => [f, heladoArt]), chocos: CHOCOS.map(f => [f, (f, uid, deco) => chocoArt(f, uid, deco, { solo: true })]) };
let RING = RINGS.helados, N = RING.length;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

if (CONFIG.order){ $("#orderText").textContent = CONFIG.order; $("#orderBox").hidden = false; }
if (CONFIG.whatsapp){
  document.querySelectorAll("[data-wa-num]").forEach(el => el.textContent = CONFIG.whatsapp);
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = waLink(CONFIG.whatsapp, "¡Hola! Quiero hacer un pedido."); a.hidden = false; });
  $("#cartOpen").hidden = false;
}

/* las listas fuera de pantalla solo tienen un alto aproximado (content-visibility): al saltar a una sección se miden antes, para caer justo en ella */
document.addEventListener("click", e => {
  if (!e.target.closest('a[href^="#"]')) return;
  root.classList.add("measure"); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("measure")));
});

/* =========================================================
   1) MENÚ Y DIÁLOGO — lo esencial, va primero
   ========================================================= */
/* cada sección del menú: en la carta todo se ve solo; al tocarlo abre con chocolate y ahí se elige la opción */
const MENUS = [
  { grid: $("#grid"), items: FLAVORS, P: CONFIG.prices, price: priceOf, art: heladoArt, st: {},
    hint: () => "" },
  { grid: $("#chocoGrid"), items: CHOCOS, P: CONFIG.chocoPrices, price: chocoPrice, art: chocoArt, st: { solo: true },
    hint: f => f.extra === 0 ? "Todos al mismo precio" : `Manía o anicillo: +${money(f.extra ?? CONFIG.chocoPrices.extra)}` }
];

/* lazy: las fotos de las tarjetas se descargan al acercarse; las de la portada van primero */
MENUS.forEach((m, mi) => {
  m.grid.innerHTML = m.items.map((f, i) => `<li style="--n:${i % 4}"><button class="card" type="button" data-i="${i}" style="--s:${f.s};--k:${f.k}">
      <span class="card-price">${money(m.price(m.st, m.P, f))}</span>
      <span class="card-art">${m.art(f, `m${mi}_${i}`, true, m.st).replace("<img ", '<img loading="lazy" ')}</span>
      <span class="card-name">${esc(f.name)}</span>
      ${f.hawaiana ? '<span class="card-sub">También hawaiana</span>' : ""}
    </button></li>`).join("");
  // inclinación 3D hacia el cursor o el dedo
  m.grid.addEventListener("pointermove", e => {
    const c = e.target.closest(".card"); if (!c || reduce.matches) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.classList.add("tilt");
    c.style.setProperty("--ry", `${((x - .5) * 18).toFixed(1)}deg`); c.style.setProperty("--rx", `${((.5 - y) * 14).toFixed(1)}deg`);
    c.style.setProperty("--gx", `${(x * 100) | 0}%`); c.style.setProperty("--gy", `${(y * 100) | 0}%`);
  });
  m.grid.addEventListener("pointerout", e => {
    const c = e.target.closest(".card"); if (!c || c.contains(e.relatedTarget)) return;
    c.classList.remove("tilt"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry");
  });
  m.grid.addEventListener("click", e => { const b = e.target.closest(".card"); if (b) openItem(m, +b.dataset.i, b); });
});

/* lo que hoy no hay: gris, con aviso y al final de su lista. Sin hoja o sin respuesta, todo queda disponible */
let out = new Set(), onStock = () => {};
const NO = "Hoy no hay", isOut = f => out.has(norm(f.name));
async function loadStock(){
  try {
    const r = await fetch(`${sheetCsv(CONFIG.hoja)}&t=${Date.now()}`, { cache: "no-store" });   // la hora evita copias viejas que Google guarda por enlace
    if (!r.ok) return;
    out = soldOut(await r.text());
  } catch { return; }
  MENUS.forEach(m => {
    const li = [...m.grid.children].sort((a, b) => a.firstElementChild.dataset.i - b.firstElementChild.dataset.i);
    const no = l => isOut(m.items[l.firstElementChild.dataset.i]);
    li.forEach((l, i) => { l.classList.toggle("out", no(l)); l.querySelector(".card-price").textContent = no(l) ? NO : money(m.price(m.st, m.P, m.items[i])); });
    const order = [...li.filter(l => !no(l)), ...li.filter(no)];
    if (order.some((l, i) => l !== m.grid.children[i])) m.grid.append(...order);
  });
  updateOrder(); renderCart(); onStock();
}

const dlg = $("#dlg");
let editing = null, opener = null, menu = MENUS[0], cur = 0, state = pick("choco");

/* lo que llueve al elegir: colores y proporción (alto/ancho) de cada pedacito */
const RAIN = {
  choco: [["#5A3423", "#7A4A30"], 1.3], mani: [["#E0A95C", "#C98A3E"], .8],
  anis: [["#FF6B8B", "#FFD447", "#5EC7F2", "#7BD389", "#B57BFF", "#FFFFFF"], 1], hawa: [["#A6CF4A", "#7D8B45"], .6]
};
const rain = key => `<span class="rain" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => {
  const [cc, h] = RAIN[key];
  return `<i style="--x:${(i * 37 + 5) % 98}%;--z:${7 + (i * 5) % 8}px;--h:${h};--cc:${cc[i % cc.length]};--dl:${(i * 47) % 600}ms;--t:${(i % 2 ? 1 : -1) * 300}deg"></i>`;
}).join("")}</span>`;

/* sin producto no se puede pedir */
function updateOrder(){
  const no = isOut(menu.items[cur]);
  $("#dOut").hidden = !no; $("#dAdd").hidden = no || !CONFIG.whatsapp;
  $("#dArt").classList.toggle("out", no);
}
function updatePrice(){
  const f = menu.items[cur];
  $("#dArt").innerHTML = menu.art(f, "d", false, state) + (state.solo ? "" : rain(state.key));
  $("#dArt").classList.toggle("dip", state.choco);
  $("#dPrice").textContent = money(menu.price(state, menu.P, f));
  $("#dCombo").textContent = comboText(f.name, state);
  updateOrder();
  dlg.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.t === state.key));
}
function openItem(m, i, from, key = "choco", edit = null){
  const f = m.items[i];
  menu = m; cur = i; opener = from; state = pick(key); editing = edit;
  $("#dAdd").textContent = edit ? "Guardar cambio" : "Agregar a mi pedido";
  dlg.querySelectorAll(".chip").forEach(c => c.hidden = c.dataset.t === "hawa" && !f.hawaiana);
  $("#dHint").textContent = m.hint(f);
  dlg.style.setProperty("--s", f.s);
  $("#dName").textContent = f.name;
  $("#dCopy").textContent = f.copy || ""; $("#dCopy").hidden = !f.copy;
  updatePrice();
  show(dlg);
}
const show = d => d.showModal ? d.showModal() : d.setAttribute("open", ""), hide = d => d.close ? d.close() : d.removeAttribute("open");
dlg.addEventListener("click", e => {
  if (e.target === dlg || e.target.closest("[data-close]")) hide(dlg);
  const c = e.target.closest(".chip"); if (c){ state = pick(c.dataset.t); updatePrice(); }
});
dlg.addEventListener("close", () => opener && opener.focus());

/* ---------- pedido ---------- */
/* "sección:producto:opción" → cantidad. Dura mientras la pestaña esté abierta: ir a WhatsApp y volver no lo borra */
const cartDlg = $("#cart"), form = $("#cartForm");
let cart = {};
try { cart = clean(JSON.parse(sessionStorage.getItem("pedido"))); } catch {}
const cartLines = () => Object.entries(cart).flatMap(([id, qty]) => {
  const [mi, key, opt] = id.split(":"), m = MENUS[mi], f = m?.items.find(x => x.key === key), st = pick(opt);
  return f && (opt !== "hawa" || f.hawaiana) ? [{ id, qty, f, m, st, text: comboText(f.name, st), price: m.price(st, m.P, f), out: isOut(f) }] : [];
});
function renderCart(){
  const lines = cartLines(), ok = lines.filter(l => !l.out), n = ok.reduce((s, l) => s + l.qty, 0);
  $("#cartN").textContent = n; $("#cartN").hidden = !n;
  $("#cartEmpty").hidden = lines.length > 0; $("#cartFull").hidden = !lines.length;
  $("#lines").innerHTML = lines.map((l, i) => `<li class="${l.out ? "out" : ""}" data-id="${l.id}">
      <span class="line-art" style="--s:${l.f.s}" aria-hidden="true">${l.m.art(l.f, `c${i}`, false, l.st)}</span>
      <span class="line-name">${esc(l.f.name)}<small>${esc(l.text.slice(l.f.name.length + 3))}</small><small>${l.out ? NO : money(l.qty * l.price)}</small></span>
      <span class="qty"><button type="button" data-d="-1" aria-label="Quitar un ${esc(l.text)}"${l.qty < 2 ? " disabled" : ""}>−</button><b>${l.qty}</b><button type="button" data-d="1" aria-label="Agregar otro ${esc(l.text)}"${l.out ? " disabled" : ""}>+</button></span>
      <span class="line-do">${l.out ? "" : `<button class="edit" type="button" aria-label="Editar ${esc(l.text)}">Editar</button>`}<button class="del" type="button" aria-label="Eliminar ${esc(l.text)}">Eliminar</button></span>
    </li>`).join("");
  $("#cartTotal").textContent = money(total(ok));
  $("#cartSend").disabled = !ok.length;
}
function addToCart(id, d){
  cart[id] = (cart[id] || 0) + d;
  saveCart();
}
function saveCart(){
  try { sessionStorage.setItem("pedido", JSON.stringify(cart)); } catch {}
  renderCart();
}
let toastT;
$("#dAdd").addEventListener("click", () => {
  const f = menu.items[cur], id = `${MENUS.indexOf(menu)}:${f.key}:${state.key}`;
  if (editing){
    cart = swap(cart, editing, id); saveCart();
    opener = $(`#lines [data-id="${id}"] .edit`);   // la lista se volvió a dibujar: el foco vuelve al producto editado
    return hide(dlg);
  }
  addToCart(id, 1);
  hide(dlg);
  const t = $("#toast"); t.textContent = `Agregado: ${comboText(f.name, state)}`; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600);
  if (!reduce.matches) $("#cartN").animate?.([{ transform: "scale(1.7)" }, { transform: "none" }], { duration: 350, easing: "ease-out" });
});
$("#cartOpen").addEventListener("click", () => { $("#toast").classList.remove("on"); show(cartDlg); $("#cartTitle").focus(); });
cartDlg.addEventListener("click", e => {
  if (e.target === cartDlg || e.target.closest("[data-close]")) return hide(cartDlg);
  const ed = e.target.closest(".edit");
  if (ed){
    const { id } = ed.closest("li").dataset, [mi, key, opt] = id.split(":"), m = MENUS[mi];
    return openItem(m, m.items.findIndex(x => x.key === key), ed, opt, id);
  }
  const del = e.target.closest(".del");
  if (del){ delete cart[del.closest("li").dataset.id]; saveCart(); return $("#cartTitle").focus(); }
  const b = e.target.closest("[data-d]"); if (!b) return;
  const { id } = b.closest("li").dataset, { d } = b.dataset;
  addToCart(id, +d);
  // la lista se vuelve a dibujar: el foco regresa al mismo botón, o al "+" si el "−" ya llegó a 1 (solo "Eliminar" quita el producto)
  ($(`#lines [data-id="${id}"] [data-d="${d}"]:enabled`) || $(`#lines [data-id="${id}"] [data-d]:enabled`) || $("#cartTitle")).focus();
});
$("#cartClear").addEventListener("click", () => { cart = {}; saveCart(); $("#cartTitle").focus(); });
form.addEventListener("change", () => $("#cartNote").textContent = [
  form.place.value.startsWith("Otro") && "Escríbenos el lugar en el chat.",
  form.how.value === "A domicilio" ? "Te confirmamos por WhatsApp si llegamos hasta ahí." : form.how.value && "Te decimos por WhatsApp dónde recogerlo."
].filter(Boolean).join(" "));
form.addEventListener("submit", e => {
  e.preventDefault();
  window.open(waLink(CONFIG.whatsapp, orderText(cartLines().filter(l => !l.out), form.how.value, form.place.value)), "_blank", "noopener");
});
renderCart();

/* =========================================================
   2) MOVIMIENTO — si algo falla aquí, el menú sigue usable
   ========================================================= */
try {
  /* logo vivo: cada pieza en su propio <g>, para moverla sin tocar la posición que trae dibujada */
  const wrap = (el, cls, i) => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", `lg ${cls}`); g.style.setProperty("--i", i); g.append(el);
    return g;
  };
  document.querySelectorAll('use[href="#logo"]').forEach(u => u.replaceWith(...[...$("#logo").cloneNode(true).children].map((el, i) =>
    el.localName === "text" ? el : wrap(el, el.getAttribute("href") === "#sk" ? "lg-stick" : "lg-bit", i))));
  // las letras se separan con la fuente ya cargada, para que cada una quede en su lugar exacto
  document.fonts && document.fonts.load("700 156px Fredoka").then(ok => ok.length && document.querySelectorAll(".brand text, .end-mark text").forEach(t => {
    const chars = [...t.textContent], xs = chars.map((_, i) => t.getStartPositionOfChar(i).x);
    t.replaceWith(...chars.map((ch, i) => {
      const c = t.cloneNode(); c.textContent = ch; c.setAttribute("x", xs[i]); c.setAttribute("text-anchor", "start");
      return wrap(c, "lg-letter", i);
    }));
  }));

  const logo = $(".top"), ring = $("#ring"), scene = $("#ringScene"), now = () => performance.now(), AUTO = 3200;
  let cards = [], key = "helados";
  let pos = 0, cw = 0, active = -1, tween = null, drag = null, idleUntil = 0, nextAuto = 0, raf = 0, last = 0, heroOn = true;

  function buildRing(k){
    key = k; RING = RINGS[k]; N = RING.length;
    ring.innerHTML = RING.map(([f, art], i) => `<div class="ring-card" data-i="${i}" style="--s:${f.s};--k:${f.k}">
      ${art(f, `g${k}${i}`, true)}</div>`).join("");
    cards = [...ring.children];
    ring.insertAdjacentHTML("beforeend", `<div class="orbit">${Array.from({ length: 10 }, (_, i) =>
      `<i style="--a:${i * 36}deg;--y:${(((i * 7) % 11) / 10 - .5).toFixed(2)};--r:${(i * 53) % 180}deg;--cc:${RAIN.anis[0][i % 5]}"></i>`).join("")}</div>`);
    $("#ringList").innerHTML = RING.map(([f], i) => `<button type="button" class="ring-chip" data-i="${i}" style="--s:${f.s};--j:${f.j2 || f.c2}">${esc(f.name)}</button>`).join("");
    pos = Math.max(0, RING.findIndex(([f]) => f.photo)); tween = null; active = -1;   // abre con una foto real
    idleUntil = nextAuto = now() + AUTO;
  }

  /* ola: el color nuevo crece desde el producto; al cubrir todo, se quitan las anteriores */
  function wave(color){
    // canvas chico estirado: un círculo de este tamaño en CSS pesa decenas de MB y traba el teléfono
    const bg = $(".hero-bg"), w = bg.appendChild(document.createElement("canvas")), g = w.getContext("2d");
    w.width = w.height = 512;
    g.fillStyle = color; g.arc(256, 256, 255, 0, 7); g.fill();
    const clean = () => { if (w.parentNode) while (bg.firstElementChild !== w) bg.firstElementChild.remove(); };
    if (reduce.matches || !w.animate) return clean();
    w.animate([{ transform: "scale(0)" }, { transform: "none" }], { duration: 1000, easing: "cubic-bezier(.5,0,.2,1)" }).onfinish = clean;
  }

  function paintStock(){
    const f = RING[active][0];
    $("#nowPrice").textContent = isOut(f) ? NO : key === "chocos" ? money(chocoPrice({}, CONFIG.chocoPrices, f)) : "Desde " + money(CONFIG.prices.base);
    cards.forEach((c, i) => c.classList.toggle("out", isOut(RING[i][0])));
  }
  onStock = paintStock;

  function drawRing(){
    cards.forEach((c, i) => {
      const v = cover(offset(i, pos, N), cw);
      c.style.transform = `translate3d(${v.x.toFixed(1)}px,0,${v.z.toFixed(1)}px) rotateY(${v.ry.toFixed(1)}deg) scale(${v.scale.toFixed(3)})`;
      c.style.opacity = v.opacity; c.style.zIndex = v.zIndex;
    });
    // al girar, el destino se activa desde el principio: su vuelta y el giro van juntos
    const i = activeIndex(tween ? tween.to : pos, N), still = !tween && !drag;
    logo.classList.toggle("still", !still);   // el logo es SVG: si se mueve a la vez, se traba
    if (still) root.style.setProperty("--panel", RING[i][0].s);   // recalcula toda la página: solo en reposo
    if (i !== active){
      active = i;
      const name = RING[i][0].name, meta = $(".now-meta");
      $("#flavorName").textContent = name;
      paintStock();
      $("#flavorLetters").innerHTML = [...name].map((ch, k) => `<span style="--i:${k}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
      meta.classList.remove("swap"); void meta.offsetWidth; meta.classList.add("swap");   // reinicia la animación
      $("#stage").style.setProperty("--len", name.length);
      wave(RING[i][0].s);
      cards.forEach((c, j) => c.classList.toggle("on", j === i));
      const list = $("#ringList");
      [...list.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i));
      // en celular la lista se desliza: deja el actual a la vista sin mover la página
      if (list.scrollWidth > list.clientWidth){ const b = list.children[i]; list.scrollTo({ left: b.offsetLeft - (list.clientWidth - b.offsetWidth) / 2, behavior: reduce.matches ? "auto" : "smooth" }); }
    }
  }
  const moving = () => heroOn && (tween || drag || !reduce.matches);
  function tick(t){
    if (tween){
      tween.t += Math.min(t - last, 34);   // un cuadro lento retrasa el giro, no lo hace saltar
      const p = clamp(tween.t / tween.d), e = 1 - (1 - p) ** 3;
      pos = tween.from + (tween.to - tween.from) * e;
      if (p >= 1) tween = null;
    } else if (!drag && !reduce.matches && t > idleUntil && t > nextAuto){
      goTo(Math.round(pos) + 1, false);   // avance automático
    }
    last = t;
    drawRing();
    raf = moving() ? requestAnimationFrame(tick) : 0;
  }
  const kick = () => { if (!raf && moving()) last = now(), raf = requestAnimationFrame(tick); };

  function goTo(to, byUser = true){
    if (byUser) idleUntil = now() + 5000;
    nextAuto = now() + AUTO;
    if (reduce.matches){ tween = null; pos = to; drawRing(); return; }
    tween = { from: pos, to, t: 0, d: 800 }; kick();
  }
  const step = dir => goTo(snapPos(tween ? tween.to : pos, dir));
  // ir a la tarjeta i por el camino más corto
  const jump = i => goTo(Math.round(pos) + Math.round(offset(i, Math.round(pos), N)));

  $("#ringPick").addEventListener("change", e => { buildRing(e.target.value); drawRing(); kick(); });
  $("#ringPrev").onclick = () => step(-1);
  $("#ringNext").onclick = () => step(1);
  $("#ringList").addEventListener("click", e => { const b = e.target.closest(".ring-chip"); if (b) jump(+b.dataset.i); });

  scene.addEventListener("pointerdown", e => {
    drag = { x: e.clientX, p: pos, moved: false }; tween = null;
    scene.setPointerCapture(e.pointerId); kick();
  });
  scene.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) drag.moved = true;
    pos = drag.p - dx / (cw * .8);
    drawRing();
  });
  scene.addEventListener("pointerup", e => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (moved) return goTo(Math.round(pos));
    // toque sin arrastrar: la del centro abre su detalle; otra, viene al centro
    const c = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList && el.classList.contains("ring-card"));
    if (!c) return goTo(Math.round(pos));
    const i = +c.dataset.i;
    if (i === active){ openItem(MENUS[key === "chocos" ? 1 : 0], i, $("#heroCta")); goTo(Math.round(pos)); }
    else jump(i);
  });
  scene.addEventListener("pointercancel", () => { if (drag){ drag = null; goTo(Math.round(pos)); } });

  /* partículas del panel: gotitas, cristalitos y confeti */
  const conf = ["#FFD6E0","#FFE0CC","#FFF3C4","#CDEFE0","#D4EAFB","#E3D4F5"];
  $("#drops").innerHTML = Array.from({ length: 12 }, (_, i) => {
    const kind = ["", "cr", "cf"][i % 3];
    return `<span class="drop ${kind}" style="--x:${(i * 37) % 100}%;--z:${6 + (i * 7) % 12}px;--d:${9 + (i * 5) % 8}s;--dl:-${(i * 1.3).toFixed(1)}s;--dx:${((i % 5) - 2) * 18}px;--cc:${conf[i % 6]}"></span>`;
  }).join("");

  /* secciones visibles: solo ellas se animan */
  const burst = $("#burst"), hero = $("#top"), end = $("#pedido");
  if ("IntersectionObserver" in window){
    new IntersectionObserver(es => es.forEach(e => {
      e.target.classList.toggle("live", e.isIntersecting);
      if (e.target === hero){ heroOn = e.isIntersecting; kick(); }
    })).observe(hero);
    const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("live", e.isIntersecting)), { rootMargin: "-1px" });   // -1px: tocar el borde no es verse
    live.observe(burst); live.observe(end);
    document.querySelectorAll(".menu").forEach(m => live.observe(m));
    // las tarjetas entran cuando llegan a la pantalla
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.remove("wait"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".grid li").forEach(li => { li.classList.add("wait"); seen.observe(li); });
  } else [hero, burst, end].forEach(el => el.classList.add("live"));

  /* scroll: panel que se expande y productos que llegan volando */
  const panel = $("#burstPanel"), phrase = $("#burstPhrase");
  const flies = [...document.querySelectorAll(".fly")].map(el => [el, el.dataset.to.split(",").map(Number)]);
  let burstTop = 0, burstRange = 1, ticking = false;

  function onScroll(){
    ticking = false;
    const y = scrollY, W = innerWidth, H = innerHeight, still = reduce.matches;
    // panel: del tamaño de una tarjeta a pantalla completa (esquinas fuera de la pantalla al final)
    const p = clamp((y - burstTop) / (burstRange * .6)), e = still ? 1 : 1 - (1 - p) ** 3;
    const sx = cw / (W + 240), sy = cw * 1.38 / (H + 240);
    panel.style.transform = `scale(${sx + (1 - sx) * e},${sy + (1 - sy) * e})`;
    const o = still ? 1 : clamp((p - .55) / .35);
    phrase.style.opacity = o;
    phrase.style.transform = `translate3d(0,${(1 - o) * 24}px,0)`;
    // los productos vienen del fondo girando hasta las esquinas, cada uno un poco después
    flies.forEach(([el, [x, y, r]], i) => {
      const q = still ? 1 : clamp((p - .25 - i * .07) / .5), k = 1 - (1 - q) ** 3;
      el.style.opacity = clamp(q * 3);
      el.style.transform = `translate3d(${x * k * W / 100}px,${y * k * H / 100}px,${(k - 1) * 1600}px) rotateY(${(1 - k) * 260}deg) rotate(${r}deg)`;
    });
  }
  addEventListener("scroll", () => { if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  function layout(){
    cw = fitCard(innerWidth, scene.clientHeight);
    root.style.setProperty("--c", cw + "px");
    drawRing();
    burstTop = burst.getBoundingClientRect().top + scrollY;
    burstRange = burst.offsetHeight - innerHeight;
    onScroll();
  }

  addEventListener("resize", layout);
  // el escenario cambia de alto también al girar el teléfono o al mostrarse/ocultarse la barra del navegador
  if ("ResizeObserver" in window) new ResizeObserver(() => layout()).observe(scene);
  reduce.addEventListener && reduce.addEventListener("change", () => { layout(); kick(); });
  document.fonts && document.fonts.ready.then(layout);
  buildRing("helados"); layout(); kick();
} catch (err) {
  console.error("Animación desactivada:", err);
}

if (CONFIG.hoja){
  loadStock();
  // al volver a la pestaña se revisa otra vez, por si algo se acabó mientras tanto
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadStock(); });
}
