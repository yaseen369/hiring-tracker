import { test } from "node:test";
import assert from "node:assert/strict";
import { placeName, placeFit, fitsLocation } from "../src/jobs.js";
import worker from "../src/index.js";

const j = (location, workplace = "onsite", worldwide = false) => ({ location, workplace, worldwide });

test("a typed city matches jobs there, in English or Arabic", () => {
  assert.equal(placeFit(j("Cairo, Egypt"), "Cairo"), "here");
  assert.equal(placeFit(j("Cairo, Egypt"), "القاهرة"), "here");
  assert.equal(placeFit(j("Giza"), "مصر"), "here");
  assert.equal(placeFit(j("Riyadh, Saudi Arabia"), "الرياض"), "here");
  assert.equal(placeFit(j("Dubai"), "الإمارات"), "here");
  assert.equal(placeFit(j("Berlin"), "Germany"), "here");
  assert.equal(placeFit(j("London, UK"), "United Kingdom"), "here");
  assert.equal(placeFit(j("Amsterdam"), "Cairo"), "");
  assert.equal(placeFit(j("New York, NY"), "Riyadh"), "");
  assert.equal(placeFit(j("Lisbon"), "Lisbon"), "here"); // a place not on the list still matches by name
  // A city means that city: an office in another city of the same country is left out,
  // a remote job in that country stays as remote.
  assert.equal(placeFit(j("Munich, Germany"), "Berlin"), "");
  assert.equal(placeFit(j("Berlin, Germany"), "برلين"), "here");
  assert.equal(placeFit(j("Remote Germany", "remote"), "Berlin"), "remote");
  assert.equal(placeFit(j("Alexandria, Egypt"), "Cairo"), "");
  assert.equal(placeFit(j("Alexandria, Egypt"), "Egypt"), "here");
  assert.equal(placeFit(j("New Cairo"), "Cairo"), "here");
});

test("remote jobs count only when they're open to that place", () => {
  assert.equal(placeFit(j("Remote - EMEA", "remote"), "Cairo"), "remote");
  assert.equal(placeFit(j("Worldwide", "remote", true), "Riyadh"), "remote");
  assert.equal(placeFit(j("Remote", "remote"), "Cairo"), "remote");
  assert.equal(placeFit(j("Remote - US", "remote"), "Cairo"), "");
  assert.equal(placeFit(j("USA", "remote"), "Cairo"), "");
  assert.equal(placeFit(j("Remote - US", "remote"), "USA"), "here");
});

test("typing remote asks for remote jobs only; an empty box keeps everything", () => {
  assert.equal(placeFit(j("Worldwide", "remote", true), "remote"), "remote");
  assert.equal(placeFit(j("Berlin"), "Remote"), "");
  assert.equal(placeFit(j("Berlin"), "عن بعد"), "");
  assert.equal(placeFit(j("Berlin"), ""), "here");
  assert.ok(fitsLocation(j("Anywhere"), ""));
});

// Every job site, not only company boards, must leave out jobs that don't suit the place.
const feed = { data: [
  { slug: "py-cairo", company_name: "Nile Soft", title: "Python Developer", description: "<p>Python in Cairo.</p>", remote: false, url: "https://www.arbeitnow.com/jobs/companies/nile/py-cairo", tags: ["Python"], job_types: ["full time"], location: "Cairo, Egypt", created_at: 1797700000 },
  { slug: "py-ams", company_name: "Canal BV", title: "Python Developer", description: "<p>Python in Amsterdam.</p>", remote: false, url: "https://www.arbeitnow.com/jobs/companies/canal/py-ams", tags: ["Python"], job_types: ["full time"], location: "Amsterdam", created_at: 1797700000 },
  { slug: "py-remote", company_name: "Cloud Co", title: "Python Engineer", description: "<p>Remote from anywhere.</p>", remote: true, url: "https://www.arbeitnow.com/jobs/companies/cloud/py-remote", tags: ["Python"], job_types: ["full time"], location: "Worldwide", created_at: 1797700000 },
] };

test("/api/jobs filters every site by the typed place and marks jobs there or remote", async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify(feed), { status: 200, headers: { "content-type": "application/json" } });
  try {
    const ask = async (loc) => {
      const r = await worker.fetch(new Request(`https://x.test/api/jobs?q=python&source=arbeitnow&location=${encodeURIComponent(loc)}`), {});
      assert.equal(r.status, 200);
      return (await r.json()).jobs;
    };
    let jobs = await ask("Cairo");
    assert.deepEqual(jobs.map((x) => [x.company, x.place]).sort(), [["Cloud Co", "remote"], ["Nile Soft", "here"]]);
    jobs = await ask("القاهرة");
    assert.deepEqual(jobs.map((x) => x.company).sort(), ["Cloud Co", "Nile Soft"]);
    jobs = await ask("Amsterdam");
    assert.ok(jobs.some((x) => x.company === "Canal BV" && x.place === "here") && !jobs.some((x) => x.company === "Nile Soft"));
    jobs = await ask("");
    assert.equal(jobs.length, 3);
  } finally {
    globalThis.fetch = real;
  }
});

test("remote jobs only for another country are left out", () => {
  const r = (title, location = "Remote") => ({ title, location, workplace: "remote", worldwide: false });
  assert.equal(placeFit(r("Software Engineer — Remote — US Only"), "Cairo"), "");
  assert.equal(placeFit(r("Backend Engineer", "Remote (US-only)"), "Riyadh"), "");
  assert.equal(placeFit(r("Backend Engineer", "Remote, EU only"), "Cairo"), "");
  assert.equal(placeFit(r("Backend Engineer", "Remote, EU only"), "Berlin"), "remote");
  assert.equal(placeFit(r("Software Engineer — Remote — US Only"), "New York"), "remote");
  assert.equal(placeFit(r("Software Engineer"), "Cairo"), "remote");
  assert.equal(placeFit(r("Engineer focused on US customers"), "Cairo"), "remote");
});

test("a job labelled on-site is never counted as remote", () => {
  assert.equal(placeFit({ title: "Dev", location: "Remote - Germany", workplace: "onsite" }, "Berlin"), "");
  assert.equal(placeFit({ title: "Dev", location: "Remote - Germany", workplace: "remote" }, "Berlin"), "remote");
  assert.equal(placeFit({ title: "Dev", location: "Remote - Germany" }, "Berlin"), "remote");
});

test("the typed place in English for other job sites", () => {
  assert.deepEqual(placeName("القاهرة"), { key: "egypt", country: "Egypt", city: "Cairo" });
  assert.deepEqual(placeName("Riyadh, Saudi Arabia"), { key: "saudi arabia", country: "Saudi Arabia", city: "Riyadh" });
  assert.deepEqual(placeName("الامارات"), { key: "uae", country: "United Arab Emirates", city: "" });
  assert.equal(placeName("Lisbon"), null);
  assert.equal(placeName(""), null);
});
