/* Lo que hoy no hay, leído de la hoja de Google (columnas: producto, ¿hay hoy?). Puro, sin DOM. */
const COMBINING = /[̀-ͯ]/g;
/* "  Piña " y "pina" son el mismo producto: sin acentos, mayúsculas ni espacios de más */
export const norm = s => s.normalize("NFD").replace(COMBINING, "").trim().toLowerCase();

/* formas de decir que no hay: no, "no hay", n, 0, se acabó, se terminó, ya no, nada, sin…, agotado, casilla sin marcar */
const NONE = /^(n|0|false|falso|(no|nada|sin|ya no|se (nos )?(acab|termin)\w*|agotad\w*)\b.*)$/;
/* CSV → nombres que hoy no hay. Cualquier otra cosa (o vacío) cuenta como disponible */
export function soldOut(csv){
  const out = new Set();
  for (const line of csv.split(/\r?\n/)){
    const [name = "", hay = ""] = line.split(",").map(c => norm(c.replace(/"/g, "")));
    if (NONE.test(hay)) out.add(name);
  }
  return out;
}

/* enlace de "Publicar en la Web" (la hoja sigue privada; solo se lee esta copia) → su versión CSV */
export const sheetCsv = link => `${link.split("/pub")[0]}/pub?gid=0&single=true&output=csv`;
