import { test } from "node:test";
import assert from "node:assert/strict";
import { toggleTopping, priceOf, money, comboText } from "../menu/js/pricing.js";

const P = { base: 4, choco: 4.5, topping: 5 }, none = { choco:false, mani:false, anis:false };
test("solo cuesta Q4.00", () => assert.equal(money(priceOf(none, P)), "Q4.00"));
test("chocolate cuesta Q4.50", () => assert.equal(priceOf(toggleTopping(none,"choco"), P), 4.5));
test("anicillo activa el chocolate y cuesta Q5.00", () => {
  const s = toggleTopping(none, "anis");
  assert.deepEqual(s, { choco:true, mani:false, anis:true }); assert.equal(priceOf(s, P), 5);
});
test("manía + anicillo sigue en Q5.00", () => assert.equal(priceOf({choco:true,mani:true,anis:true}, P), 5));
test("quitar chocolate quita manía y anicillo", () =>
  assert.deepEqual(toggleTopping({choco:true,mani:true,anis:false}, "choco"), none));
test("no muta el estado original", () => { const s = {...none}; toggleTopping(s,"mani"); assert.deepEqual(s, none); });
test("texto de combinación", () =>
  assert.equal(comboText("Fresa", {choco:true,mani:false,anis:true}), "Fresa · chocolate · anicillo"));
