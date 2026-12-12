import { test } from "node:test";
import assert from "node:assert/strict";
import { chocoSVG } from "../menu/js/choco.js";
import { chocoPrice, money } from "../menu/js/pricing.js";
import { CONFIG, CHOCOS } from "../menu/js/config.js";

const P = CONFIG.chocoPrices;
test("chocos: Q5.00 con chocolate; manía o anicillo suman Q0.50", () => {
  assert.equal(money(chocoPrice({}, P)), "Q5.00");
  assert.equal(money(chocoPrice({ mani: true }, P)), "Q5.50");
  assert.equal(money(chocoPrice({ anis: true }, P)), "Q5.50");
});
test("chocos con precio propio: Chocopan Q2, Chocobanano Q3, el resto Q5", () => {
  const by = Object.fromEntries(CHOCOS.map(c => [c.name, money(chocoPrice({}, P, c))]));
  assert.equal(by.Chocopan, "Q2.00"); assert.equal(by.Chocobanano, "Q3.00"); assert.equal(by.Chococo, "Q5.00");
  assert.equal(money(chocoPrice({ mani: true }, P, CHOCOS.find(c => c.key === "pan"))), "Q2.50");
  for (const st of [{ solo: true }, { mani: true }, { anis: true }])
    assert.equal(money(chocoPrice(st, P, CHOCOS.find(c => c.key === "banano"))), "Q3.00", "Chocobanano vale igual en todo");
});
test("los 7 chocos en orden", () => assert.deepEqual(CHOCOS.map(c => c.name),
  ["Chocobanano","Chocosandía","Chocopapaya","Chocofresa","Chocopiña","Chocopan","Chococo"]));
test("dibujo: la fruta no cambia al elegir topping y el topping se ve", () => {
  const f = CHOCOS[0], solo = chocoSVG(f, "a"), mani = chocoSVG(f, "a", false, { mani: true });
  const cut = s => s.slice(0, s.indexOf("<path d=\"M0 0H200"));  // todo lo anterior al chocolate
  assert.equal(cut(mani), cut(solo));
  assert.match(mani, /#D9A562/); assert.doesNotMatch(solo, /#D9A562/);
  assert.match(chocoSVG(f, "b"), /aria-label="Chocobanano"/);
});
