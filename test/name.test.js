import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("the app is called Hiring Tracker everywhere a person sees it", () => {
  const html = read("public/index.html");
  const app = read("public/app.js");
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.match(html, /<title>Hiring Tracker /);
  assert.match(html, /data-t="appName">Hiring Tracker</);
  assert.equal(manifest.short_name, "Hiring Tracker");
  assert.match(manifest.name, /^Hiring Tracker · متتبع التوظيف$/);
  assert.match(app, /appName: "Hiring Tracker"/);
  assert.match(app, /appName: "متتبع التوظيف"/);
  for (const [name, text] of [["index.html", html], ["app.js", app], ["README.md", read("README.md")], ["manifest", JSON.stringify(manifest)]]) {
    assert.doesNotMatch(text, /Job Helper|مساعد الوظائف/, `${name} still has the old name`);
  }
});
