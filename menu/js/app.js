import { CONFIG, FLAVORS, CHOCOS } from "./config.js";
import { cupSVG, esc } from "./cup.js";
import { chocoSVG } from "./choco.js";
import { photoHTML, chocoPhotoHTML } from "./photo.js";
import { fitCard, offset, activeIndex, snapPos, cover } from "./ring.js";
import { toggleTopping, priceOf, chocoPrice, money, comboText } from "./pricing.js";

const $ = s => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
/* foto real del helado; si no hay de esa combinación, el dibujo con sus toppings */
const heladoArt = (f, uid, deco, st = {}) => photoHTML(f, st) || cupSVG(f, uid, deco, st);
const chocoArt = (f, uid, deco, st = {}) => chocoPhotoHTML(f, st) || chocoSVG(f, uid, deco, st);
/* anillo de la portada: muestra helados o chocos, según el selector */
const RINGS = { helados: FLAVORS.map(f => [f, heladoArt]), chocos: CHOCOS.map(f => [f, chocoArt]) };
let RING = RINGS.helados, N = RING.length;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

if (CONFIG.order){ $("#orderText").textContent = CONFIG.order; $("#orderBox").hidden = false; }

/* =========================================================
   1) MENÚ Y DIÁLOGO — lo esencial, va primero
   ========================================================= */
const fresh = () => ({ choco:false, mani:false, anis:false, hawa:false, solo:false });
/* cada sección del menú: sus productos, su barra "¿Cómo lo quieres?", su precio y su dibujo */
const MENUS = [
  { grid: $("#grid"), opts: $("#opts"), items: FLAVORS, P: CONFIG.prices, price: priceOf, art: heladoArt,
    toggle: toggleTopping, chips: ["choco", "mani", "anis", "hawa"],
    hint: "El extra es manía o anicillo, y va sobre el chocolate. La Hawaiana va sola.",
    fits: (f, o) => !o.st.hawa || !!f.hawaiana,
    options: [
      { id:"solo",  label:"Solo",                 st:{} },
      { id:"choco", label:"Con chocolate",        st:{ choco:true } },
      { id:"mani",  label:"Chocolate + manía",    st:{ choco:true, mani:true } },
      { id:"anis",  label:"Chocolate + anicillo", st:{ choco:true, anis:true } },
      { id:"hawa",  label:"Hawaiana",             st:{ hawa:true }, note:"limón y pepita · Piña y Mango" }
    ] },
  { grid: $("#chocoGrid"), opts: $("#chocoOpts"), items: CHOCOS, P: CONFIG.chocoPrices, price: chocoPrice, art: chocoArt,
    pill: o => o.st.mani || o.st.anis ? `<b>+${money(CONFIG.chocoPrices.extra)}</b>` : "",   // cada choco tiene su precio
    toggle: (s, k) => ({ ...toggleTopping(s, k), choco: false, solo: false }), chips: ["mani", "anis"],  // choco: el chocolate se da por incluido salvo "Solo"
    hint: "Puede ir solo o bañado en chocolate. Encima del chocolate, manía o anicillo.",
    fits: () => true,
    options: [
      { id:"solo",  label:"Solo",          st:{ solo:true } },
      { id:"choco", label:"Con chocolate", st:{} },
      { id:"mani", label:"+ manía",       st:{ mani:true } },
      { id:"anis", label:"+ anicillo",    st:{ anis:true } }
    ] }
];

MENUS.forEach((m, mi) => {
  m.pick = m.options[0];
  if (m.P) m.opts.innerHTML = `<legend>¿Cómo lo quieres?</legend>` + m.options.map((o, i) => `<label class="opt"><input type="radio" name="como${mi}" value="${i}" ${i ? "" : "checked"}>
    <span>${o.label}${o.note ? ` <small>${o.note}</small>` : ""}</span>${m.pill ? m.pill(o) : `<b>${money(m.price({ ...fresh(), ...o.st }, m.P))}</b>`}</label>`).join("");
  else m.opts.hidden = true;
  m.draw = () => {
    // solo se muestran los productos que admiten la opción elegida
    const st = { ...fresh(), ...m.pick.st };
    m.grid.innerHTML = m.items.map((f, i) => !m.fits(f, m.pick) ? "" : `<li style="--n:${i}"><button class="card" type="button" data-i="${i}" style="--s:${f.s};--k:${f.k}">
      ${m.P ? `<span class="card-price">${money(m.price(st, m.P, f))}</span>` : ""}
      <span class="card-art">${m.art(f, `m${mi}_${i}`, true, st)}</span>
      <span class="card-name">${esc(f.name)}</span>
      <span class="card-sub">${m.pick.label}</span>
    </button></li>`).join("");
  };
  m.opts.addEventListener("change", e => {
    m.pick = m.options[+e.target.value]; m.draw();
    e.target.closest(".opt").scrollIntoView({ block: "nearest", inline: "center", behavior: reduce.matches ? "auto" : "smooth" });
  });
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
  m.draw();
});

const dlg = $("#dlg");
let opener = null, menu = MENUS[0], cur = 0, state = fresh();

function updatePrice(){
  const f = menu.items[cur];
  $("#dArt").innerHTML = menu.art(f, "d", false, state);
  if (!menu.P) return;
  $("#dPrice").textContent = money(menu.price(state, menu.P, f));
  $("#dCombo").textContent = comboText(f.name, state);
  dlg.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", state[c.dataset.t] ? "true" : "false"));
}
function openItem(m, i, from){
  const f = m.items[i];
  menu = m; cur = i; opener = from; state = { ...fresh(), ...m.pick.st };
  dlg.querySelectorAll(".chip").forEach(c => c.hidden = !m.chips.includes(c.dataset.t) || (c.dataset.t === "hawa" && !f.hawaiana));
  $("#dHint").textContent = m.hint;
  $("#dPriceBox").hidden = !m.P;
  dlg.style.setProperty("--s", f.s);
  $("#dName").textContent = f.name;
  $("#dNote").textContent = f.note || ""; $("#dNote").hidden = !f.note;
  $("#dCopy").textContent = f.copy || ""; $("#dCopy").hidden = !f.copy;
  updatePrice();
  dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
}
dlg.addEventListener("click", e => {
  if (e.target === dlg || e.target.closest("[data-close]")) dlg.close ? dlg.close() : dlg.removeAttribute("open");
  const c = e.target.closest(".chip"); if (c){ state = menu.toggle(state, c.dataset.t); updatePrice(); }
});
dlg.addEventListener("close", () => opener && opener.focus());

/* =========================================================
   2) MOVIMIENTO — si algo falla aquí, el menú sigue usable
   ========================================================= */
try {
  const ring = $("#ring"), scene = $("#ringScene"), now = () => performance.now(), AUTO = 3200;
  let cards = [], key = "helados";
  let pos = 0, cw = 0, active = -1, tween = null, drag = null, idleUntil = 0, nextAuto = 0, raf = 0, heroOn = true;

  function buildRing(k){
    key = k; RING = RINGS[k]; N = RING.length;
    ring.innerHTML = RING.map(([f, art], i) => `<div class="ring-card" data-i="${i}" style="--s:${f.s};--k:${f.k}">
      ${art(f, `g${k}${i}`, true)}</div>`).join("");
    cards = [...ring.children];
    $("#ringDots").innerHTML = RING.map(() => "<span><i></i></span>").join("");
    $("#ringList").innerHTML = RING.map(([f], i) => `<button type="button" class="ring-chip" data-i="${i}" style="--s:${f.s};--j:${f.j2 || f.c2}">${esc(f.name)}</button>`).join("");
    const P = k === "chocos" ? CONFIG.chocoPrices : CONFIG.prices;
    $("#nowPrice").textContent = (k === "chocos" ? "" : "Desde ") + money(P.base);
    $("#nowKind").textContent = k === "chocos" ? "Bañado en chocolate" : "Vaso de helado";
    const cta = $("#heroCta"); cta.href = k === "chocos" ? "#chocos" : "#menu"; cta.textContent = k === "chocos" ? "Ver chocos" : "Ver helados";
    pos = Math.max(0, RING.findIndex(([f]) => f.photo)); tween = null; active = -1;   // abre con una foto real
    idleUntil = nextAuto = now() + AUTO;
  }

  function drawRing(){
    cards.forEach((c, i) => {
      const v = cover(offset(i, pos, N), cw);
      c.style.transform = `translate3d(${v.x.toFixed(1)}px,0,${v.z.toFixed(1)}px) rotateY(${v.ry.toFixed(1)}deg) scale(${v.scale.toFixed(3)})`;
      c.style.opacity = v.opacity; c.style.zIndex = v.zIndex;
    });
    const i = activeIndex(pos, N);
    if (i !== active){
      active = i;
      const name = RING[i][0].name, meta = $(".now-meta");
      $("#flavorName").textContent = name;
      if (key === "chocos") $("#nowPrice").textContent = money(chocoPrice({}, CONFIG.chocoPrices, RING[i][0]));
      $("#flavorLetters").innerHTML = [...name].map((ch, k) => `<span style="--i:${k}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
      meta.classList.remove("swap"); void meta.offsetWidth; meta.classList.add("swap");   // reinicia la animación
      $("#nowCount").textContent = `${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
      root.style.setProperty("--panel", RING[i][0].s);
      cards.forEach((c, j) => c.classList.toggle("on", j === i));
      [...$("#ringDots").children].forEach((d, j) => d.className = j === i ? "on" : j < i ? "done" : "");
      const list = $("#ringList");
      [...list.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i));
      // en celular la lista se desliza: deja el actual a la vista sin mover la página
      if (list.scrollWidth > list.clientWidth){ const b = list.children[i]; list.scrollTo({ left: b.offsetLeft - (list.clientWidth - b.offsetWidth) / 2, behavior: reduce.matches ? "auto" : "smooth" }); }
    }
  }
  const moving = () => heroOn && (tween || drag || !reduce.matches);
  function tick(t){
    if (tween){
      const p = clamp((t - tween.t0) / tween.d), e = 1 - (1 - p) ** 3;
      pos = tween.from + (tween.to - tween.from) * e;
      if (p >= 1) tween = null;
    } else if (!drag && !reduce.matches && t > idleUntil && t > nextAuto){
      goTo(Math.round(pos) + 1, false);   // avance automático
    }
    drawRing();
    raf = moving() ? requestAnimationFrame(tick) : 0;
  }
  const kick = () => { if (!raf && moving()) raf = requestAnimationFrame(tick); };

  function goTo(to, byUser = true){
    if (byUser) idleUntil = now() + 5000;
    nextAuto = now() + AUTO;
    $("#ringDots").classList.toggle("run", !byUser && !reduce.matches);
    if (reduce.matches){ tween = null; pos = to; drawRing(); return; }
    tween = { from: pos, to, t0: now(), d: 700 }; kick();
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
    if (i === active){ const m = MENUS[key === "chocos" ? 1 : 0], keep = m.pick; m.pick = m.options[0]; openItem(m, i, $("#heroCta")); m.pick = keep; goTo(Math.round(pos)); }
    else jump(i);
  });
  scene.addEventListener("pointercancel", () => { if (drag){ drag = null; goTo(Math.round(pos)); } });

  /* partículas del panel: gotitas, cristalitos y confeti */
  const conf = ["#FFD6E0","#FFE0CC","#FFF3C4","#CDEFE0","#D4EAFB","#E3D4F5"];
  $("#drops").innerHTML = Array.from({ length: 22 }, (_, i) => {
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
    const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("live", e.isIntersecting)));
    live.observe(burst); live.observe(end);
  } else [hero, burst, end].forEach(el => el.classList.add("live"));

  /* scroll: texto editorial y panel que se expande */
  const t1 = $("#heroTitle .t1"), t2 = $("#heroTitle .t2"), panel = $("#burstPanel"), phrase = $("#burstPhrase");
  let burstTop = 0, burstRange = 1, ticking = false;

  function onScroll(){
    ticking = false;
    const y = scrollY, W = innerWidth, H = innerHeight, still = reduce.matches;
    // al bajar, cada línea del título se va hacia su lado
    t1.style.transform = still ? "" : `translate3d(${-y * .6}px,0,0)`;
    t2.style.transform = still ? "" : `translate3d(${y * .6}px,0,0)`;
    // panel: del tamaño de una tarjeta a pantalla completa (esquinas fuera de la pantalla al final)
    const p = clamp((y - burstTop) / (burstRange * .6)), e = still ? 1 : 1 - (1 - p) ** 3;
    const sx = cw / (W + 240), sy = cw * 1.38 / (H + 240);
    panel.style.transform = `scale(${sx + (1 - sx) * e},${sy + (1 - sy) * e})`;
    const o = still ? 1 : clamp((p - .55) / .35);
    phrase.style.opacity = o;
    phrase.style.transform = `translate3d(0,${(1 - o) * 24}px,0)`;
  }
  addEventListener("scroll", () => { if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  function layout(){
    cw = fitCard(innerWidth, scene.clientHeight);   // el escenario entre las dos líneas del título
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
