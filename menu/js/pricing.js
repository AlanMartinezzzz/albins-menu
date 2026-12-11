/* Reglas de precio y toppings (puras, sin DOM). */

export function toggleTopping(state, key){
  const s = { ...state };
  if (key === "choco"){
    s.choco = !s.choco;
    if (!s.choco){ s.mani = false; s.anis = false; }
  } else if (key === "mani" || key === "anis"){
    s[key] = !s[key];
    if (s[key]){ s.choco = true; s[key === "mani" ? "anis" : "mani"] = false; } // va sobre el chocolate, y es manía o anicillo
  } else {
    s[key] = !s[key];
  }
  // la hawaiana (limón y pepita) es su propia versión: no lleva chocolate ni toppings
  if (key === "hawa" && s.hawa){ s.choco = false; s.mani = false; s.anis = false; }
  if (key !== "hawa" && s.choco && s.hawa) s.hawa = false;
  return s;
}

export function priceOf(state, prices){
  if (state.hawa && typeof prices.hawaiana === "number") return prices.hawaiana;
  if (state.mani || state.anis) return prices.topping;
  if (state.choco) return prices.choco;
  return prices.base;
}

/* chocos: el precio ya incluye chocolate; manía o anicillo suman el extra */
/* choco: su precio propio (si lo tiene) o el general, + el extra de manía o anicillo */
export const chocoPrice = (state, prices, f = {}) => (f.price ?? prices.base) + (state.mani || state.anis ? prices.extra : 0);

export const money = n => "Q" + n.toFixed(2);

export function comboText(flavorName, state){
  const extras = [state.solo && "sin chocolate", state.choco && "chocolate", state.mani && "manía", state.anis && "anicillo", state.hawa && "hawaiana"].filter(Boolean);
  return [flavorName, ...extras].join(" · ");
}
