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
test("el centro adelante y más grande; los lados más chicos, atrás y simétricos", () => {
  const c = 160, m = cover(0, c), r = cover(1, c), l = cover(-1, c);
  assert.equal(m.x, 0); assert.equal(m.scale, 1); assert.ok(m.scale > r.scale && m.zIndex > r.zIndex);
  assert.ok(r.x > 0 && r.y < 0);
  assert.equal(l.x, -r.x); assert.equal(l.y, r.y);
  assert.equal(cover(4, c).opacity, 0);   // las lejanas no se ven
});
test("en celular el vaso del centro no pisa a sus vecinos y ellos caben en pantalla", () => {
  for (const W of [320, 390, 768]){
    const c = fitCard(W, 500), { x, scale } = cover(1, c), medio = 1.5 * c * .72 / 2;   // el vaso ocupa 72 % del ancho de su foto
    assert.ok(medio + medio * scale <= x * 1.02, `${W}px: se pisan`);
    assert.ok(x + medio * scale * .6 <= W / 2, `${W}px: vecino se sale`);
  }
});
test("el producto cabe en el escenario, con límites", () => {
  assert.equal(fitCard(150, 800), 90);
  assert.equal(fitCard(3000, 3000), 260);
  for (const h of [200, 400, 520]) assert.ok(fitCard(1280, h) * 2 <= h);
});
