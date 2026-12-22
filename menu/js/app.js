import { CONFIG, FLAVORS, CHOCOS } from "./config.js";
import { cupSVG, esc } from "./cup.js";
import { chocoSVG } from "./choco.js";
import { photoHTML, chocoPhotoHTML } from "./photo.js";
import { fitCard, offset, activeIndex, snapPos, cover } from "./ring.js";
import { pick, priceOf, chocoPrice, money, comboText, waLink } from "./pricing.js";
import { total, clean, orderText } from "./cart.js";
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
/* cada sección del menú: en la carta todo se ve solo; al tocarlo pregunta cómo lo quieres */
const MENUS = [
  { grid: $("#grid"), items: FLAVORS, P: CONFIG.prices, price: priceOf, art: heladoArt, st: {} },
  { grid: $("#chocoGrid"), items: CHOCOS, P: CONFIG.chocoPrices, price: chocoPrice, art: chocoArt, st: { solo: true } }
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

/* "¿Cómo lo quieres?": sale al agregar, en la portada y en la carta. Cada opción lleva su cuenta con − y +, directo en el pedido: se piden varias de una vez */
const OPTS = [["solo", "Solo"], ["choco", "Con chocolate"], ["mani", "Con chocolate y manía"], ["anis", "Con chocolate y anicillo"], ["hawa", "Hawaiana"]];
const dlg = $("#dlg");
let editing = false, opener = null, flyFrom = null, before = {}, menu = MENUS[0], cur = 0;

/* sin producto no se puede pedir */
function updateOrder(){
  const no = isOut(menu.items[cur]);
  $("#dOut").hidden = !no; $("#dHow").hidden = $("#dOps").hidden = no; $("#dDone").hidden = no || !CAN_ORDER;
  $("#dArt").classList.toggle("out", no);
}
function openItem(m, i, from, { edit = false, art = from } = {}){
  const f = m.items[i], opts = OPTS.filter(([t]) => t !== "hawa" || f.hawaiana);
  menu = m; cur = i; opener = from; editing = edit; flyFrom = art; before = { ...cart };
  dlg.style.setProperty("--s", f.s); dlg.style.setProperty("--n", opts.length);
  $("#dArt").innerHTML = m.art(f, "d", false, pick("solo"));
  $("#dName").textContent = f.name;
  $("#dCopy").textContent = f.copy || ""; $("#dCopy").hidden = !f.copy;
  $("#dOps").innerHTML = opts.map(([t, text]) => `<div class="op" data-t="${t}">
      <span class="op-art" aria-hidden="true">${m.art(f, `o${t}`, false, pick(t))}</span>
      <span class="op-name">${text}<small>${money(m.price(pick(t), m.P, f))}</small></span>
      ${CAN_ORDER ? `<span class="qty"><button type="button" data-d="-1" aria-label="Quitar uno: ${text}">−</button><b></b><button type="button" data-d="1" aria-label="Agregar uno: ${text}">+</button></span>` : ""}</div>`).join("");
  updateOrder(); paintOps();
  show(dlg);
}
const show = d => d.showModal ? d.showModal() : d.setAttribute("open", ""), hide = d => d.close ? d.close() : d.removeAttribute("open");
dlg.addEventListener("click", e => {
  if (e.target === dlg || e.target.closest("[data-close]")) hide(dlg);
  const o = e.target.closest(".op"); if (!o || !CAN_ORDER) return;
  // todo el renglón suma uno; solo el "−" quita
  const { t } = o.dataset, d = +(e.target.closest("[data-d]")?.dataset.d || 1);
  addToCart(itemId(t), d); paintOps();
  if (!o.classList.contains("has")) o.querySelector('[data-d="1"]').focus();   // el "−" se escondió
});
/* cerrar de cualquier forma conserva lo escogido */
dlg.addEventListener("close", () => {
  if (!editing) toBag(OPTS.map(([t]) => [t, (cart[itemId(t)] || 0) - (before[itemId(t)] || 0)]).filter(([, n]) => n > 0));
  // la lista del pedido se volvió a dibujar: el foco vuelve a ese producto
  (opener?.isConnected ? opener : $(`#lines [data-id^="${itemId("")}"] .edit`) || $("#cartTitle")).focus();
});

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
/* lo que ya se lleva del producto abierto */
const itemId = t => `${MENUS.indexOf(menu)}:${menu.items[cur].key}:${t}`, inCart = () => cartLines().filter(l => l.id.startsWith(itemId("")));
function paintOps(){
  $("#dOps").querySelectorAll(".op").forEach(o => {
    const q = cart[itemId(o.dataset.t)] || 0; o.classList.toggle("has", q > 0);
    if (CAN_ORDER) o.querySelector("b").textContent = q;
  });
  const lines = inCart(), n = lines.reduce((s, l) => s + l.qty, 0);
  $("#dSum").textContent = n ? `Listo: ${n} por ${money(total(lines))}` : editing ? "Listo" : "Toca + en los que quieras";
  $("#dDone").disabled = !n && !editing;
}
function addToCart(id, d){
  cart[id] = (cart[id] || 0) + d;
  if (cart[id] < 1) delete cart[id];
  saveCart();
}
function saveCart(){
  try { sessionStorage.setItem("pedido", JSON.stringify(cart)); } catch {}
  renderCart();
}
let toastT, peekT;
/* lo agregado cae en la bolsa, uno por uno; luego la barra se abre y enseña qué se agregó. "adds": [opción, cuántos] */
function toBag(adds){
  if (!adds.length) return;
  const m = menu, f = m.items[cur], n = adds.reduce((s, [, q]) => s + q, 0), bag = $("#cartOpen svg"), badge = $("#cartN"), all = +badge.textContent;
  const art = t => m.art(f, `b${t}`, false, pick(t));
  const open = () => {
    if (document.querySelector("dialog[open]")) return;
    $("#peekArt").innerHTML = adds.slice(0, 3).map(([t]) => `<span style="--s:${f.s}">${art(t)}</span>`).join("");
    $("#peekText").innerHTML = `${n} x ${esc(f.name)}<small>Llevas ${money(total(cartLines().filter(l => !l.out)))}</small>`;
    $("#peek").hidden = false; clearTimeout(peekT); peekT = setTimeout(closePeek, 5000);
  };
  const fly = adds.flatMap(([t, q]) => Array(q).fill(t)).slice(0, 6);   // con más de 6 ya cansa: el último trae el resto
  if (reduce.matches || !bag.animate) return open();
  closePeek();
  const a = flyFrom.getBoundingClientRect(), b = bag.getBoundingClientRect(), w = Math.min(a.width, 150), h = w * 4 / 3;
  const x = a.left + a.width / 2, y = a.top + a.height / 2, dx = b.left + b.width / 2 - x, dy = b.top + b.height / 2 - y, up = Math.min(y - h / 2, 140);
  badge.textContent = all - n; badge.hidden = all === n;
  fly.forEach((t, i) => {
    const tmp = document.createElement("div"); tmp.innerHTML = art(t);
    const el = document.body.appendChild(tmp.querySelector("img, svg")), last = i === fly.length - 1;
    el.setAttribute("class", "flying"); el.setAttribute("aria-hidden", "true"); el.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`;
    // sube, da la vuelta y cae: puntos de una curva
    const path = Array.from({ length: 13 }, (_, k) => { const p = k / 12;
      return { transform: `translate(${dx * p}px,${dy * p * p - up * 4 * p * (1 - p)}px) rotate(${p * 200}deg) scale(${1 - p * .82})`, opacity: k ? 1 : 0 }; });
    el.animate(path, { duration: 720, delay: i * 150, easing: "cubic-bezier(.3,.1,.7,.9)", fill: "backwards" }).onfinish = () => {
      el.remove(); badge.hidden = false; badge.textContent = last ? all : all - n + i + 1;
      bag.animate([{ transform: "none" }, { transform: "translateY(4px) scale(1.35,.7)" }, { transform: "translateY(-5px) scale(.88,1.2)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
      if (last){ renderCart(); setTimeout(open, 260); }
    };
  });
}
function closePeek(){
  clearTimeout(peekT); if (document.activeElement === $("#peek")) $("#cartOpen").focus();
  $("#peek").hidden = true;
}
$("#peek").addEventListener("click", () => $("#cartOpen").click());
function say(text){
  const t = $("#toast"); t.textContent = text; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600);
}
$("#cartOpen").addEventListener("click", () => { $("#toast").classList.remove("on"); closePeek(); show(cartDlg); $("#cartTitle").focus(); });
cartDlg.addEventListener("click", e => {
  if (e.target === cartDlg || e.target.closest("[data-close]")) return hide(cartDlg);
  const ed = e.target.closest(".edit");
  if (ed){
    const { id } = ed.closest("li").dataset, [mi, key] = id.split(":"), m = MENUS[mi];
    return openItem(m, m.items.findIndex(x => x.key === key), ed, { edit: true });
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

  const logo = $(".top"), ring = $("#ring"), scene = $("#ringScene"), now = () => performance.now(), AUTO = 4500, PAUSA = 10000;   // cambia solo cada AUTO; si el cliente lo usa, espera PAUSA
  let cards = [], key = "chocos";
  let opt = "solo";   // opción del producto del centro; los demás siempre se ven solos
  const ringMenu = () => MENUS[key === "chocos" ? 1 : 0], optOf = i => i === active ? opt : "solo";
  let pos = 0, cw = 0, active = -1, tween = null, drag = null, idleUntil = 0, raf = 0, last = 0, heroOn = true;

  function buildRing(k){
    key = k; RING = RINGS[k]; N = RING.length; active = -1; opt = "solo";
    ring.innerHTML = RING.map((f, i) => `<div class="ring-card" data-i="${i}" style="--s:${f.s};--k:${f.k}">
      ${ringMenu().art(f, `g${k}${i}`, true, pick(optOf(i)))}</div>`).join("");
    cards = [...ring.children];
    pos = 0; tween = null;
    idleUntil = now() + AUTO;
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
    $("#heroAdd").hidden = !CAN_ORDER; $("#heroAdd").disabled = no;
    cards.forEach((c, i) => c.classList.toggle("out", isOut(RING[i])));
  }
  onStock = paintStock;

  function drawRing(){
    cards.forEach((c, i) => {
      const v = cover(offset(i, pos, N), cw);
      c.style.transform = `translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px) scale(${v.scale.toFixed(3)})`;
      c.style.opacity = v.opacity; c.style.zIndex = v.zIndex;
    });
    // al girar, el destino se activa desde el principio: su vuelta y el giro van juntos
    const i = activeIndex(tween ? tween.to : pos, N), still = !tween && !drag;
    logo.classList.toggle("still", !still);   // el logo es SVG: si se mueve a la vez, se traba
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
    }
  }
  const moving = () => heroOn && (tween || drag);
  function tick(t){
    if (tween){
      tween.t += Math.min(t - last, 34);   // un cuadro lento retrasa el giro, no lo hace saltar
      const p = clamp(tween.t / tween.d), e = 1 - (1 - p) ** 3;
      pos = tween.from + (tween.to - tween.from) * e;
      if (p >= 1) tween = null;
    }
    last = t;
    drawRing();
    raf = moving() ? requestAnimationFrame(tick) : 0;
  }
  const kick = () => { if (!raf && moving()) last = now(), raf = requestAnimationFrame(tick); };

  function goTo(to, byUser = true){
    idleUntil = now() + (byUser ? PAUSA : AUTO);
    if (reduce.matches){ tween = null; pos = to; drawRing(); return; }
    tween = { from: pos, to, t: 0, d: 800 }; kick();
  }
  /* avance automático: con un reloj y no dibujando sin parar, para no gastar batería */
  setInterval(() => {
    if (reduce.matches || !heroOn || document.hidden || tween || drag) return;
    if (document.querySelector("dialog[open]")) idleUntil = now() + PAUSA;   // con una ventana abierta no cambia lo de atrás
    else if (now() > idleUntil) goTo(Math.round(pos) + 1, false);
  }, 250);
  const step = dir => goTo(snapPos(tween ? tween.to : pos, dir));
  // ir a la tarjeta i por el camino más corto
  const jump = i => goTo(Math.round(pos) + Math.round(offset(i, Math.round(pos), N)));

  $("#ringPick").addEventListener("change", e => { buildRing(e.target.value); drawRing(); kick(); });
  $("#ringPrev").onclick = () => step(-1);
  $("#ringNext").onclick = () => step(1);

  /* baño: la versión nueva cubre a la anterior con un borde que ondula (los chocos desde la punta, los vasos desde abajo) */
  function choose(t){
    const i = active, f = RING[i]; if (t === optOf(i)) return;
    opt = t; idleUntil = now() + AUTO;
    paintStock();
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
  const ask = () => { touched = true; openItem(ringMenu(), active, $("#heroAdd"), { art: cards[active] }); };
  $("#heroAdd").addEventListener("click", ask);
  scene.addEventListener("pointerdown", e => {
    drag = { x: e.clientX, p: pos, moved: false }; tween = null; touched = true;
    scene.setPointerCapture(e.pointerId); kick();
  });
  scene.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) drag.moved = true;
    pos = drag.p - dx / (cw * .9);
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
    if (i === active){ ask(); goTo(Math.round(pos)); }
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
