# Diseño del menú QR — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ordenar el menú QR (hoy un solo `menu/index.html`) en archivos con una responsabilidad cada uno, cubrir con pruebas la lógica de precios y diseño, y pulir el diseño para móvil.

**Architecture:** Página estática sin compilación. `index.html` carga módulos ES (`<script type="module">`): datos en `config.js`, reglas de precio en `pricing.js`, curva de la cortina en `wipe.js`, dibujo del vaso en `cup.js`, y la interacción en `app.js`. Las funciones puras se prueban con `node --test` (sin dependencias).

**Tech Stack:** HTML, CSS, JavaScript (módulos ES), Node 24 `node:test` para pruebas, Google Fonts (Instrument Serif, Inter), git.

**Spec:** `docs/especificacion-menu.md`

## Global Constraints

- Sin dependencias npm ni paso de compilación; la página debe abrirse servida desde una carpeta estática.
- Precios exactos: base `4.00`, chocolate `4.50`, chocolate + manía/anicillo `5.00`; formato `Q4.00`.
- 10 sabores en este orden: fresa, oreo, coco, vainilla, mocca, pina, mango, chocolate, mora, frutas.
- Textos visibles en español.
- Tamaños a probar: 390×844, 320×640, 768×1024, 844×390 y 1440×900.
- Con `prefers-reduced-motion: reduce` no hay cortina, deriva de frutas ni animación de llegada.
- Los módulos ES no cargan desde `file://`: para ver la página localmente usar `npx serve menu` o `python -m http.server -d menu 8080`.

## Review Focus

1. Pantalla de 320×640: los tres botones de topping y el precio caben en una fila sin cortarse ni salirse.
2. Panel abierto: el cambio automático no avanza y el panel muestra el sabor con el que se abrió.
3. Fuente sin cargar (sin internet): el título usa Georgia y sigue cabiendo dentro del 92 % del ancho.
4. Emoji no soportado (Android viejo): la pestaña y el nombre del sabor siguen legibles; nada depende del emoji.
5. Contraste: la tinta de cada sabor sobre su fondo tiene relación ≥ 4.5:1 (lo prueba la Tarea 2).

---

### Task 1: Separar el archivo y preparar git

**Files:**
- Create: `menu/css/menu.css` (todo el `<style>` actual)
- Create: `menu/js/config.js`, `menu/js/cup.js`, `menu/js/app.js`
- Create: `package.json`, `.gitignore`
- Modify: `menu/index.html` (queda solo el HTML + `<link>` y `<script type="module" src="js/app.js">`)

**Interfaces:**
- Produces: `config.js` exporta `CONFIG` (`{brand, about, prices:{base, choco, topping}}`) y `FLAVORS` (arreglo con `{key,name,s,k,j,j2,sp,f,d,mix?,note,copy}`), copiados sin cambios del archivo actual.
- Produces: `cup.js` exporta `cupSVG(flavor, uid, brand): string` (hoy lee `CONFIG.brand`; ahora lo recibe como parámetro).

- [ ] **Step 1:** `git init` en `Helados/`; `.gitignore` con `node_modules/`; `package.json` con `{"type":"module","scripts":{"test":"node --test tests/"}}`.
- [ ] **Step 2:** Mover estilos, datos, vaso y lógica a los archivos de arriba; `app.js` importa de `config.js`, `cup.js`.
- [ ] **Step 3:** Servir con `npx serve menu` y abrir en 390×844. Esperado: idéntico a la versión actual, sin errores en consola.
- [ ] **Step 4:** Commit `chore: separar el menú en css y módulos js`.

### Task 2: Pruebas de datos y contraste

**Files:**
- Test: `tests/config.test.js`

**Interfaces:**
- Consumes: `CONFIG`, `FLAVORS` de `menu/js/config.js`.
- Produces: `contrast(hexA, hexB): number` en `tests/helpers.js` (relación de contraste WCAG).

- [ ] **Step 1: Escribir las pruebas**

```js
test("hay 10 sabores en el orden de la especificación", () => {
  assert.deepEqual(FLAVORS.map(f => f.key),
    ["fresa","oreo","coco","vainilla","mocca","pina","mango","chocolate","mora","frutas"]);
});
test("claves únicas y colores hex de 6 dígitos", () => { /* new Set(keys).size === 10; /^#[0-9A-F]{6}$/i en s,k,j,j2,sp */ });
test("tinta sobre fondo con contraste >= 4.5", () => {
  for (const f of FLAVORS) assert.ok(contrast(f.k, f.s) >= 4.5, f.key);
});
test("precios", () => assert.deepEqual(CONFIG.prices, { base: 4, choco: 4.5, topping: 5 }));
```

- [ ] **Step 2:** `npm test`. Esperado: PASA (si un sabor falla en contraste, oscurecer su `k` hasta pasar y anotarlo en la especificación).
- [ ] **Step 3:** Commit `test: datos de sabores y contraste`.

### Task 3: Reglas de precio en un módulo propio

**Files:**
- Create: `menu/js/pricing.js`
- Modify: `menu/js/app.js` (usar estas funciones en vez de la lógica en línea)
- Test: `tests/pricing.test.js`

**Interfaces:**
- Produces: `toggleTopping(state, key): State` — puro, devuelve estado nuevo. `State = {choco:boolean, mani:boolean, anis:boolean}`, `key ∈ "choco"|"mani"|"anis"`.
- Produces: `priceOf(state, prices): number`.
- Produces: `money(n): string` → `"Q4.50"`.
- Produces: `comboText(flavorName, state): string` → `"Fresa · chocolate · anicillo"`.

- [ ] **Step 1: Escribir las pruebas que fallan**

```js
const P = { base: 4, choco: 4.5, topping: 5 }, none = { choco:false, mani:false, anis:false };
test("solo cuesta Q4.00", () => assert.equal(money(priceOf(none, P)), "Q4.00"));
test("chocolate cuesta Q4.50", () => assert.equal(priceOf(toggleTopping(none,"choco"), P), 4.5));
test("anicillo activa el chocolate y cuesta Q5.00", () => {
  const s = toggleTopping(none, "anis");
  assert.deepEqual(s, { choco:true, mani:false, anis:true }); assert.equal(priceOf(s, P), 5);
});
test("manía + anicillo sigue en Q5.00", () => assert.equal(priceOf({choco:true,mani:true,anis:true}, P), 5));
test("quitar chocolate quita manía y anicillo", () =>
  assert.deepEqual(toggleTopping({choco:true,mani:true,anis:false}, "choco"), none));
test("no muta el estado original", () => { const s = {...none}; toggleTopping(s,"mani"); assert.deepEqual(s, none); });
test("texto de combinación", () =>
  assert.equal(comboText("Fresa", {choco:true,mani:false,anis:true}), "Fresa · chocolate · anicillo"));
```

- [ ] **Step 2:** `npm test`. Esperado: FALLA (módulo no existe).
- [ ] **Step 3:** Implementar las cuatro funciones en `pricing.js`; `app.js` las usa.
- [ ] **Step 4:** `npm test`. Esperado: PASA.
- [ ] **Step 5:** Commit `feat: reglas de precio con pruebas`.

### Task 4: Curva de la cortina y ajuste del título

**Files:**
- Create: `menu/js/wipe.js`
- Modify: `menu/js/app.js`
- Test: `tests/wipe.test.js`

**Interfaces:**
- Produces: `covered(t: number): number` — curva con los 16 pares actuales e interpolación smoothstep.
- Produces: `incomingDecay(t: number): number` — `1` hasta `t=.5`, `(1-p)²` con `p=(t-.5)/.42`, `0` desde `.92`.
- Produces: `titleSize(inkWidthAt100: number, maxW: number, cap: number): number` → `min(cap, 100*maxW/inkWidthAt100)`.

- [ ] **Step 1: Escribir las pruebas**

```js
test("extremos", () => { assert.equal(covered(0), 0); assert.equal(covered(1), 1); });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
test("pasa por los puntos de control", () => { near(covered(.583), .55); near(covered(.62), .825); });
test("nunca retrocede", () => { let prev = 0; for (let t = 0; t <= 1; t += .001) { const c = covered(t); assert.ok(c >= prev - 1e-9); prev = c; } });
test("decaimiento", () => { assert.equal(incomingDecay(.3), 1); assert.equal(incomingDecay(.92), 0); assert.equal(incomingDecay(.71), .25); });
test("título con tope", () => { assert.equal(titleSize(200, 1400, 424), 424); assert.equal(titleSize(500, 600, 300), 120); });
```

- [ ] **Step 2:** `npm test`. Esperado: FALLA.
- [ ] **Step 3:** Mover `covered` desde `app.js`, implementar las otras dos y usarlas en `go()` y `fitTitles()`.
- [ ] **Step 4:** `npm test`. Esperado: PASA.
- [ ] **Step 5:** Commit `refactor: cortina y título en módulo probado`.

### Task 5: Vaso SVG probado

**Files:**
- Modify: `menu/js/cup.js`
- Test: `tests/cup.test.js`

**Interfaces:**
- Consumes: `cupSVG(flavor, uid, brand)` de la Tarea 1.

- [ ] **Step 1: Escribir las pruebas**

```js
const svg = cupSVG(FLAVORS[0], "t1", "Mi Smooth");
test("ids únicos por uid", () => { assert.match(svg, /id="ct1"/); assert.doesNotMatch(cupSVG(FLAVORS[0],"t2","x"), /id="ct1"/); });
test("trae capas de toppings", () => {
  assert.equal((svg.match(/class="cap"/g) || []).length, 1);
  assert.equal((svg.match(/class="sp"/g) || []).length, 52);
  assert.equal((svg.match(/class="pn"/g) || []).length, 34);
});
test("mismo sabor dibuja igual (semilla fija)", () => assert.equal(svg, cupSVG(FLAVORS[0], "t1", "Mi Smooth")));
test("escapa la marca", () => assert.doesNotMatch(cupSVG(FLAVORS[0], "t3", "<b>"), /<b>/));
test("etiqueta accesible", () => assert.match(svg, /aria-label="Vaso de smooth de Fresa"/));
```

- [ ] **Step 2:** `npm test`. Esperado: FALLA en "escapa la marca".
- [ ] **Step 3:** Escapar `& < > "` en `brand` dentro de `cupSVG`.
- [ ] **Step 4:** `npm test`. Esperado: PASA.
- [ ] **Step 5:** Commit `test: vaso svg`.

### Task 6: Pulido de diseño móvil

**Files:**
- Modify: `menu/css/menu.css`, `menu/js/app.js`, `menu/index.html`

- [ ] **Step 1:** 320×640: chips en una fila; bajo 380 px ocultar "Tu smooth" y la combinación queda en una línea con `…` (Review Focus 1).
- [ ] **Step 2:** Agregar `padding` con `env(safe-area-inset-top/bottom)` a `.rail` y `.dock`, y `viewport-fit=cover`.
- [ ] **Step 3:** Fuente de respaldo: medir el título con `Georgia` si `document.fonts.check('100px "Instrument Serif"')` es falso (Review Focus 3).
- [ ] **Step 4:** Si `assets/fotos/` tiene la foto del dueño, usarla como fondo del panel "Nosotros" (WebP, ≤ 200 KB).
- [ ] **Step 5:** Revisar en 390×844, 320×640, 768×1024, 844×390 y 1440×900: título dentro del ancho, flechas visibles, deslizar en ambas direcciones, ← → en teclado, panel abierto sin avance automático (Review Focus 2), movimiento reducido, y con los emojis reemplazados por `□` desde la consola la pestaña y el nombre siguen legibles (Review Focus 4). Esperado: sin errores en consola y nada cortado.
- [ ] **Step 6:** Commit `style: pulido móvil y respaldo de fuente`.

### Task 7: Publicar la versión ordenada

**Files:**
- Ninguno nuevo.

- [ ] **Step 1:** Publicar `menu/` completo (index.html, css/, js/) sobre el artifact existente `806c79b9-2a15-4f6d-af5a-57df55bb4fbb` con `publish_files` (modo `replace`).
- [ ] **Step 2:** Abrir el enlace con sesión iniciada en móvil. Esperado: se ve igual que en local y el precio cambia con los toppings.
- [ ] **Step 3:** Commit `chore: publicar versión ordenada` y actualizar el enlace en `README.md` si cambió.
