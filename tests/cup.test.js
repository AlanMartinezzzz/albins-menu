import { test } from "node:test";
import assert from "node:assert/strict";
import { cupSVG, esc } from "../menu/js/cup.js";
import { FLAVORS } from "../menu/js/config.js";

const svg = cupSVG(FLAVORS[0], "t1", "Mi Smooth");
test("ids únicos por uid", () => { assert.match(svg, /id="ct1"/); assert.doesNotMatch(cupSVG(FLAVORS[0],"t2","x"), /id="ct1"/); });
test("trae capas de toppings", () => {
  assert.equal((svg.match(/class="cap"/g) || []).length, 1);
  assert.equal((svg.match(/class="sp"/g) || []).length, 52);
  assert.equal((svg.match(/class="pn"/g) || []).length, 34);
});
test("mismo sabor dibuja igual (semilla fija)", () => assert.equal(svg, cupSVG(FLAVORS[0], "t1", "Mi Smooth")));
test("escapa la marca", () => assert.doesNotMatch(cupSVG(FLAVORS[0], "t3", "<b>"), /<b>/));
test("escapa el nombre del sabor", () => {
  const out = cupSVG({ ...FLAVORS[0], name: 'a"<i>&' }, "t4", "x");
  assert.match(out, /aria-label="Vaso de smooth de a&quot;&lt;i&gt;&amp;"/);
});
test("etiqueta accesible", () => assert.match(svg, /aria-label="Vaso de smooth de Fresa"/));

test("esc escapa & < > \" '", () => { assert.equal(esc(`&<>"'`), "&amp;&lt;&gt;&quot;&#39;"); });
