// More jobs per search: related words, company career boards, keyed search services and location.
import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesQuery, coreQuery, concepts, scoreJob, fitsLocation, adzunaPlan, fromAdzuna, fromJSearch, activeSources, LOADERS, SOURCES } from "../src/jobs.js";
import { fromGreenhouse, fromLever, fromAshby, fromWorkable, loadPart, parseBoardId, boardSites, partsOf, COMPANIES, PART_SIZE } from "../src/boards.js";
import worker from "../src/index.js";

// Shapes as each API documents them.
const ghList = { jobs: [
  { id: 4012345, internal_job_id: 99, title: "Backend Engineer, Python", updated_at: "2026-12-20T10:00:00-05:00", requisition_id: "R1", location: { name: "Remote - EMEA" }, absolute_url: "https://boards.greenhouse.io/stripe/jobs/4012345", language: "en", metadata: null },
  { id: 4012346, internal_job_id: 100, title: "Account Executive", updated_at: "2026-12-19T10:00:00-05:00", location: { name: "New York, NY" }, absolute_url: "https://boards.greenhouse.io/stripe/jobs/4012346" },
  { id: 4012347, internal_job_id: 101, title: "Software Engineer &amp; Python", updated_at: "2026-12-18T10:00:00-05:00", location: { name: "San Francisco, CA" }, absolute_url: "https://boards.greenhouse.io/stripe/jobs/4012347" },
] };
const ghJob = { id: 4012345, title: "Backend Engineer, Python", company_name: "Stripe", content: "&lt;p&gt;Build payment APIs in &lt;b&gt;Python&lt;/b&gt;.&lt;/p&gt;", absolute_url: "https://boards.greenhouse.io/stripe/jobs/4012345" };
const leverPosting = { id: "5b1c", text: "Junior Data Engineer", hostedUrl: "https://jobs.lever.co/palantir/5b1c", applyUrl: "https://jobs.lever.co/palantir/5b1c/apply", categories: { team: "Data", department: "Engineering", location: "Remote", commitment: "Full-time", allLocations: ["Remote"] }, workplaceType: "remote", country: "", createdAt: 1797700000000, descriptionPlain: "Work with Python and SQL.", lists: [{ text: "Requirements", content: "<li>Python</li><li>SQL</li>" }], additionalPlain: "" };
const ashbyJob = { id: "a-1", title: "Frontend Engineer", location: "Remote", secondaryLocations: [{ location: "Cairo, Egypt" }], department: "Engineering", team: "Web", isListed: true, isRemote: true, workplaceType: "Remote", employmentType: "FullTime", publishedAt: "2026-12-19T00:00:00Z", descriptionPlain: "React and TypeScript.", jobUrl: "https://jobs.ashbyhq.com/notion/a-1", applyUrl: "https://jobs.ashbyhq.com/notion/a-1/application", compensation: { compensationTierSummary: "$120K – $150K" } };
const workableJob = { title: "QA Automation Engineer", shortcode: "AB12CD", url: "https://apply.workable.com/paymob/j/AB12CD/", shortlink: "https://apply.workable.com/j/AB12CD", location: { location_str: "Cairo, Egypt", telecommuting: false, workplace_type: "on_site" }, locations: [{ city: "Cairo", country: "Egypt", country_name: "Egypt", telecommuting: false, workplace_type: "on_site" }], published_on: "2026-12-17", created_at: "2026-12-16", employment_type: "Full-time", department: "QA" };
const adzunaResult = { id: "4567", title: "<strong>Python</strong> Developer", description: "Join our team building <strong>Python</strong> services…", redirect_url: "https://www.adzuna.co.uk/jobs/land/ad/4567?se=x", company: { display_name: "Acme Ltd" }, location: { display_name: "London, UK" }, created: "2026-12-20T10:00:00Z", salary_min: 45000, salary_max: 55000, contract_time: "full_time", contract_type: "permanent", category: { label: "IT Jobs" } };
const jsearchJob = { job_id: "Zx1", employer_name: "Nile Tech", job_publisher: "LinkedIn", job_title: "Python Developer", job_apply_link: "https://www.linkedin.com/jobs/view/123", job_city: "Cairo", job_state: "Cairo Governorate", job_country: "EG", job_is_remote: false, job_posted_at_timestamp: 1797750000, job_description: "Django and REST APIs.", job_employment_type: "FULLTIME", job_min_salary: null, job_max_salary: null };

test("related words: 'python developer' finds Python engineers, not sales jobs", () => {
  assert.ok(matchesQuery("python developer", "Backend Engineer (Python)"));
  assert.ok(matchesQuery("python developer", "Senior Software Engineer", "python django"));
  assert.ok(!matchesQuery("python developer", "Account Executive"));
  assert.ok(matchesQuery("frontend developer", "Front-End Engineer"));
  assert.ok(matchesQuery("front end developer", "Frontend Engineer"));
  assert.ok(matchesQuery("software engineer", "Backend Developer"));
  assert.ok(matchesQuery("data analyst", "Data Analytics Specialist"));
  assert.ok(matchesQuery("node.js developer", "Node Engineer"));
  assert.ok(matchesQuery("cybersecurity", "Security Engineer"));
  assert.ok(!matchesQuery("data analyst", "Data Engineer"));
  assert.equal(coreQuery("junior python developer"), "python");
  assert.equal(coreQuery("python"), "");
  assert.equal(concepts("developer").core.length, 0);
});

test("ranking still puts the exact title first", () => {
  const exact = { title: "Python Developer", tags: [], text: "" };
  const related = { title: "Backend Engineer", tags: [], text: "We use Python" };
  assert.ok(scoreJob(exact, [], "python developer") > scoreJob(related, [], "python developer"));
  assert.ok(scoreJob(related, [], "python developer") > 20);
});

test("company boards: each system's answer becomes a job with an apply link", () => {
  const g = fromGreenhouse(["stripe", "Stripe"], ghList.jobs[0]);
  assert.equal(g.company, "Stripe");
  assert.equal(g.apply, "https://boards.greenhouse.io/stripe/jobs/4012345");
  assert.equal(g.workplace, "remote");
  assert.deepEqual(g.detail, { kind: "greenhouse", board: "stripe", id: "4012345" });
  assert.equal(fromGreenhouse(["stripe", "Stripe"], ghList.jobs[2]).title, "Software Engineer & Python");

  const l = fromLever(["palantir", "Palantir"], leverPosting);
  assert.equal(l.apply, "https://jobs.lever.co/palantir/5b1c/apply");
  assert.equal(l.url, "https://jobs.lever.co/palantir/5b1c");
  assert.equal(l.type, "full-time");
  assert.match(l.text, /Python and SQL/);
  assert.match(l.text, /Requirements/);

  const a = fromAshby(["notion", "Notion"], ashbyJob);
  assert.equal(a.apply, "https://jobs.ashbyhq.com/notion/a-1/application");
  assert.equal(a.workplace, "remote");
  assert.equal(a.location, "Remote, Cairo, Egypt");
  assert.equal(a.salary, "$120K – $150K");

  const w = fromWorkable(["paymob", "Paymob"], workableJob);
  assert.equal(w.apply, "https://apply.workable.com/paymob/j/AB12CD/");
  assert.equal(w.location, "Cairo, Egypt");
  assert.equal(w.workplace, "onsite");
  assert.deepEqual(w.detail, { kind: "workable", board: "paymob", id: "AB12CD" });
});

test("company boards are split into parts that stay under the free plan's 50 calls", () => {
  for (const kind of Object.keys(COMPANIES)) {
    assert.ok(PART_SIZE[kind] <= 12, kind);
    assert.equal(partsOf(kind), Math.ceil(COMPANIES[kind].length / PART_SIZE[kind]));
    const names = COMPANIES[kind].map(([b]) => b);
    assert.equal(new Set(names).size, names.length, `${kind} has no repeats`);
  }
  assert.deepEqual(parseBoardId("greenhouse:0"), { kind: "greenhouse", part: 0 });
  assert.equal(parseBoardId("greenhouse:999"), null);
  assert.equal(parseBoardId("evil:0"), null);
  assert.ok(boardSites().length >= 20);
});

function boardFetch({ missing = [] } = {}) {
  const calls = [];
  const fn = async (u) => {
    const url = String(u);
    calls.push(url);
    if (missing.some((m) => url.includes(`/${m}`))) return new Response("Not found", { status: 404 });
    if (/boards-api\.greenhouse\.io\/v1\/boards\/[^/]+\/jobs\/\d+/.test(url)) return Response.json(ghJob);
    if (url.includes("boards-api.greenhouse.io")) return Response.json(ghList);
    if (url.includes("api.lever.co")) return Response.json([leverPosting]);
    if (url.includes("api.ashbyhq.com")) return Response.json({ jobs: [ashbyJob] });
    if (url.includes("apply.workable.com")) return Response.json({ name: "Paymob", jobs: [url.includes("details=true") ? { ...workableJob, description: "<p>Selenium and Python.</p>" } : workableJob] });
    throw new Error("unexpected " + url);
  };
  fn.calls = calls;
  return fn;
}

test("a part skips companies that don't answer and fails only when none do", async () => {
  const real = globalThis.fetch;
  try {
    globalThis.fetch = boardFetch({ missing: ["airbnb", "gitlab"] });
    const { jobs, missing } = await loadPart("greenhouse", 0);
    assert.deepEqual(missing, ["Airbnb", "GitLab"]);
    assert.equal(jobs.length, 3 * (PART_SIZE.greenhouse - 2));
    globalThis.fetch = async () => new Response("down", { status: 503 });
    await assert.rejects(loadPart("lever", 0), /no company answered/);
  } finally {
    globalThis.fetch = real;
  }
});

test("/api/jobs?source=greenhouse:0 searches company boards with related words and location", async () => {
  const real = globalThis.fetch;
  try {
    globalThis.fetch = boardFetch();
    let r = await worker.fetch(new Request("https://app.test/api/jobs?q=python+developer&source=greenhouse:0"), {});
    let d = await r.json();
    assert.equal(r.status, 200);
    // Every company in the part has the same 3 sample jobs; two are Python jobs, but titles+companies are unique.
    assert.ok(d.jobs.length >= 2);
    assert.ok(d.jobs.every((j) => /python/i.test(j.title)));
    assert.ok(d.jobs.every((j) => /^https:\/\//.test(j.apply)));
    // In Egypt: the San Francisco office job is left out, the EMEA remote job stays.
    r = await worker.fetch(new Request("https://app.test/api/jobs?q=python+developer&location=Egypt&source=greenhouse:0"), {});
    d = await r.json();
    assert.ok(d.jobs.length >= 1);
    assert.ok(d.jobs.every((j) => j.location === "Remote - EMEA"));
    r = await worker.fetch(new Request("https://app.test/api/jobs?q=python&source=greenhouse:99"), {});
    assert.equal(r.status, 400);
  } finally {
    globalThis.fetch = real;
  }
});

test("/api/job-detail loads the full text for Greenhouse and Workable jobs", async () => {
  const real = globalThis.fetch;
  try {
    globalThis.fetch = boardFetch();
    let r = await worker.fetch(new Request("https://app.test/api/job-detail?kind=greenhouse&board=stripe&id=4012345"), {});
    let d = await r.json();
    assert.equal(r.status, 200);
    assert.match(d.text, /Build payment APIs in Python/);
    assert.equal(d.company, "Stripe");
    r = await worker.fetch(new Request("https://app.test/api/job-detail?kind=workable&board=paymob&id=AB12CD"), {});
    d = await r.json();
    assert.match(d.text, /Selenium and Python/);
    // Only companies on our list, so the endpoint can't be used to fetch anything else.
    r = await worker.fetch(new Request("https://app.test/api/job-detail?kind=greenhouse&board=not-on-list&id=1"), {});
    assert.equal(r.status, 400);
  } finally {
    globalThis.fetch = real;
  }
});

test("/api/sources lists the search sites and every board part", async () => {
  const r = await worker.fetch(new Request("https://app.test/api/sources"), {});
  const d = await r.json();
  const ids = d.sources.map((s) => s.id);
  assert.deepEqual(ids.slice(0, 6), ["remotive", "himalayas", "jobicy", "remoteok", "arbeitnow", "hn"]);
  assert.ok(ids.includes("greenhouse:0") && ids.includes("lever:0") && ids.includes("ashby:0") && ids.includes("workable:0"));
  assert.ok(!ids.includes("adzuna") && !ids.includes("jsearch"));
  const keyed = await (await worker.fetch(new Request("https://app.test/api/sources"), { ADZUNA_APP_ID: "a", ADZUNA_APP_KEY: "b", JSEARCH_KEY: "c" })).json();
  assert.ok(keyed.sources.some((s) => s.id === "adzuna") && keyed.sources.some((s) => s.id === "jsearch"));
});

test("location: jobs there, plus remote jobs open to the region", () => {
  const j = (location, workplace = "onsite", worldwide = false) => ({ location, workplace, worldwide });
  assert.ok(fitsLocation(j("Cairo, Egypt"), "Egypt"));
  assert.ok(fitsLocation(j("Giza"), "egypt"));
  assert.ok(fitsLocation(j("Remote", "remote"), "Egypt"));
  assert.ok(fitsLocation(j("Remote - EMEA", "remote"), "Egypt"));
  assert.ok(fitsLocation(j("Anywhere", "remote", true), "Egypt"));
  assert.ok(!fitsLocation(j("Remote - US", "remote"), "Egypt"));
  assert.ok(!fitsLocation(j("New York, NY"), "Egypt"));
  assert.ok(fitsLocation(j("Dubai, UAE"), "United Arab Emirates"));
  assert.ok(fitsLocation(j("Riyadh"), "Saudi Arabia"));
  assert.ok(fitsLocation(j("New York, NY"), ""));
});

test("Adzuna: right countries per place, and results map with their link", async () => {
  assert.deepEqual(adzunaPlan("Egypt"), { countries: ["gb", "us"], where: "", extra: " remote" });
  assert.deepEqual(adzunaPlan("Germany").countries, ["de"]);
  assert.deepEqual(adzunaPlan("London"), { countries: ["gb"], where: "London", extra: "" });
  const a = fromAdzuna(adzunaResult, "gb");
  assert.equal(a.title, "Python Developer");
  assert.equal(a.apply, adzunaResult.redirect_url);
  assert.equal(a.salary, "GBP 45,000–55,000 / year");
  assert.equal(a.type, "full-time");

  const real = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (u) => { seen.push(String(u)); return Response.json({ count: 1, results: [adzunaResult] }); };
  try {
    const jobs = await LOADERS.adzuna("python developer", { location: "Egypt", env: { ADZUNA_APP_ID: "id1", ADZUNA_APP_KEY: "key1" } });
    assert.equal(jobs.length, 2);
    assert.ok(seen[0].startsWith("https://api.adzuna.com/v1/api/jobs/gb/search/1?"));
    assert.match(seen[0], /what=python\+developer\+remote/);
    assert.match(seen[1], /jobs\/us\/search/);
  } finally {
    globalThis.fetch = real;
  }
});

test("JSearch (Google for Jobs): maps the publisher and apply link, sends the key as a header", async () => {
  const j = fromJSearch(jsearchJob);
  assert.equal(j.apply, "https://www.linkedin.com/jobs/view/123");
  assert.equal(j.publisher, "LinkedIn");
  assert.equal(j.location, "Cairo, Cairo Governorate, EG");
  assert.equal(j.type, "full-time");
  const real = globalThis.fetch;
  let init;
  globalThis.fetch = async (u, i) => { init = { url: String(u), ...i }; return Response.json({ status: "OK", data: [jsearchJob] }); };
  try {
    const jobs = await LOADERS.jsearch("python developer", { location: "Egypt", env: { JSEARCH_KEY: "k" } });
    assert.equal(jobs.length, 1);
    assert.equal(init.headers["x-rapidapi-key"], "k");
    assert.match(init.url, /query=python\+developer\+in\+Egypt/);
  } finally {
    globalThis.fetch = real;
  }
});

test("keyed services only switch on with their keys", () => {
  assert.ok(!activeSources({}).includes("adzuna"));
  assert.ok(!activeSources({ ADZUNA_APP_ID: "x" }).includes("adzuna"));
  assert.ok(activeSources({ ADZUNA_APP_ID: "x", ADZUNA_APP_KEY: "y" }).includes("adzuna"));
  assert.ok(activeSources({ JSEARCH_KEY: "k" }).includes("jsearch"));
  assert.ok(!activeSources({}).some((id) => SOURCES[id].board));
});

test("live fixes: HN skips video links, Arbeitnow double-escaped HTML, home-based counts as remote", async () => {
  const { fromHN, fromArbeitnow } = await import("../src/jobs.js");
  const hn = fromHN({ objectID: "9", parent_id: 1, created_at_i: 1797750000, comment_text: 'Evaboot | Agentic Python Engineer | REMOTE worldwide<p>Demo: <a href="https:&#x2F;&#x2F;www.youtube.com&#x2F;watch?v=abc">video</a> Apply: <a href="https:&#x2F;&#x2F;evaboot.example&#x2F;careers">careers</a>' });
  assert.equal(hn.apply, "https://evaboot.example/careers");
  const onlyVideo = fromHN({ objectID: "10", parent_id: 1, comment_text: 'X | Dev | Remote<p><a href="https:&#x2F;&#x2F;youtu.be&#x2F;abc">demo</a>' });
  assert.equal(onlyVideo.apply, "https://news.ycombinator.com/item?id=10");
  const arb = fromArbeitnow({ slug: "x", title: "Python Backend Engineer", company_name: "Picnic", description: "&lt;h2&gt;&lt;strong&gt;In a nutshell&amp;nbsp;&lt;/strong&gt;&lt;/h2&gt; &lt;p&gt;As a Python engineer&lt;/p&gt;", url: "https://www.arbeitnow.com/jobs/x", location: "Amsterdam" });
  assert.ok(!/[<>]/.test(arb.text) && /In a nutshell/.test(arb.text) && /As a Python engineer/.test(arb.text), arb.text);
  const gh = fromGreenhouse(["canonical", "Canonical"], { id: 1, title: "Python Engineer", location: { name: "Home based - EMEA" }, absolute_url: "https://boards.greenhouse.io/canonical/jobs/1" });
  assert.equal(gh.workplace, "remote");
});

test("Workable accounts are asked one at a time", async () => {
  const real = globalThis.fetch;
  let inflight = 0, max = 0;
  globalThis.fetch = async () => { inflight++; max = Math.max(max, inflight); await new Promise((r) => setTimeout(r, 5)); inflight--; return Response.json({ name: "X", jobs: [workableJob] }); };
  try {
    const { jobs } = await loadPart("workable", 0);
    assert.equal(max, 1);
    assert.equal(jobs.length, PART_SIZE.workable);
  } finally {
    globalThis.fetch = real;
  }
});
