import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { photoHTML, DIPS } from "../menu/js/photo.js";
import { FLAVORS } from "../menu/js/config.js";

const mora = FLAVORS.find(f => f.key === "mora");
test("cada foto configurada existe en menu/", () => {
  for (const src of [...FLAVORS.map(f => f.photo).filter(Boolean), DIPS.choco.src, DIPS.mani.src])
    assert.ok(existsSync(new URL(`../menu/${src}`, import.meta.url)), src);
});
test("la foto lleva alt descriptivo y cambia con el baño", () => {
  assert.match(photoHTML(mora), /img\/mora\.webp" alt="Vaso de helado de Mora"/);
  assert.match(photoHTML(mora, { choco: true }), /con-chocolate\.webp/);
  assert.match(photoHTML(mora, { choco: true, mani: true }), /con-mania\.webp/);
});
test("sin foto de esa combinación se usa el dibujo", () => {
  assert.equal(photoHTML({ ...mora, photo: undefined }), "");
  assert.equal(photoHTML(mora, { choco: true, anis: true }), "");
  assert.equal(photoHTML(mora, { hawa: true }), "");
});
test("escapa nombre y ruta", () => {
  const out = photoHTML({ ...mora, name: '"><i>', photo: '"><b>' });
  assert.doesNotMatch(out, /<i>|<b>/);
});

test("choco: foto según la versión, dibujo si falta", async () => {
  const { chocoPhotoHTML } = await import("../menu/js/photo.js");
  const f = { name: "Chocobanano", photos: { choco: "img/a.webp", mani: "img/b.webp" } };
  assert.match(chocoPhotoHTML(f), /img\/a\.webp/);
  assert.match(chocoPhotoHTML(f, { mani: true }), /img\/b\.webp.*con manía/);
  assert.equal(chocoPhotoHTML(f, { anis: true }), "");
  assert.equal(chocoPhotoHTML({ name: "X" }), "");
});
