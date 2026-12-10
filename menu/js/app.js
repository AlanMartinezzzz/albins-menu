import { CONFIG, FLAVORS } from "./config.js";
import { cupSVG } from "./cup.js";

const $ = s => document.querySelector(s);
const stage = $("#stage"), tabsEl = $("#tabs"), uline = $("#uline"), rail = $("#rail"), dock = $("#dock");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const N = FLAVORS.length;
let cur = 0, busy = false, mobile = false, sc = 1;
const state = { choco:false, mani:false, anis:false };

$("#brandName").textContent = CONFIG.brand;
const money = v => "Q" + v.toFixed(2);

/* ---------- composición (px de diseño) ---------- */
const LAYOUT = {
  desk: { pw:1440, ph:900, cup:{x:570,y:150,w:300}, shadow:{x:590,y:640,w:260,h:44}, titleMid:443, cap:424, maxW:1400,
    pieces:[[325,205,96,-20],[1000,176,138,22],[242,491,144,18],[1189,425,118,-36],[975,601,90,53],[-38,585,257,-44],[1285,28,202,68]] },
  mob:  { pw:640, ph:620, cup:{x:180,y:62,w:280}, shadow:{x:205,y:524,w:230,h:36}, titleMid:292, cap:300, maxW:600,
    pieces:[[40,96,74,-20],[470,70,96,22],[18,352,96,18],[506,320,86,-36],[438,500,66,53],[-70,470,180,-44],[520,-50,150,68]] }
};
const DETAIL = new Set([0,3,5,6]); // posiciones 1,4,6,7

function slideHTML(f, i, L){
  const h = L.cup.w*430/240;
  const pieces = L.pieces.map(([x,y,s,rot],p)=>{
    const em = f.mix ? f.mix[p % f.mix.length] : (DETAIL.has(p) ? f.d : f.f);
    const edge = p >= 5;
    return `<div class="piece ${edge?"edge":""}" data-l="${edge?"edge":"fruit"}" aria-hidden="true"
      style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;font-size:${s*.86}px">
      <span style="--r:${rot+6*i}deg;--dur:${5+(p%3)}s;--dl:-${p*.7}s">${em}</span></div>`;
  }).join("");
  return `<div class="plane">
    <h2 class="title" data-l="title">${f.name}</h2>
    <div class="shadow" data-l="shadow" style="left:${L.shadow.x}px;top:${L.shadow.y}px;width:${L.shadow.w}px;height:${L.shadow.h}px"></div>
    <div class="cup" data-l="cup" style="left:${L.cup.x}px;top:${L.cup.y}px;width:${L.cup.w}px;height:${h}px">${cupSVG(f, f.key, CONFIG.brand)}</div>
    ${pieces}
  </div>`;
}

/* ---------- construir ---------- */
FLAVORS.forEach((f,i)=>{
  const s = document.createElement("section");
  s.className = "slide"; s.id = "slide-"+f.key;
  s.style.setProperty("--s", f.s); s.style.setProperty("--k", f.k);
  s.setAttribute("aria-roledescription","sabor"); s.setAttribute("aria-label", `${f.name}, ${i+1} de ${N}`);
  stage.appendChild(s);
  const b = document.createElement("button");
  b.className = "tab"; b.textContent = f.name; b.dataset.i = i; b.setAttribute("aria-pressed","false");
  b.setAttribute("aria-controls", s.id);
  tabsEl.appendChild(b);
});
const slides = [...stage.children], tabs = [...tabsEl.querySelectorAll(".tab")];

let lastMode = null;
function layout(){
  const W = innerWidth, H = innerHeight;
  mobile = W <= 820 || H > W;
  const mode = mobile ? "mob" : "desk", L = LAYOUT[mode];
  if (mode !== lastMode){ slides.forEach((s,i)=> s.innerHTML = slideHTML(FLAVORS[i], i, L)); lastMode = mode; }
  let cy;
  if (mobile){
    const top = rail.getBoundingClientRect().bottom + 4, bot = dock.getBoundingClientRect().top - 4;
    const rh = Math.max(1, bot - top);
    sc = Math.min(W/L.pw, rh/L.ph); cy = top + rh/2;
  } else { sc = Math.min(W/L.pw, H/L.ph); cy = H/2; }
  document.documentElement.style.cssText += `;--pw:${L.pw}px;--ph:${L.ph}px;--sc:${sc};--cy:${cy}px`;
  fitTitles(L, W);
  moveUnderline();
}

/* Ajuste óptico del título con Canvas */
const cvs = document.createElement("canvas").getContext("2d");
function fitTitles(L, W){
  const maxW = mobile ? Math.min(L.maxW, .92*W/sc) : Math.min(L.maxW, .96*W/sc);
  slides.forEach((s,i)=>{
    const t = s.querySelector(".title"), name = FLAVORS[i].name;
    const ls = name.length > 6 ? -.045 : -.028;
    cvs.font = `400 100px "Instrument Serif", Georgia, serif`;
    let w;
    if ("letterSpacing" in cvs){ cvs.letterSpacing = (ls*100)+"px"; const m = cvs.measureText(name); w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; }
    else { const m = cvs.measureText(name); w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + ls*100*(name.length-1); }
    const fs = Math.min(L.cap, 100*maxW/Math.max(1,w));
    t.style.fontSize = fs+"px"; t.style.letterSpacing = ls+"em";
    t.style.top = (L.titleMid - .53*fs)+"px";
  });
}

/* ---------- selección ---------- */
function applyChrome(i){
  const f = FLAVORS[i];
  document.documentElement.style.setProperty("--surface", f.s);
  document.documentElement.style.setProperty("--ink", f.k);
  document.querySelector('meta[name="theme-color"]').content = f.s;
  tabs.forEach((t,j)=>t.setAttribute("aria-pressed", j===i ? "true":"false"));
  slides.forEach((s,j)=>{ const on = j===i; s.toggleAttribute("inert", !on); s.setAttribute("aria-hidden", on?"false":"true"); });
  $("#mobname").textContent = f.name;
  moveUnderline(); updatePrice(false);
  tabs[i].scrollIntoView({ block:"nearest", inline:"center", behavior: reduce.matches ? "auto" : "smooth" });
}
function moveUnderline(){
  const t = tabs[cur]; if (!t) return;
  uline.style.width = t.offsetWidth+"px";
  uline.style.transform = `translateX(${t.offsetLeft}px)`;
}

/* curva del corte (tiempo normalizado, fracción cubierta) */
const K = [[0,0],[.031,.006],[.134,.012],[.206,.023],[.278,.047],[.34,.07],[.412,.105],[.485,.158],[.546,.246],[.583,.55],[.62,.825],[.69,.9],[.79,.94],[.85,.956],[.93,.975],[1,1]];
function covered(t){
  for (let i=0;i<K.length-1;i++){
    const [t0,c0]=K[i],[t1,c1]=K[i+1];
    if (t <= t1){ let u=(t-t0)/(t1-t0); u=u*u*(3-2*u); return c0+(c1-c0)*u; }
  }
  return 1;
}
const IN_OFF = { title:.40, shadow:.30, cup:.15, fruit:.55, edge:.75 };

function go(to, dir){
  to = (to + N) % N;
  if (busy || to === cur) return;
  const old = slides[cur], nw = slides[to];
  if (!dir) dir = to > cur ? 1 : -1;
  cur = to; applyChrome(cur);
  slides.forEach(s=>s.classList.remove("arrive"));
  if (reduce.matches){ old.classList.remove("on"); nw.classList.add("on"); return; }
  busy = true;
  nw.classList.add("on"); nw.style.zIndex = 1; old.style.zIndex = 2;
  const W = innerWidth, oldL = [...old.querySelectorAll("[data-l]")], newL = [...nw.querySelectorAll("[data-l]")];
  const t0 = performance.now(), D = 970;
  const frame = now => {
    const t = Math.min(1, (now - t0)/D), c = covered(t);
    old.style.clipPath = dir > 0 ? `inset(0 ${c*100}% 0 0)` : `inset(0 0 0 ${c*100}%)`;
    const o = -dir * .14 * W * c / sc;
    oldL.forEach(el => el.style.translate = `${o}px 0`);
    const p = Math.min(1, Math.max(0, (t - .5) / .42)), decay = (1-p)*(1-p);
    newL.forEach(el => el.style.translate = `${dir * IN_OFF[el.dataset.l] * W * decay / sc}px 0`);
    if (t < 1) requestAnimationFrame(frame);
    else {
      old.classList.remove("on");
      [old, nw].forEach(s => { s.style.clipPath = ""; s.style.zIndex = ""; });
      [...oldL, ...newL].forEach(el => el.style.translate = "");
      busy = false;
    }
  };
  requestAnimationFrame(frame);
}

/* ---------- toppings y precio ---------- */
function priceNow(){
  if (state.mani || state.anis) return CONFIG.prices.topping;
  if (state.choco) return CONFIG.prices.choco;
  return CONFIG.prices.base;
}
function updatePrice(bump){
  const b = $("#price"), v = money(priceNow());
  if (b.textContent !== v){ b.textContent = v; if (bump){ b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } }
  const extras = [state.choco && "chocolate", state.mani && "manía", state.anis && "anicillo"].filter(Boolean);
  $("#combo").textContent = [FLAVORS[cur].name, ...extras].join(" · ");
  document.body.classList.toggle("t-choco", state.choco);
  document.body.classList.toggle("t-mani", state.mani);
  document.body.classList.toggle("t-anis", state.anis);
  const top = state.mani || state.anis;
  document.querySelectorAll(".chip").forEach(c=>{
    const k = c.dataset.t; c.setAttribute("aria-pressed", state[k] ? "true" : "false");
    const em = c.querySelector("em");
    if (k === "choco") em.textContent = top ? "incluido" : "+" + money(CONFIG.prices.choco - CONFIG.prices.base);
    else em.textContent = top && !state[k] ? "incluido" : money(CONFIG.prices.topping);
  });
}
document.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => {
  const k = c.dataset.t;
  if (k === "choco"){ state.choco = !state.choco; if (!state.choco){ state.mani = state.anis = false; } }
  else { state[k] = !state[k]; if (state[k]) state.choco = true; }   // manía/anicillo van sobre el chocolate
  updatePrice(true); hold(30000);
}));

/* ---------- autoplay ---------- */
let holdUntil = performance.now() + 6000, lastAdv = performance.now();
const hold = ms => { holdUntil = Math.max(holdUntil, performance.now() + ms); };
const dialogs = [$("#dlgNotes"), $("#dlgHouse")];
setInterval(()=>{
  const now = performance.now();
  if (document.hidden || busy || dialogs.some(d=>d.open) || now < holdUntil) { if (now < holdUntil) lastAdv = now; return; }
  if (now - lastAdv >= 3500){ lastAdv = now; go(cur+1, 1); }
}, 200);

/* ---------- controles ---------- */
const nav = (to, dir) => { hold(12000); go(to, dir); };
$("#prev").onclick = () => nav(cur-1, -1);
$("#next").onclick = () => nav(cur+1, 1);
tabs.forEach(t => t.onclick = () => nav(+t.dataset.i));
addEventListener("keydown", e => {
  if (dialogs.some(d=>d.open)) return;
  if (e.key === "ArrowRight") nav(cur+1, 1);
  if (e.key === "ArrowLeft")  nav(cur-1, -1);
});
let px = null;
stage.addEventListener("pointerdown", e => { if (dialogs.some(d=>d.open)) return; px = { x:e.clientX, y:e.clientY }; });
addEventListener("pointerup", e => {
  if (!px) return; const dx = e.clientX - px.x, dy = e.clientY - px.y; px = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) nav(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
});
addEventListener("pointercancel", () => px = null);

/* ---------- paneles ---------- */
let opener = null;
function priceList(){
  const P = CONFIG.prices, p = priceNow();
  return [["Smooth solo", P.base], ["Con chocolate", P.choco], ["Chocolate + manía o anicillo", P.topping]]
    .map(([n,v]) => `<li class="${v===p?"cur":""}"><span>${n}</span><b>${money(v)}</b></li>`).join("");
}
function openDlg(d){ opener = document.activeElement; hold(6000); d.showModal(); }
dialogs.forEach(d=>{
  d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  d.addEventListener("close", () => { hold(6000); opener && opener.focus && opener.focus(); });
});
$("#notes").onclick = () => {
  const i = cur, f = FLAVORS[i];
  const art = $("#nArt"); art.style.setProperty("--s", f.s); art.innerHTML = cupSVG(f, "dlg", CONFIG.brand);
  $("#nTitle").textContent = f.name; $("#nNote").textContent = f.note; $("#nCopy").textContent = f.copy;
  $("#nPrices").innerHTML = priceList();
  openDlg($("#dlgNotes"));
};
$("#house").onclick = () => {
  $("#hTitle").textContent = CONFIG.brand; $("#hCopy").textContent = CONFIG.about;
  $("#hPrices").innerHTML = priceList();
  $("#hFlv").innerHTML = FLAVORS.map(f=>`<span>${f.f} ${f.name}</span>`).join("");
  openDlg($("#dlgHouse"));
};
$("#brand").onclick = e => { e.preventDefault(); $("#house").click(); };

/* ---------- inicio ---------- */
addEventListener("resize", layout);
layout();
slides[0].classList.add("on"); if (!reduce.matches) slides[0].classList.add("arrive");
applyChrome(0);
document.fonts && document.fonts.load('400 100px "Instrument Serif"').then(layout).catch(()=>{});
document.fonts && document.fonts.ready.then(layout);
