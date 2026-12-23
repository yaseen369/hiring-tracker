import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the site always opens on the home page, even with a saved CV", () => {
  const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  const start = app.slice(app.lastIndexOf("/* Start"));
  assert.match(start, /\nshowLanding\(\);/);
  assert.doesNotMatch(start, /if \(hasCv\(\)\) showChoose\(\)/);
  assert.doesNotMatch(start, /store\.get\("seen"/);
});
