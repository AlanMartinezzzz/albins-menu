import { test } from "node:test";
import assert from "node:assert/strict";
import { norm, soldOut, sheetCsv } from "../menu/js/stock.js";
import { FLAVORS, CHOCOS } from "../menu/js/config.js";

test("solo queda agotado lo marcado con no, con o sin comillas y acentos", () => {
  const out = soldOut('"Producto","¿Hay hoy?"\r\n"Piña","NO"\r\n"Fresa","sí"\r\nmania, no \r\n"Mora",""\r\n"Coco","FALSE"');
  assert.deepEqual([...out], ["pina", "mania", "coco"]);
});
test("entiende las formas comunes de decir que no hay", () => {
  for (const v of ["no", "No hay", "no.", "N", "0", "Se acabó", "se terminó", "ya no", "nada", "agotada", "Sin producto", '"No, hasta mañana"'])
    assert.ok(soldOut("Fresa," + v).has("fresa"), v);
  for (const v of ["", "sí", "si", "si hay", "hay", "x", "1", "5", "TRUE", "nuevo", "normal"]) assert.ok(!soldOut("Fresa," + v).size, v);
});
test("una respuesta que no es la hoja no agota nada", () => assert.equal(soldOut("<!DOCTYPE html><html>no</html>").size, 0));
test("los 18 nombres son distintos, para no agotar dos productos con una fila", () =>
  assert.equal(new Set([...FLAVORS, ...CHOCOS].map(f => norm(f.name))).size, 18));
test("enlace publicado → CSV, venga como página o como CSV", () => {
  const base = "https://docs.google.com/spreadsheets/d/e/2PACX-a_1/pub";
  for (const l of [base + "html", base + "?output=csv", base + "html?gid=0&single=true"])
    assert.equal(sheetCsv(l), base + "?gid=0&single=true&output=csv");
});
