/* Pedido: total y mensaje de WhatsApp (puro, sin DOM). Cada línea: { text, qty, price } */
import { money } from "./pricing.js";

export const total = lines => lines.reduce((s, l) => s + l.qty * l.price, 0);

/* lo guardado en el teléfono puede estar dañado: solo pasan productos bien escritos y cantidades de 1 en adelante */
export const clean = saved => Object.fromEntries(Object.entries(saved || {})
  .filter(([id, qty]) => /^[01]:\w+:(solo|choco|mani|anis|hawa)$/.test(id) && Number.isSafeInteger(qty) && qty > 0));

/* cambia un producto del pedido por otro sin moverlo de lugar; si el nuevo ya estaba, se juntan */
export const swap = (cart, from, to) => Object.entries(cart).reduce((o, [id, qty]) => {
  const k = id === from ? to : id; o[k] = (o[k] || 0) + qty; return o;
}, {});

export function orderText(lines, place, where){
  return ["¡Hola! Quiero hacer este pedido:", "",
    ...lines.map(l => `• ${l.qty} x ${l.text} = ${money(l.qty * l.price)}`), "",
    `Total de productos: ${money(total(lines))}`, `Entrega a domicilio: ${place}, ${where}`, "Estaré pendiente para salir a recibirlo."].join("\n");
}
