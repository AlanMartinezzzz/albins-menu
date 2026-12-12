import { esc } from "./cup.js";

/* Baños de chocolate: se ven igual en todos los sabores, por eso una imagen de referencia (IA) sirve para todos */
export const DIPS = {
  choco: { src: "img/con-chocolate.webp", alt: "bañado en chocolate" },
  mani:  { src: "img/con-mania.webp",     alt: "bañado en chocolate con manía" },
  anis:  { src: "img/con-anicillo.webp",  alt: "bañado en chocolate con anicillo" }
};

/* Foto real del sabor, o "" si no hay foto de esa combinación (entonces se usa el dibujo):
   sabores sin `photo`, o Hawaiana sin `photoHawa`. */
const img = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}" width="600" height="800" decoding="async" draggable="false">`;

export function photoHTML(f, st = {}){
  if (st.hawa) return f.photoHawa ? `<span class="photo">${img(f.photoHawa, `Vaso de helado de ${f.name} con limón y pepita`)}</span>` : "";
  if (!f.photo) return "";
  const dip = st.anis ? DIPS.anis : st.mani ? DIPS.mani : st.choco ? DIPS.choco : null;
  return `<span class="photo">${dip ? img(dip.src, `Helado de ${f.name} ${dip.alt}`) : img(f.photo, `Vaso de helado de ${f.name}`)}</span>`;
}

/* Choco: imagen de la versión elegida (solo, con chocolate, + manía o + anicillo), o "" si falta */
export function chocoPhotoHTML(f, st = {}){
  const src = st.anis ? f.photos?.anis : st.solo ? f.photos?.solo : st.mani ? f.photos?.mani : f.photos?.choco;
  const alt = st.solo ? `${f.name} solo, sin chocolate` : `${f.name} bañado en chocolate${st.mani ? " con manía" : st.anis ? " con anicillo" : ""}`;
  return src ? `<span class="photo choco">${img(src, alt)}</span>` : "";
}
