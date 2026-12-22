import { test } from "node:test";
import assert from "node:assert/strict";
import { pick, priceOf, money, comboText, addText, waLink } from "../menu/js/pricing.js";

const P = { base: 4, choco: 4.5, topping: 5, hawaiana: 5 };
test("solo cuesta Q4.00", () => assert.equal(money(priceOf({}, P)), "Q4.00"));
test("se puede pedir solo, sin chocolate", () => {
  const s = pick("solo");
  assert.ok(!s.choco && !s.mani && !s.anis && !s.hawa); assert.equal(priceOf(s, P), 4);
  assert.equal(comboText("Fresa", s), "Fresa · solo");
});
test("chocolate cuesta Q4.50, sin nada encima", () => {
  const s = pick("choco");
  assert.equal(priceOf(s, P), 4.5); assert.equal(comboText("Fresa", s), "Fresa · chocolate");
});
test("manía o anicillo van sobre el chocolate, uno a la vez, y cuestan Q5.00", () => {
  for (const [k, otro, txt] of [["mani", "anis", "manía"], ["anis", "mani", "anicillo"]]){
    const s = pick(k);
    assert.ok(s.choco && s[k] && !s[otro]); assert.equal(priceOf(s, P), 5);
    assert.equal(comboText("Fresa", s), `Fresa · chocolate · ${txt}`);
  }
});
test("hawaiana cuesta Q5.00 y no se mezcla con chocolate ni toppings", () => {
  const s = pick("hawa");
  assert.ok(!s.choco && !s.mani && !s.anis); assert.equal(priceOf(s, { ...P, hawaiana: 5.25 }), 5.25);
  assert.equal(comboText("Mango", s), "Mango · hawaiana");
});
test("WhatsApp: agrega 502 a números de 8 dígitos y escapa el mensaje", () => {
  assert.equal(waLink("5555-1234", "Piña & más"), "https://wa.me/50255551234?text=Pi%C3%B1a%20%26%20m%C3%A1s");
  assert.equal(waLink("+502 5555 1234", "a"), "https://wa.me/50255551234?text=a");
});
test("el botón dice lo que se agrega en cada opción", () => {
  assert.deepEqual(["solo", "choco", "mani", "anis", "hawa"].map(addText),
    ["Agregar solo", "Agregar con chocolate", "Agregar con manía", "Agregar con anicillo", "Agregar hawaiana"]);
});
