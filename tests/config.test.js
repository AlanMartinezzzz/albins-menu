import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIG, FLAVORS } from "../menu/js/config.js";
import { contrast } from "./helpers.js";

test("contrast: negro/blanco ≈ 21 y color idéntico = 1", () => {
  assert.ok(Math.abs(contrast("#000000", "#FFFFFF") - 21) < 0.01);
  assert.equal(contrast("#777777", "#777777"), 1);
});

test("hay 10 sabores en el orden de la especificación", () => {
  assert.deepEqual(FLAVORS.map(f => f.key),
    ["fresa","oreo","coco","vainilla","mocca","pina","mango","chocolate","mora","frutas"]);
});

test("claves únicas y colores hex de 6 dígitos", () => {
  assert.equal(new Set(FLAVORS.map(f => f.key)).size, 10);
  for (const f of FLAVORS)
    for (const field of ["s", "k", "j", "j2", "sp"])
      assert.match(f[field], /^#[0-9A-F]{6}$/i, `${f.key}.${field}`);
});

test("tinta sobre fondo con contraste >= 4.5", () => {
  for (const f of FLAVORS) assert.ok(contrast(f.k, f.s) >= 4.5, `${f.key}: ${contrast(f.k, f.s).toFixed(2)}`);
});

test("precios", () => assert.deepEqual(CONFIG.prices, { base: 4, choco: 4.5, topping: 5 }));
