import { test } from "node:test";
import assert from "node:assert/strict";
import { cupSVG, esc } from "../menu/js/cup.js";
import { FLAVORS } from "../menu/js/config.js";

const fresa = FLAVORS.find(f => f.key === "fresa"), svg = cupSVG(fresa, "t1");
test("ids únicos por uid", () => { assert.match(svg, /id="ct1"/); assert.doesNotMatch(cupSVG(fresa, "t2"), /id="ct1"/); });
test("mismo sabor dibuja igual (semilla fija)", () => assert.equal(svg, cupSVG(fresa, "t1")));
test("etiqueta accesible", () => assert.match(svg, /aria-label="Vaso de helado de Fresa"/));
test("versión decorativa oculta a lectores de pantalla", () => {
  const d = cupSVG(fresa, "t5", true);
  assert.match(d, /aria-hidden="true"/); assert.doesNotMatch(d, /aria-label/);
});
test("la paleta lleva el nombre del sabor", () => {
  for (const f of FLAVORS) assert.match(cupSVG(f, "p"), new RegExp(`>${esc(f.name)}</text>`), f.key);
});
test("escapa el nombre del sabor", () => {
  const out = cupSVG({ ...fresa, name: 'a"<i>&' }, "t4");
  assert.match(out, /aria-label="Vaso de helado de a&quot;&lt;i&gt;&amp;"/);
  assert.doesNotMatch(out, /<i>/);
});
test("esc escapa & < > \" '", () => { assert.equal(esc(`&<>"'`), "&amp;&lt;&gt;&quot;&#39;"); });
test("toppings del vaso: chocolate, anicillo y limón se dibujan sin cambiar el vaso", () => {
  const f = FLAVORS[4], solo = cupSVG(f, "x"), full = cupSVG(f, "x", false, { choco: true, anis: true, hawa: true });
  assert.match(full, /id="ccx"/); assert.match(full, /#B8DC5C/); assert.doesNotMatch(solo, /id="ccx"/);
  for (const line of solo.split("\n")) assert.ok(full.includes(line), line.slice(0, 60));   // el vaso queda igual
});
