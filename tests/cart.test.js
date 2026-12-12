import { test } from "node:test";
import assert from "node:assert/strict";
import { total, clean, swap, orderText } from "../menu/js/cart.js";

const L = [{ text: "Fresa · chocolate", qty: 2, price: 4.5 }, { text: "Chocobanano · solo", qty: 3, price: 3 }];
test("el total suma cantidad por precio", () => { assert.equal(total(L), 18); assert.equal(total([]), 0); });
test("un pedido guardado dañado no pasa", () => {
  const ok = { "0:fresa:choco": 2 };
  assert.deepEqual(clean({ ...ok, "0:coco:solo": -4, "0:mora:solo": "<img>", "0:pina:zzz": 1, '0:"><b>:solo': 1, "1:pan:solo": 1.5 }), ok);
  for (const v of [null, [], 5]) assert.deepEqual(clean(v), {});
});
test("editar conserva cantidad y lugar; si ya estaba, se juntan", () => {
  assert.deepEqual(Object.entries(swap({ a: 2, b: 1 }, "a", "c")), [["c", 2], ["b", 1]]);
  assert.deepEqual(swap({ a: 2, b: 1 }, "a", "b"), { b: 3 });
  assert.deepEqual(swap({ a: 2 }, "a", "a"), { a: 2 });
});
test("el mensaje lleva productos, total, entrega y lugar", () => {
  assert.equal(orderText(L, "A domicilio", "Colonia X"), [
    "¡Hola! Quiero hacer este pedido:", "", "• 2 x Fresa · chocolate = Q9.00", "• 3 x Chocobanano · solo = Q9.00", "",
    "Total de productos: Q18.00", "Entrega: A domicilio", "Pido desde: Colonia X"].join("\n"));
});
test("sin lugar no deja una línea vacía", () => assert.ok(orderText(L, "Paso a recoger", "").endsWith("Entrega: Paso a recoger")));
