/* Reglas de precio y toppings (puras, sin DOM). */

/* opción elegida: choco | mani | anis | hawa. Manía y anicillo van sobre el chocolate;
   la hawaiana (limón y pepita) es su propia versión y no lleva chocolate */
export const pick = key => ({ key, choco: key !== "hawa", mani: key === "mani", anis: key === "anis", hawa: key === "hawa" });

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
  const extras = [state.choco && "chocolate", state.mani && "manía", state.anis && "anicillo", state.hawa && "hawaiana"].filter(Boolean);
  return [flavorName, ...extras].join(" · ");
}
