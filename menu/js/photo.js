import { esc } from "./cup.js";

/* Baños de chocolate: se ven igual en todos los sabores, por eso una foto sirve para todos */
export const DIPS = {
  choco: { src: "img/con-chocolate.webp", alt: "junto a un helado bañado en chocolate" },
  mani:  { src: "img/con-mania.webp",     alt: "junto a un helado bañado en chocolate con manía" }
};

/* Foto real del sabor, o "" si no hay foto de esa combinación (entonces se usa el dibujo):
   sabores sin `photo`, anicillo y Hawaiana. */
const img = (src, alt, cls) => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" width="600" height="800" decoding="async" draggable="false">`;

export function photoHTML(f, st = {}){
  if (!f.photo || st.anis || st.hawa) return "";
  const dip = st.mani ? DIPS.mani : st.choco ? DIPS.choco : null;
  return `<span class="photo${dip ? " duo" : ""}">${img(f.photo, `Vaso de helado de ${f.name}${dip ? `, ${dip.alt}` : ""}`, "ph-cup")}${dip ? img(dip.src, "", "ph-dip") : ""}</span>`;
}

/* Choco: imagen de la versión elegida (solo, con chocolate, + manía o + anicillo), o "" si falta */
export function chocoPhotoHTML(f, st = {}){
  const src = st.anis ? f.photos?.anis : st.solo ? f.photos?.solo : st.mani ? f.photos?.mani : f.photos?.choco;
  const alt = st.solo ? `${f.name} solo, sin chocolate` : `${f.name} bañado en chocolate${st.mani ? " con manía" : st.anis ? " con anicillo" : ""}`;
  return src ? `<span class="photo choco">${img(src, alt, "ph-cup")}</span>` : "";
}
