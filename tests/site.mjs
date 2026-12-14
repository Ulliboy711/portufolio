import test from "node:test";
import assert from "node:assert/strict";
import { safe, estimate, initial } from "../src/data.ts";
import { existsSync } from "node:fs";
test("links", () => {
  assert.equal(safe("//other.test"), "");
  assert.equal(safe("javascript:void(0)"), "");
  assert.equal(safe("/a.jpg"), "/a.jpg");
});
test("price", () => {
  assert.equal(estimate(1500000, 1, 1, 0), 1500000);
  assert.equal(estimate(0, 4, 2, 1), 0);
  assert.equal(estimate(1000000, 2, 2, 1), 1530000);
});
test("unique projects and local covers", () => {
  assert.equal(new Set(initial.projects.map((p) => p.slug)).size, 6);
  for (const p of initial.projects) assert.ok(existsSync("public" + p.image));
});
