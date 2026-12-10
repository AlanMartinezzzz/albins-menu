import { test } from "node:test";
import assert from "node:assert/strict";
import { covered, incomingDecay, titleSize } from "../menu/js/wipe.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test("extremos", () => { assert.equal(covered(0), 0); assert.equal(covered(1), 1); });
test("pasa por los puntos de control", () => { near(covered(.583), .55); near(covered(.62), .825); });
test("nunca retrocede", () => { let prev = 0; for (let t = 0; t <= 1; t += .001) { const c = covered(t); assert.ok(c >= prev - 1e-9); prev = c; } });
test("decaimiento", () => { assert.equal(incomingDecay(.3), 1); assert.equal(incomingDecay(.92), 0); near(incomingDecay(.71), .25); });
test("título con tope", () => { assert.equal(titleSize(200, 1400, 424), 424); assert.equal(titleSize(500, 600, 300), 120); });
