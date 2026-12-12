import { test } from "node:test";
import assert from "node:assert/strict";
import { pick, priceOf, money, comboText } from "../menu/js/pricing.js";

const P = { base: 4, choco: 4.5, topping: 5, hawaiana: 5 };
test("solo cuesta Q4.00", () => assert.equal(money(priceOf({}, P)), "Q4.00"));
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
