/* Reglas de precio y toppings (puras, sin DOM). */

export function toggleTopping(state, key){
  const s = { ...state };
  if (key === "choco"){
    s.choco = !s.choco;
    if (!s.choco){ s.mani = false; s.anis = false; }
  } else {
    s[key] = !s[key];
    if (s[key]) s.choco = true; // manía/anicillo van sobre el chocolate
  }
  return s;
}

export function priceOf(state, prices){
  if (state.mani || state.anis) return prices.topping;
  if (state.choco) return prices.choco;
  return prices.base;
}

export const money = n => "Q" + n.toFixed(2);

export function comboText(flavorName, state){
  const extras = [state.choco && "chocolate", state.mani && "manía", state.anis && "anicillo"].filter(Boolean);
  return [flavorName, ...extras].join(" · ");
}
