import { test } from "node:test";
import assert from "node:assert/strict";
import { fitCard, offset, activeIndex, snapPos, cover } from "../menu/js/ring.js";

test("distancia al centro da la vuelta por el lado corto", () => {
  assert.equal(offset(0, 0, 11), 0);
  assert.equal(offset(1, 0, 11), 1);
  assert.equal(offset(10, 0, 11), -1);
  assert.equal(offset(0, 10.5, 11), .5);
  assert.equal(offset(3, -8, 6), -1);
});
test("tarjeta al centro y flechas, también con vueltas y negativos", () => {
  assert.equal(activeIndex(0, 11), 0);
  assert.equal(activeIndex(2.4, 11), 2);
  assert.equal(activeIndex(-1, 11), 10);
  assert.equal(activeIndex(23, 11), 1);
  assert.equal(snapPos(2.4, 1), 3);
  assert.equal(snapPos(2.6, -1), 2);
});
test("coverflow: el centro de frente y más grande; los lados girados, atrás y simétricos", () => {
  const c = 160, m = cover(0, c), r = cover(1, c), l = cover(-1, c);
  assert.equal(m.x, 0); assert.equal(m.ry, 0); assert.ok(m.scale > r.scale && m.zIndex > r.zIndex);
  assert.ok(r.x > 0 && r.ry < 0 && r.z < 0);
  assert.equal(l.x, -r.x); assert.equal(l.ry, -r.ry);
  assert.equal(cover(4, c).opacity, 0);   // las lejanas no se ven
});
test("en celular la tarjeta del centro y sus vecinas caben en pantalla", () => {
  for (const W of [320, 390, 768]){
    const c = fitCard(W, 500);
    assert.ok(c <= W * .5, `${W}px: ${c}`);
    assert.ok(cover(1, c).x + c * .35 <= W / 2, `${W}px: vecina se sale`);  // girada 36° y al 86 % se ve ~0.7 de ancho
  }
});
test("la tarjeta cabe en el escenario, con límites", () => {
  assert.equal(fitCard(200, 800), 100);
  assert.equal(fitCard(3000, 3000), 270);
  assert.equal(fitCard(1280, 400), 266);   // 400 / 1.5
  assert.equal(fitCard(390, 844), 163);   // 42 % del ancho
  for (const h of [160, 400, 600]) assert.ok(fitCard(1280, h) * 1.38 * 1.08 <= h || fitCard(1280, h) === 100);
});
