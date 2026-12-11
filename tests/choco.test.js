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
test("los 7 chocos en orden", () => assert.deepEqual(CHOCOS.map(c => c.name),
  ["Chocobanano","Chocosandía","Chocopapaya","Chocofresa","Chocopiña","Chocopan","Chococo"]));
test("dibujo: la fruta no cambia al elegir topping y el topping se ve", () => {
  const f = CHOCOS[0], solo = chocoSVG(f, "a"), mani = chocoSVG(f, "a", false, { mani: true });
  const cut = s => s.slice(0, s.indexOf("<path d=\"M0 0H200"));  // todo lo anterior al chocolate
  assert.equal(cut(mani), cut(solo));
  assert.match(mani, /#D9A562/); assert.doesNotMatch(solo, /#D9A562/);
  assert.match(chocoSVG(f, "b"), /aria-label="Chocobanano"/);
});
