import { test } from "node:test";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { CONFIG, FLAVORS, CHOCOS } from "../menu/js/config.js";
import { contrast } from "./helpers.js";

test("contrast: negro/blanco ≈ 21 y color idéntico = 1", () => {
  assert.ok(Math.abs(contrast("#000000", "#FFFFFF") - 21) < 0.01);
  assert.equal(contrast("#777777", "#777777"), 1);
});

test("hay exactamente 11 sabores en el orden pedido, con Oreo de primero", () => {
  assert.deepEqual(FLAVORS.map(f => f.name),
    ["Oreo","Fresa","Vainilla","Coco","Piña","Frutas","Moca","Chocolate","Mango","Mora","Manía"]);
});

test("claves únicas, colores hex y detalle válido", () => {
  assert.equal(new Set(FLAVORS.map(f => f.key)).size, 11);
  for (const f of FLAVORS){
    for (const c of [f.s, f.k, f.j, f.j2, f.sp, ...f.bits]) assert.match(c, /^#[0-9A-F]{6}$/i, f.key);
    assert.ok(["fruit","nuts","cookie","flakes","swirl","plain"].includes(f.detail), f.key);
  }
});

test("tinta y texto general con contraste >= 4.5 sobre su fondo pastel", () => {
  for (const f of [...FLAVORS, ...CHOCOS]){
    assert.ok(contrast(f.k, f.s) >= 4.5, `${f.key}: ${contrast(f.k, f.s).toFixed(2)}`);
    assert.ok(contrast("#3A2540", f.s) >= 4.5, `ink/${f.key}`);
    assert.ok(contrast("#5B4560", f.s) >= 4.5, `ink2/${f.key}`);
  }
});

test("precios", () => assert.deepEqual(CONFIG.prices, { base: 4, choco: 4.5, topping: 5, hawaiana: 5 }));

test("Hawaiana solo en Piña y Mango", () =>
  assert.deepEqual(FLAVORS.filter(f => f.hawaiana).map(f => f.key), ["pina", "mango"]));
test("foto real opcional: texto (vacío = dibujo)", () => {
  for (const f of FLAVORS) assert.ok(f.photo === undefined || typeof f.photo === "string", f.key);
  assert.ok(FLAVORS.every(f => f.photo), "los 11 sabores ya tienen foto");
  for (const f of FLAVORS) assert.ok(existsSync(new URL(`../menu/${f.ing}`, import.meta.url)), `falta el ingrediente de ${f.key}`);
});
