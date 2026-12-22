/* Reglas de precio y toppings (puras, sin DOM). */

/* opción elegida: solo | choco | mani | anis | hawa. Manía y anicillo van sobre el chocolate;
   la hawaiana (limón y pepita) es su propia versión y no lleva chocolate */
export const pick = key => ({ key, solo: key === "solo", choco: key !== "hawa" && key !== "solo", mani: key === "mani", anis: key === "anis", hawa: key === "hawa" });

export function priceOf(state, prices){
  if (state.hawa && typeof prices.hawaiana === "number") return prices.hawaiana;
  if (state.mani || state.anis) return prices.topping;
  if (state.choco) return prices.choco;
  return prices.base;
}

/* choco: su precio propio (si lo tiene) o el general, + el extra (propio o general) de manía o anicillo */
export const chocoPrice = (state, prices, f = {}) => (f.price ?? prices.base) + (state.mani || state.anis ? f.extra ?? prices.extra : 0);

export const money = n => "Q" + n.toFixed(2);

export function comboText(flavorName, state){
  const extras = [state.solo && "solo", state.choco && "chocolate", state.mani && "manía", state.anis && "anicillo", state.hawa && "hawaiana"].filter(Boolean);
  return [flavorName, ...extras].join(" · ");
}

/* el botón dice qué se agrega: así nadie pide "solo" sin darse cuenta */
export const addText = key => "Agregar " + { solo: "solo", choco: "con chocolate", mani: "con manía", anis: "con anicillo", hawa: "hawaiana" }[key];

/* enlace de WhatsApp con el mensaje ya escrito; 8 dígitos = número de Guatemala (+502) */
export function waLink(number, text){
  const n = number.replace(/\D/g, "");
  return `https://wa.me/${n.length === 8 ? "502" + n : n}?text=${encodeURIComponent(text)}`;
}
