function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => [...s].reduce((a,c)=>Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261);
const f1 = n => n.toFixed(1);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- el vaso (SVG) ---------- */
export function cupSVG(f, uid, brand){
  const r = rng(hash(f.key));
  const body = "M22 74 L48 338 Q120 348 192 338 L218 74 Z";
  const dome = "M21 78 C28 42 70 26 120 24 C170 26 212 42 219 78 Z";
  let specks = "", chunks = "", sprinkles = "", nuts = "";
  for (let i=0;i<110;i++){
    const x=26+r()*188, y=30+r()*305, rad=.6+r()*2.4;
    const c=[f.sp,"rgba(255,255,255,.55)",f.j2][i%3];
    specks += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="${c}" opacity="${(.3+r()*.55).toFixed(2)}"/>`;
  }
  for (let i=0;i<16;i++){
    const x=34+r()*172, y=60+r()*270;
    chunks += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(4+r()*7)}" ry="${f1(3+r()*5)}" fill="${i%2?f.j2:f.sp}" opacity=".35" transform="rotate(${(r()*180)|0} ${f1(x)} ${f1(y)})"/>`;
  }
  const domeTop = x => { const u=(x-120)/98; return 78-54*(1-u*u); };
  const cols = ["#FF4D6D","#FFD23F","#3EC1F3","#7BD389","#B57BFF","#FF9F1C","#FFFFFF"];
  for (let i=0;i<52;i++){
    const x=32+r()*176, t=domeTop(x), y=t+3+r()*Math.max(4,(80-t)*.6), w=7+r()*4, a=(r()*180)|0;
    sprinkles += `<g class="sp" style="--d:${(r()*420)|0}ms"><rect x="${f1(x-w/2)}" y="${f1(y-1.6)}" width="${f1(w)}" height="3.2" rx="1.6" fill="${cols[i%cols.length]}" transform="rotate(${a} ${f1(x)} ${f1(y)})"/></g>`;
  }
  for (let i=0;i<34;i++){
    const x=34+r()*172, t=domeTop(x), y=t+4+r()*Math.max(4,(80-t)*.55), a=(r()*180)|0;
    const rx=3+r()*2.6, ry=2.2+r()*1.6;
    nuts += `<g class="pn" style="--d:${(r()*420)|0}ms"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#D9A35F" stroke="#9C6A2E" stroke-width=".8" transform="rotate(${a} ${f1(x)} ${f1(y)})"/><circle cx="${f1(x-1)}" cy="${f1(y-1)}" r="1" fill="#F3D39C"/></g>`;
  }
  const cap = "M21 78 C28 42 70 26 120 24 C170 26 212 42 219 78 L216 86 Q210 104 203 88 L184 90 Q176 122 167 91 L138 93 Q130 136 121 93 L92 92 Q84 112 76 91 L52 89 Q44 108 37 88 L24 86 Z";
  return `<svg viewBox="0 -70 240 430" role="img" aria-label="Vaso de smooth de ${esc(f.name)}">
  <defs>
    <clipPath id="c${uid}"><path d="${body}"/><path d="${dome}"/></clipPath>
    <linearGradient id="j${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f.j}"/><stop offset="1" stop-color="${f.j2}"/></linearGradient>
    <linearGradient id="v${uid}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
    <linearGradient id="w${uid}" x1="0" x2="1"><stop offset="0" stop-color="#F3D7A6"/><stop offset=".5" stop-color="#E6BF84"/><stop offset="1" stop-color="#C99C5E"/></linearGradient>
    <linearGradient id="g${uid}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".2" stop-color="#fff" stop-opacity=".06"/><stop offset=".8" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".28"/></linearGradient>
    <linearGradient id="h${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E3B1F"/><stop offset="1" stop-color="#3C1D0D"/></linearGradient>
  </defs>
  <g transform="translate(130 -66) rotate(6)">
    <rect width="15" height="300" rx="3" fill="url(#w${uid})"/>
    <text x="5" y="22" transform="rotate(90 5 22)" font-family="Inter,sans-serif" font-size="9" font-style="italic" fill="#7A5530" letter-spacing="1">${esc(brand)}</text>
  </g>
  <g clip-path="url(#c${uid})">
    <rect x="0" y="18" width="240" height="340" fill="url(#j${uid})"/>
    ${chunks}${specks}
    <rect x="0" y="18" width="240" height="340" fill="url(#v${uid})"/>
    <path d="M40 60 C70 36 110 30 140 32" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>
    <g class="cap"><path d="${cap}" fill="url(#h${uid})"/><path d="M52 52 C80 34 112 30 136 31" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/></g>
  </g>
  ${nuts}${sprinkles}
  <path d="${body}" fill="url(#g${uid})" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>
  <path d="M34 92 L56 318" stroke="#fff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>
  <path d="M200 96 L186 300" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="120" cy="74" rx="99" ry="9" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="3.5"/>
  <path d="M26 86 Q120 98 214 86" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
  <ellipse cx="120" cy="340" rx="72" ry="6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
</svg>`;
}
