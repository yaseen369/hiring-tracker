import { test } from "node:test";
import assert from "node:assert/strict";
import { fromWorkingNomads, fromRemoteFirst, fromSmartRecruiters, LOADERS, placeFit } from "../src/jobs.js";

const wn = { url: "https://www.workingnomads.com/job/go/2115893/", title: "Junior Python Developer", description: "<p>Build APIs in <b>Python</b>.</p>", company_name: "Acme", category_name: "Development", tags: "python,django", location: "Europe, Middle East", pub_date: "2026-12-21T14:42:35-05:00" };
const rf = { id: "python-dev-1", url: "https://remotefirstjobs.com/companies/acme/jobs/python-dev-1", company_name: "Acme", title: "Python Developer", category: "development", seniority: "junior", description: "<p>Python and SQL.</p>", salary_min: 50000, salary_max: 60000, locations: ["Egypt", "Saudi Arabia"], published_at: "2026-12-22T22:20:31" };
const sr = { id: "744000168298749", name: "Software Engineer", company: { identifier: "DeliveryHero", name: "Delivery Hero" }, releasedDate: "2026-12-21T19:08:17.867Z", location: { city: "Dubai", region: "Dubai", country: "ae", remote: false, hybrid: false, fullLocation: "Dubai, Dubai, United Arab Emirates" }, typeOfEmployment: { label: "Full-time" }, experienceLevel: { id: "entry_level" }, function: { label: "Information Technology" }, customField: [{ fieldLabel: "Brands", valueLabel: "talabat" }] };

test("Working Nomads jobs keep their own page as the link and count as remote", () => {
  const j = fromWorkingNomads(wn);
  assert.equal(j.source, "workingnomads");
  assert.equal(j.url, wn.url);
  assert.equal(j.apply, wn.url);
  assert.equal(j.workplace, "remote");
  assert.equal(j.level, "entry");
  assert.equal(j.text, "Build APIs in Python.");
  assert.equal(j.id, "workingnomads-2115893");
  assert.equal(placeFit(j, "Cairo"), "remote"); // open to the Middle East
});

test("Remote First Jobs: link to its page, seniority and salary", () => {
  const j = fromRemoteFirst(rf);
  assert.equal(j.apply, rf.url);
  assert.equal(j.level, "entry");
  assert.equal(j.location, "Egypt, Saudi Arabia");
  assert.match(j.salary, /50,000/);
  assert.equal(placeFit(j, "Egypt"), "here");
  assert.equal(placeFit(j, "Berlin"), "");
});

test("SmartRecruiters: public job page, brand in the company name, office job in Dubai", () => {
  const j = fromSmartRecruiters(sr);
  assert.equal(j.url, "https://jobs.smartrecruiters.com/DeliveryHero/744000168298749");
  assert.equal(j.company, "talabat (Delivery Hero)");
  assert.equal(j.workplace, "onsite");
  assert.equal(j.level, "entry");
  assert.equal(j.type, "full-time");
  assert.equal(placeFit(j, "دبي"), "here");
  assert.equal(placeFit(j, "Cairo"), "");
});

test("the new loaders filter by the search and send the country to SmartRecruiters", async () => {
  const real = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (u) => {
    const url = String(u);
    seen.push(url);
    if (url.includes("workingnomads")) return Response.json([wn, { ...wn, url: "https://www.workingnomads.com/job/go/9/", title: "Sales Manager", tags: "sales", category_name: "Sales" }]);
    if (url.includes("remotefirstjobs")) return Response.json({ jobs: url.includes("page=0") ? [rf, { ...rf, id: "x", title: "Accountant", category: "finance" }] : [] });
    if (url.includes("smartrecruiters")) return Response.json({ content: [sr] });
    return new Response("no", { status: 404 });
  };
  try {
    const a = await LOADERS.workingnomads("python developer", {});
    assert.deepEqual(a.map((j) => j.title), ["Junior Python Developer"]);
    const b = await LOADERS.remotefirst("python developer", {});
    assert.deepEqual(b.map((j) => j.title), ["Python Developer"]);
    const c = await LOADERS.smartrecruiters("software engineer", { location: "Dubai" });
    assert.equal(c.length, 2); // one per company in the list
    const srCalls = seen.filter((u) => u.includes("smartrecruiters"));
    assert.ok(srCalls.every((u) => /country=ae/.test(u) && /q=software\+engineer/.test(u)), srCalls.join(" "));
    seen.length = 0;
    await LOADERS.smartrecruiters("software engineer", { location: "Lisbon" });
    assert.ok(seen.every((u) => !/country=/.test(u)));
  } finally {
    globalThis.fetch = real;
  }
});
