/* Pedido: total y mensaje de WhatsApp (puro, sin DOM). Cada línea: { text, qty, price } */
import { money } from "./pricing.js";

export const total = lines => lines.reduce((s, l) => s + l.qty * l.price, 0);

/* lo guardado en el teléfono puede estar dañado: solo pasan productos bien escritos y cantidades de 1 en adelante */
export const clean = saved => Object.fromEntries(Object.entries(saved || {})
  .filter(([id, qty]) => /^[01]:\w+:(solo|choco|mani|anis|hawa)$/.test(id) && Number.isSafeInteger(qty) && qty > 0));

export function orderText(lines, where){
  return ["¡Hola! Quiero hacer este pedido:", "",
    ...lines.map(l => `• ${l.qty} x ${l.text} = ${money(l.qty * l.price)}`), "",
    `Total de productos: ${money(total(lines))}`, `Entrega a domicilio: ${where}`, "Estaré pendiente para salir a recibirlo."].join("\n");
}
