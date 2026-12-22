import { test } from "node:test";
import assert from "node:assert/strict";
import { fromRemotive, fromHimalayas, rankJobs, scoreJob, cleanQuery, searchJobs } from "../src/jobs.js";
import worker from "../src/index.js";

const remotiveJob = {
  id: 11, url: "https://remotive.com/remote-jobs/software-dev/junior-python-11", title: "Junior Python Developer",
  company_name: "Acme", job_type: "full_time", publication_date: "2026-12-20T10:00:00", candidate_required_location: "Worldwide",
  salary: "$40k - $50k", tags: ["python", "fastapi"], description: "<p>Build REST APIs with <b>Python</b>, FastAPI and PostgreSQL.</p>",
};
const himalayasJob = {
  title: "Backend Engineer", companyName: "Beta", employmentType: "Full Time", locationRestrictions: ["Germany", "Spain"],
  minSalary: 50000, maxSalary: 60000, currency: "EUR", salaryPeriod: "year", pubDate: 1797800000, expiryDate: 1897800000,
  applicationLink: "https://beta.example/apply", guid: "https://himalayas.app/companies/beta/jobs/backend-engineer",
  categories: ["Backend", "Node.js"], description: "<p>Node.js, Docker and PostgreSQL.</p>",
};

test("normalises Remotive and Himalayas jobs with source links", () => {
  const r = fromRemotive(remotiveJob);
  assert.equal(r.worldwide, true);
  assert.equal(r.type, "full time");
  assert.equal(r.url, remotiveJob.url);
  assert.match(r.text, /Python, FastAPI/);
  const h = fromHimalayas(himalayasJob);
  assert.equal(h.worldwide, false);
  assert.equal(h.location, "Germany, Spain");
  assert.equal(h.apply, "https://beta.example/apply");
  assert.equal(h.url, himalayasJob.guid);
  assert.equal(h.salary, "EUR 50,000–60,000 / year");
});

test("ranks by skills and title, drops duplicates, expired and non-worldwide when asked", () => {
  const r = fromRemotive(remotiveJob);
  const h = fromHimalayas(himalayasJob);
  const expired = { ...fromHimalayas({ ...himalayasJob, title: "Old", expiryDate: 1000 }) };
  const ranked = rankJobs([[r, { ...r, id: "dup" }], [h, expired]], { skills: ["Python", "FastAPI", "PostgreSQL"], query: "python developer" });
  assert.deepEqual(ranked.map((j) => j.title), ["Junior Python Developer", "Backend Engineer"]);
  assert.ok(ranked[0].match > ranked[1].match);
  assert.equal(rankJobs([[r], [h]], { worldwideOnly: true }).length, 1);
  assert.ok(scoreJob(r, [], "") >= 1);
});

test("cleanQuery strips odd characters", () => {
  assert.equal(cleanQuery("  C++ <script>dev  "), "C++ script dev");
});

test("searchJobs uses the cache and keeps going when one source fails", async () => {
  const realFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (url) => {
    calls++;
    if (String(url).includes("remotive.com")) return new Response(JSON.stringify({ jobs: [remotiveJob] }));
    return new Response("down", { status: 503 });
  };
  const store = new Map();
  const cache = { match: async (req) => store.get(req.url)?.clone(), put: async (req, res) => { store.set(req.url, res); } };
  try {
    const first = await searchJobs("python", { cache });
    assert.equal(first.lists.length, 1);
    assert.deepEqual(first.failed, ["himalayas"]);
    const before = calls;
    await searchJobs("python", { cache });
    assert.equal(calls - before, 1); // only the failed source is tried again
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("/api/jobs validates the query and /api/cv-profile reads titles", async () => {
  let r = await worker.fetch(new Request("https://app.test/api/jobs?q=a"), {});
  assert.equal(r.status, 400);
  const env = { AI: { run: async () => ({ choices: [{ message: { content: "@@TITLES\n- Backend Developer\n@@SKILLS\n- Python\n@@END" } }] }) } };
  r = await worker.fetch(new Request("https://app.test/api/cv-profile", { method: "POST", body: JSON.stringify({ cv: "x".repeat(60) }) }), env);
  assert.deepEqual(await r.json(), { titles: ["Backend Developer"], skills: ["Python"] });
});
