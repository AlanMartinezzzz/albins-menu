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
  const f = { name: "Chocobanano", photos: { choco: "img/a.webp", mani: "img/b.webp", anis: "img/c.webp" } };
  assert.match(chocoPhotoHTML(f), /img\/a\.webp/);
  assert.match(chocoPhotoHTML(f, { mani: true }), /img\/b\.webp.*con manía/);
  assert.match(chocoPhotoHTML(f, { anis: true }), /img\/c\.webp.*con anicillo/);
  assert.equal(chocoPhotoHTML({ name: "X" }), "");
});

test("choco solo: foto sin chocolate, o dibujo sin baño si no hay foto", async () => {
  const { chocoPhotoHTML } = await import("../menu/js/photo.js");
  const { chocoSVG } = await import("../menu/js/choco.js");
  const { CHOCOS } = await import("../menu/js/config.js");
  const pan = CHOCOS.find(c => c.key === "pan"), fresa = CHOCOS.find(c => c.key === "fresa");
  assert.match(chocoPhotoHTML(pan, { solo: true }), /choco-pan-solo\.webp.*sin chocolate/);
  assert.equal(chocoPhotoHTML({ name: "X" }, { solo: true }), "");
  assert.doesNotMatch(chocoSVG(fresa, "x", true, { solo: true }), /M0 0H200/);
  for (const c of CHOCOS) for (const v of ["solo", "choco", "mani", "anis"]) assert.ok(existsSync(new URL("../menu/" + c.photos[v], import.meta.url)), `${c.key} ${v}`);
});
