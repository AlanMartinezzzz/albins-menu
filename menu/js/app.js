import { CONFIG, FLAVORS, CHOCOS } from "./config.js";
import { cupSVG, esc } from "./cup.js";
import { chocoSVG } from "./choco.js";
import { photoHTML, chocoPhotoHTML, DIPS } from "./photo.js";
import { fitCard, offset, activeIndex, snapPos, cover } from "./ring.js";
import { pick, priceOf, chocoPrice, money, comboText, addText, waLink } from "./pricing.js";
import { total, clean, swap, orderText } from "./cart.js";
import { norm, soldOut, sheetCsv } from "./stock.js";

const $ = s => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
/* foto real del helado; si no hay de esa combinación, el dibujo con sus toppings */
const heladoArt = (f, uid, deco, st = {}) => photoHTML(f, st) || cupSVG(f, uid, deco, st);
const chocoArt = (f, uid, deco, st = {}) => chocoPhotoHTML(f, st) || chocoSVG(f, uid, deco, st);
/* anillo de la portada: muestra chocos o helados, según el selector */
const RINGS = { helados: FLAVORS, chocos: CHOCOS };
let RING = RINGS.chocos, N = RING.length;
/* el QR de la pared abre la página con ?aqui=1: se pide ahí mismo, sin WhatsApp ni entrega */
const HERE = new URLSearchParams(location.search).has("aqui");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

if (CONFIG.order){ $("#orderText").textContent = CONFIG.order; $("#orderBox").hidden = false; }
if (CONFIG.whatsapp && !HERE){
  document.querySelectorAll("[data-wa-num]").forEach(el => el.textContent = CONFIG.whatsapp);
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = waLink(CONFIG.whatsapp, "¡Hola! Quiero hacer un pedido."); a.hidden = false; });
}
const CAN_ORDER = HERE || !!CONFIG.whatsapp;
$("#cartOpen").hidden = !CAN_ORDER;
if (HERE){ $("#homeBox").hidden = $("#homeBox").disabled = $("#cartSend").hidden = $("#cartSend").disabled = true; $("#hereBox").hidden = $("#hereBox").disabled = false; }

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
  m.grid.innerHTML = m.items.map((f, i) => `<li${f.star ? ' class="star"' : ""} style="--n:${i % 4}"><button class="card" type="button" data-i="${i}" style="--s:${f.s};--k:${f.k}">
      <span class="card-price">${money(m.price(m.st, m.P, f))}</span>
      ${f.star ? `<span class="card-art back" aria-hidden="true">${["choco", "mani", "anis"].map(t => m.art(f, `m${mi}_${t}`, true, pick(t)).replace("<img ", '<img loading="lazy" ')).join("")}</span>` : ""}
      <span class="card-art">${m.art(f, `m${mi}_${i}`, true, m.st).replace("<img ", '<img loading="lazy" ')}</span>
      ${f.ing ? `<img class="ing" src="${esc(f.ing)}" alt="" loading="lazy" decoding="async" draggable="false">` : ""}
      <span class="card-name">${esc(f.name)}</span>
      ${f.star ? `<span class="card-sub">${esc(f.star)}</span>` : f.hawaiana ? '<span class="card-sub">También hawaiana</span>' : ""}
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

/* círculos de "cómo lo quieres": cada uno enseña la textura de esa versión */
const dabSrc = (f, t) => t === "solo" ? f.photos?.solo ?? f.photo : t === "hawa" ? f.photoHawa : DIPS[t].src;
function paintDabs(box, f, on){
  box.querySelectorAll(".dab").forEach(b => {
    const { t } = b.dataset, src = t === "hawa" && !f.hawaiana ? "" : dabSrc(f, t);
    b.hidden = t === "hawa" && !f.hawaiana;
    b.setAttribute("aria-pressed", t === on);
    const i = b.firstElementChild; i.className = f.photos ? `${t} choco` : t; i.style.backgroundImage = src ? `url("${src}")` : "";
  });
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
  $("#dOut").hidden = !no; $("#dAdd").hidden = no || !CAN_ORDER;
  $("#dArt").classList.toggle("out", no);
}
function updatePrice(){
  const f = menu.items[cur];
  $("#dArt").innerHTML = menu.art(f, "d", false, state) + (state.solo ? "" : rain(state.key));
  $("#dArt").classList.toggle("dip", state.choco);
  $("#dPrice").textContent = money(menu.price(state, menu.P, f));
  $("#dCombo").textContent = comboText(f.name, state);
  $("#dAdd").textContent = editing ? "Guardar cambio" : addText(state.key);
  updateOrder();
  paintDabs(dlg, f, state.key);
}
function openItem(m, i, from, key = "choco", edit = null){
  const f = m.items[i];
  menu = m; cur = i; opener = from; state = pick(key); editing = edit;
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
      <span class="line-name">${esc(l.f.name)}<small>${esc(l.text.slice(l.f.name.length + 3))}</small><small>${l.out ? NO : `${money(l.qty * l.price)} <button class="edit" type="button" aria-label="Editar ${esc(l.text)}">Editar</button>`}</small></span>
      <span class="qty">${l.qty < 2 || l.out ? `<button class="del" type="button" aria-label="Eliminar ${esc(l.text)}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#trash"/></svg></button>` : `<button type="button" data-d="-1" aria-label="Quitar un ${esc(l.text)}">−</button>`}<b>${l.qty}</b><button type="button" data-d="1" aria-label="Agregar otro ${esc(l.text)}"${l.out ? " disabled" : ""}>+</button></span>
    </li>`).join("");
  $("#cartTotal").textContent = money(total(ok));
  $("#cartLabel").textContent = n ? `Pedido ${money(total(ok))}` : "Mi pedido";
  form.querySelectorAll("[type=submit]").forEach(b => b.disabled = !ok.length);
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
  hide(dlg);
  added(id, comboText(f.name, state));
});
function say(text){
  const t = $("#toast"); t.textContent = text; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600);
}
function added(id, text){
  addToCart(id, 1);
  say(`Agregado: ${text}`);
  if (!reduce.matches) $("#cartN").animate?.([{ transform: "scale(1.7)" }, { transform: "none" }], { duration: 350, easing: "ease-out" });
}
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
  // la lista se vuelve a dibujar: el foco regresa al mismo botón, o al "+" si el "−" ya llegó a 1 (ahí se vuelve bote de basura)
  ($(`#lines [data-id="${id}"] [data-d="${d}"]:enabled`) || $(`#lines [data-id="${id}"] [data-d]:enabled`) || $("#cartTitle")).focus();
});
$("#cartClear").addEventListener("click", () => { cart = {}; saveCart(); $("#cartTitle").focus(); });
form.addEventListener("submit", e => {
  e.preventDefault();
  if (HERE) return openTicket();
  const where = form.where.value.trim(), url = waLink(CONFIG.whatsapp, orderText(cartLines().filter(l => !l.out), where));
  try { localStorage.setItem("donde", where); } catch {}
  form.where.defaultValue = where;
  $("#tAgain").href = url;
  window.open(url, "_blank", "noopener");
  openTicket();
});
/* la próxima vez ya aparece en dónde se lo entregaron (se guarda solo en su teléfono) */
try { form.where.defaultValue = localStorage.getItem("donde") || ""; } catch {}
/* última pantalla: en la pared se enseña en el mostrador; por WhatsApp recuerda que falta tocar enviar */
const ticket = $("#ticket");
if (!HERE){
  ticket.classList.add("sent"); $("#tLead").textContent = "Falta un paso"; $("#tDone").textContent = "Ya lo envié"; $("#tAgain").hidden = false;
}
function openTicket(){
  const lines = cartLines().filter(l => !l.out);
  $("#tName").textContent = HERE ? form.who.value.trim() : "Toca enviar en WhatsApp";
  $("#tLines").innerHTML = lines.map(l => `<li><b>${l.qty}</b> ${esc(l.text)}</li>`).join("");
  $("#tTotal").textContent = money(total(lines));
  $("#tTime").textContent = !HERE ? "Tu pedido nos llega cuando lo envíes. Por ahí seguimos hablando, para cualquier cosa." : `Pedido a las ${new Date().toLocaleTimeString("es-GT", { hour: "numeric", minute: "2-digit" })}`;
  hide(cartDlg); show(ticket); $("#tName").focus();
}
$("#tDone").addEventListener("click", () => { cart = {}; saveCart(); form.reset(); hide(ticket); scrollTo(0, 0); if (!HERE) say("¡Gracias! Seguimos por WhatsApp"); });
$("#tEdit").addEventListener("click", () => { hide(ticket); show(cartDlg); });
renderCart();

/* =========================================================
   2) MOVIMIENTO — si algo falla aquí, el menú sigue usable
   ========================================================= */
try {
  /* logo vivo: dentro de <use> el CSS no alcanza a las piezas; se copian para poder moverlas */
  document.querySelectorAll('use[href="#logo"]').forEach(u => u.replaceWith(...$("#logo").cloneNode(true).childNodes));

  const logo = $(".top"), ring = $("#ring"), scene = $("#ringScene"), now = () => performance.now(), AUTO = 3200;
  /* en el teléfono no avanza solo: cambiaría de sabor justo cuando el dedo va a tocar */
  const touch = matchMedia("(pointer: coarse), (max-width: 767px)"), auto = () => !reduce.matches && !touch.matches;
  let cards = [], key = "chocos";
  let opt = "solo";   // opción del producto del centro; los demás siempre se ven solos
  const ringMenu = () => MENUS[key === "chocos" ? 1 : 0], optOf = i => i === active ? opt : "solo";
  let pos = 0, cw = 0, active = -1, tween = null, drag = null, idleUntil = 0, nextAuto = 0, raf = 0, last = 0, heroOn = true;

  function buildRing(k){
    key = k; RING = RINGS[k]; N = RING.length; active = -1; opt = "solo";
    ring.innerHTML = RING.map((f, i) => `<div class="ring-card" data-i="${i}" style="--s:${f.s};--k:${f.k}">
      ${ringMenu().art(f, `g${k}${i}`, true, pick(optOf(i)))}</div>`).join("");
    cards = [...ring.children];
    ring.insertAdjacentHTML("beforeend", `<div class="orbit">${Array.from({ length: 10 }, (_, i) =>
      `<i style="--a:${i * 36}deg;--y:${(((i * 7) % 11) / 10 - .5).toFixed(2)};--r:${(i * 53) % 180}deg;--cc:${RAIN.anis[0][i % 5]}"></i>`).join("")}</div>`);
    pos = 0; tween = null;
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
    const f = RING[active], m = ringMenu(), no = isOut(f);
    $("#nowPrice").textContent = no ? NO : money(m.price(pick(optOf(active)), m.P, f));
    $("#heroAdd").textContent = addText(optOf(active)); $("#heroAdd").hidden = !CAN_ORDER; $("#heroAdd").disabled = no;
    cards.forEach((c, i) => c.classList.toggle("out", isOut(RING[i])));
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
    if (still) root.style.setProperty("--panel", RING[i].s);   // recalcula toda la página: solo en reposo
    if (i !== active){
      if (active >= 0 && opt !== "solo") cards[active].innerHTML = ringMenu().art(RING[active], `g${key}${active}`, true, pick("solo"));   // el que se va vuelve a verse solo
      active = i; opt = "solo";
      const name = RING[i].name, meta = $(".now-meta");
      $("#flavorName").textContent = name;
      paintStock();
      $("#flavorLetters").innerHTML = [...name].map((ch, k) => `<span style="--i:${k}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
      meta.classList.remove("swap"); void meta.offsetWidth; meta.classList.add("swap");   // reinicia la animación
      $("#stage").style.setProperty("--len", name.length);
      wave(RING[i].s);
      cards.forEach((c, j) => c.classList.toggle("on", j === i));
      paintDabs($("#ringList"), RING[i], optOf(i));
    }
  }
  const moving = () => heroOn && (tween || drag || auto());
  function tick(t){
    if (tween){
      tween.t += Math.min(t - last, 34);   // un cuadro lento retrasa el giro, no lo hace saltar
      const p = clamp(tween.t / tween.d), e = 1 - (1 - p) ** 3;
      pos = tween.from + (tween.to - tween.from) * e;
      if (p >= 1) tween = null;
    } else if (dlg.open){
      nextAuto = t + AUTO;   // con el detalle abierto no cambia lo de atrás
    } else if (!drag && auto() && t > idleUntil && t > nextAuto){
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
  $("#ringList").addEventListener("click", e => { const b = e.target.closest(".dab"); if (b){ touched = true; choose(b.dataset.t); } });

  /* baño: la versión nueva cubre a la anterior con un borde que ondula (los chocos desde la punta, los vasos desde abajo) */
  function choose(t){
    const i = active, f = RING[i]; if (t === optOf(i)) return;
    opt = t; idleUntil = now() + 8000;
    paintDabs($("#ringList"), f, t); paintStock();
    const card = cards[i], html = ringMenu().art(f, `g${key}${i}`, true, pick(t)), box = card.querySelector(".photo"), tmp = document.createElement("div");
    tmp.innerHTML = html; const over = tmp.querySelector(".photo img");
    if (!box || !over || reduce.matches){ card.innerHTML = html; return; }
    box.querySelectorAll("img:not(:last-of-type)").forEach(el => el.remove());   // si aún se bañaba, se queda lo último
    const under = box.querySelector("img"), up = key === "helados"; under.style.clipPath = ""; over.style.clipPath = "inset(0 0 100% 0)"; box.append(over);
    const pour = () => { const t0 = now();
      (function frame(n){
        if (!over.isConnected || !under.isConnected) return;
        const v = clamp((n - t0) / 900), e = 1 - (1 - v) ** 3, edge = [];
        for (let x = 100; x >= 0; x -= 5) edge.push(`${x}% ${((up ? 1 - e : e) * 124 - 12 + Math.sin(x / 9 + v * 7) * 3.5 + Math.sin(x / 4) * 2).toFixed(1)}%`);
        const top = `polygon(-20% -20%,120% -20%,120% 0%,${edge},-20% 0%)`, low = `polygon(-20% 120%,120% 120%,120% 100%,${edge},-20% 100%)`;
        over.style.clipPath = up ? low : top; under.style.clipPath = up ? top : low;
        if (v < 1) return requestAnimationFrame(frame);
        over.style.clipPath = ""; under.remove();
      })(t0); };
    over.decode().then(pour, pour);
  }
  let touched = false;
  $("#heroAdd").addEventListener("click", () => {
    const m = ringMenu(), f = RING[active], t = optOf(active), img = cards[active].querySelector("img:last-of-type");
    touched = true; idleUntil = now() + 8000;
    added(`${MENUS.indexOf(m)}:${f.key}:${t}`, comboText(f.name, pick(t)));
    if (reduce.matches || !img || !img.animate) return;
    // una copia del producto vuela hasta "Mi pedido"
    const a = cards[active].getBoundingClientRect(), b = $("#cartOpen").getBoundingClientRect(), c = document.body.appendChild(img.cloneNode());
    c.className = "flying"; c.alt = ""; c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    c.animate([{ transform: "none" }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.1) rotate(40deg)`, opacity: .6 }], { duration: 600, easing: "cubic-bezier(.5,0,.7,.4)" }).onfinish = () => c.remove();
  });

  scene.addEventListener("pointerdown", e => {
    drag = { x: e.clientX, p: pos, moved: false }; tween = null; touched = true;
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
    if (i === active){ openItem(ringMenu(), i, $("#heroAdd"), optOf(i)); goTo(Math.round(pos)); }
    else jump(i);
  });
  scene.addEventListener("pointercancel", () => { if (drag){ drag = null; goTo(Math.round(pos)); } });

  /* secciones visibles: solo ellas se animan */
  const hero = $("#top"), end = $("#pedido");
  if ("IntersectionObserver" in window){
    new IntersectionObserver(es => es.forEach(e => {
      e.target.classList.toggle("live", e.isIntersecting);
      if (e.target === hero){ heroOn = e.isIntersecting; kick(); }
    })).observe(hero);
    const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("live", e.isIntersecting)), { rootMargin: "-1px" });   // -1px: tocar el borde no es verse
    live.observe(end);
    document.querySelectorAll(".menu").forEach(m => live.observe(m));
    // las tarjetas entran cuando llegan a la pantalla
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){
      e.target.classList.remove("wait"); seen.unobserve(e.target);
      e.target.querySelectorAll(".back img").forEach(i => i.loading = "eager");   // tapadas por la animación, el navegador no las pediría a tiempo
    } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".grid li").forEach(li => { li.classList.add("wait"); seen.observe(li); });
  } else [hero, end].forEach(el => el.classList.add("live"));

  function layout(){
    cw = fitCard(innerWidth, scene.clientHeight);
    root.style.setProperty("--c", cw + "px");
    drawRing();
  }

  touch.addEventListener && touch.addEventListener("change", kick);
  addEventListener("resize", layout);
  // el escenario cambia de alto también al girar el teléfono o al mostrarse/ocultarse la barra del navegador
  if ("ResizeObserver" in window) new ResizeObserver(() => layout()).observe(scene);
  reduce.addEventListener && reduce.addEventListener("change", () => { layout(); kick(); });
  document.fonts && document.fonts.ready.then(layout);
  buildRing("chocos"); layout(); kick();
  /* al abrir, una sola vez: el chocobanano entra solo y se baña de chocolate (cuesta lo mismo) */
  if (!reduce.matches) setTimeout(() => { if (!touched && key === "chocos" && active === 0 && heroOn && !tween && RING[0].extra === 0) choose("choco"); }, 1500);
} catch (err) {
  console.error("Animación desactivada:", err);
}

if (CONFIG.hoja){
  loadStock();
  // al volver a la pestaña se revisa otra vez, por si algo se acabó mientras tanto
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadStock(); });
}
