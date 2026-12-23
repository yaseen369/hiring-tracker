import { test } from "node:test";
import assert from "node:assert/strict";
import { fromRemotive, fromHimalayas, fromJobicy, fromJooble, fromRemoteOK, fromArbeitnow, fromHN, matchesQuery, rankJobs, scoreJob, cleanQuery, searchJobs, levelOf, jobTypeOf, activeSources, safeLink, firstLink } from "../src/jobs.js";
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
  assert.equal(r.type, "full-time");
  assert.equal(r.level, "entry");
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

// Sample answers in the shapes the sites' API docs describe (Remotive, Himalayas, Jobicy, Jooble).
export const jobicyJob = {
  id: 77, url: "https://jobicy.com/jobs/77-junior-data-analyst", jobTitle: "Junior Data Analyst", companyName: "Delta &amp; Co",
  jobIndustry: ["Data Science &amp; Analytics"], jobType: ["Full-Time"], jobGeo: "Anywhere", jobLevel: "Any",
  jobExcerpt: "Analyse data with SQL and Python.", jobDescription: "<p>Analyse data with <strong>SQL</strong> and Python.</p>",
  pubDate: "2026-12-21 08:00:00", salaryMin: 30000, salaryMax: 40000, salaryCurrency: "USD", salaryPeriod: "yearly",
};
const remoteokFeed = [
  { legal: "API Terms of Service: please link back to the job on Remote OK and credit Remote OK as the source." },
  { id: "501", slug: "remote-junior-python-developer-acme-501", epoch: 1797800000, date: "2026-12-20T10:00:00+00:00", company: "Acme", position: "Junior Python Developer", tags: ["python", "backend"], description: "<p>Python and Django.</p>", location: "Worldwide", salary_min: 40000, salary_max: 60000, url: "https://remoteok.com/remote-jobs/remote-junior-python-developer-acme-501" },
  { id: "502", slug: "designer-502", position: "Product Designer", company: "Beta", tags: ["design"], description: "<p>Figma.</p>", location: "", date: "2026-12-19T10:00:00+00:00", url: "https://remoteok.com/remote-jobs/designer-502" },
];
const arbeitnowFeed = { data: [
  { slug: "python-developer-berlin-1", company_name: "Gamma GmbH", title: "Python Developer", description: "<p>Python, Django, on-site in Berlin.</p>", remote: false, url: "https://www.arbeitnow.com/jobs/companies/gamma/python-developer-berlin-1", tags: ["Python"], job_types: ["full time"], location: "Berlin", created_at: 1797700000 },
  { slug: "sales-2", company_name: "Delta", title: "Sales Manager", description: "<p>Sales.</p>", remote: true, url: "https://www.arbeitnow.com/jobs/companies/delta/sales-2", tags: [], job_types: [], location: "Munich", created_at: 1797600000 },
] };
const hnStories = { hits: [{ objectID: "4242", title: "Ask HN: Who is hiring? (December 2026)" }] };
const hnComments = { hits: [
  { objectID: "4300", parent_id: 4242, created_at_i: 1797750000, comment_text: "Acme Robotics | Junior Backend Engineer | Remote (Worldwide) | $60k-$80k<p>We use Python and Postgres. Apply: jobs@example.com" },
  { objectID: "4301", parent_id: 4300, created_at_i: 1797750100, comment_text: "Is this still open?" },
] };
const joobleJob = { id: 99, title: "<b>Python</b> Developer", location: "Cairo, Egypt", snippet: "On-site role in Cairo. Python, Django.", salary: "15000 EGP", source: "x", type: "Full-time", link: "https://jooble.org/desc/99", company: "Nile Soft", updated: "2026-12-20T10:00:00.000" };

test("normalises Jobicy and Jooble jobs and classifies them", () => {
  const j = fromJobicy(jobicyJob);
  assert.equal(j.company, "Delta & Co");
  assert.equal(j.type, "full-time");
  assert.equal(j.level, "entry");
  assert.equal(j.worldwide, true);
  assert.equal(j.salary, "USD 30,000–40,000 / yearly");
  assert.equal(j.text, "Analyse data with SQL and Python.");
  const o = fromJooble(joobleJob);
  assert.equal(o.title, "Python Developer");
  assert.equal(o.workplace, "onsite");
  assert.equal(o.worldwide, false);
  assert.equal(levelOf("Senior Engineer"), "senior");
  assert.equal(levelOf("Software Engineer"), "");
  assert.equal(jobTypeOf("part_time"), "part-time");
  assert.deepEqual(activeSources({}), ["remotive", "himalayas", "jobicy", "remoteok", "arbeitnow", "hn", "workingnomads", "remotefirst", "smartrecruiters"]);
  assert.deepEqual(activeSources({ JOOBLE_KEY: "k" }).slice(-1), ["jooble"]);
});

test("normalises Remote OK, Arbeitnow and Hacker News jobs", () => {
  const r = fromRemoteOK(remoteokFeed[1]);
  assert.equal(r.url, "https://remoteok.com/remote-jobs/remote-junior-python-developer-acme-501");
  assert.equal(r.apply, r.url);
  assert.equal(r.level, "entry");
  assert.equal(r.salary, "USD 40,000–60,000 / year");
  const a = fromArbeitnow(arbeitnowFeed.data[0]);
  assert.equal(a.workplace, "onsite");
  assert.equal(a.type, "full-time");
  assert.equal(a.location, "Berlin");
  const h = fromHN(hnComments.hits[0]);
  assert.equal(h.company, "Acme Robotics");
  assert.equal(h.title, "Junior Backend Engineer");
  assert.equal(h.workplace, "remote");
  assert.equal(h.worldwide, true);
  assert.equal(h.salary, "$60k-$80k");
  assert.equal(h.url, "https://news.ycombinator.com/item?id=4300");
  assert.equal(matchesQuery("python developer", "Python Developer"), true);
  assert.equal(matchesQuery("python developer", "Sales Manager"), false);
});

function fakeFetch(failHost) {
  const calls = [];
  const fn = async (url, init) => {
    url = String(url);
    calls.push(url);
    if (failHost && url.includes(failHost)) return new Response("down", { status: 503 });
    if (url.includes("remotive.com")) return new Response(JSON.stringify({ "job-count": 1, jobs: [remotiveJob] }));
    if (url.includes("himalayas.app")) return new Response(JSON.stringify({ jobs: url.includes("page=1") ? [himalayasJob] : [] }));
    if (url.includes("jobicy.com")) return new Response(JSON.stringify({ jobs: [jobicyJob] }));
    if (url.includes("remoteok.com")) return new Response(JSON.stringify(remoteokFeed));
    if (url.includes("arbeitnow.com")) return new Response(JSON.stringify(url.includes("page=1") ? arbeitnowFeed : { data: [] }));
    if (url.includes("search_by_date")) return new Response(JSON.stringify(hnStories));
    if (url.includes("hn.algolia.com")) { assert.match(url, /story_4242/); return new Response(JSON.stringify(hnComments)); }
    if (url.includes("jooble.org")) { assert.equal(init.method, "POST"); assert.match(init.body, /"location":"Egypt"/); return new Response(JSON.stringify({ totalCount: 1, jobs: [joobleJob] })); }
    if (url.includes("boards-api.greenhouse.io")) return new Response(JSON.stringify({ jobs: [{ id: 1, title: "Backend Engineer", absolute_url: "https://boards.greenhouse.io/x/jobs/1", location: { name: "Remote" }, updated_at: "2026-12-20T10:00:00-05:00" }] }));
    if (url.includes("api.lever.co")) return new Response(JSON.stringify([{ id: "l1", text: "Data Engineer", hostedUrl: "https://jobs.lever.co/x/l1", applyUrl: "https://jobs.lever.co/x/l1/apply", categories: { location: "Remote" }, createdAt: 1797700000000 }]));
    if (url.includes("api.ashbyhq.com")) return new Response(JSON.stringify({ jobs: [{ id: "a1", title: "Frontend Engineer", jobUrl: "https://jobs.ashbyhq.com/x/a1", applyUrl: "https://jobs.ashbyhq.com/x/a1/application", isRemote: true, workplaceType: "Remote", isListed: true, publishedAt: "2026-12-19T00:00:00Z" }] }));
    if (url.includes("apply.workable.com")) return new Response(JSON.stringify({ name: "X", jobs: [{ title: "QA Engineer", shortcode: "ABC123", url: "https://apply.workable.com/x/j/ABC123/", telecommuting: true, published_on: "2026-12-18" }] }));
    if (url.includes("workingnomads.com")) return new Response(JSON.stringify([{ url: "https://www.workingnomads.com/job/go/7/", title: "Python Developer", company_name: "W", tags: "python", location: "Anywhere", pub_date: "2026-12-20T00:00:00Z", description: "" }]));
    if (url.includes("remotefirstjobs.com")) return new Response(JSON.stringify({ jobs: url.includes("page=0") ? [{ id: "r1", url: "https://remotefirstjobs.com/companies/r/jobs/r1", company_name: "R", title: "Python Engineer", locations: [], published_at: "2026-12-20T00:00:00" }] : [] }));
    if (url.includes("api.smartrecruiters.com")) return new Response(JSON.stringify({ content: url.includes("DeliveryHero") ? [{ id: "s1", name: "Python Engineer", company: { identifier: "DeliveryHero", name: "Delivery Hero" }, location: { fullLocation: "Dubai, United Arab Emirates" }, releasedDate: "2026-12-20T00:00:00Z" }] : [] }));
    throw new Error("unexpected " + url);
  };
  fn.calls = calls;
  return fn;
}

test("searchJobs queries every source, caches, and keeps going when one fails", async () => {
  const realFetch = globalThis.fetch;
  const f = fakeFetch("himalayas.app");
  globalThis.fetch = f;
  const store = new Map();
  const cache = { match: async (req) => store.get(req.url)?.clone(), put: async (req, res) => { store.set(req.url, res); } };
  try {
    const first = await searchJobs("python", { cache });
    assert.equal(first.lists.length, 8);
    assert.deepEqual(first.failed.map((x) => x.source), ["himalayas"]);
    assert.match(first.failed[0].error, /503/);
    assert.deepEqual(first.counts, { remotive: 1, jobicy: 1, remoteok: 1, arbeitnow: 1, hn: 1, workingnomads: 1, remotefirst: 1, smartrecruiters: 1 });
    const before = f.calls.length;
    await searchJobs("python", { cache });
    assert.ok(f.calls.slice(before).every((u) => u.includes("himalayas.app"))); // cached sources not fetched again
    const withKey = await searchJobs("python", { env: { JOOBLE_KEY: "k" }, location: "Egypt", only: ["jooble"] });
    assert.equal(withKey.lists[0][0].source, "jooble");
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("diag checks every AI model and every job site", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = fakeFetch(null);
  try {
    const env = { AI: { run: async () => ({ choices: [{ message: { content: "OK" }, finish_reason: "stop" }] }) } };
    const res = await worker.fetch(new Request("https://app.test/api/diag"), env);
    const d = await res.json();
    assert.equal(d.models.length, 3);
    assert.deepEqual(d.job_sites.map((j) => [j.site, j.ok]), [["Remotive", true], ["Himalayas", true], ["Jobicy", true], ["Remote OK", true], ["Arbeitnow", true], ["Hacker News", true], ["Working Nomads", true], ["Remote First Jobs", true], ["SmartRecruiters", true], ["Jooble", null], ["Adzuna", null], ["Google for Jobs (JSearch)", null], ["Greenhouse (Airbnb)", true], ["Lever (Palantir)", true], ["Ashby (Notion)", true], ["Workable (Hugging Face)", true]]);
    assert.equal(d.summary, "Everything works");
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


// ---- Apply links: every job from every site must come with a link to apply ----

test("every source gives each job an https apply link and a source page", () => {
  const all = [
    ["remotive", fromRemotive(remotiveJob), remotiveJob.url, remotiveJob.url],
    ["himalayas", fromHimalayas(himalayasJob), himalayasJob.guid, "https://beta.example/apply"],
    ["jobicy", fromJobicy(jobicyJob), jobicyJob.url, jobicyJob.url],
    ["jooble", fromJooble(joobleJob), joobleJob.link, joobleJob.link],
    ["remoteok", fromRemoteOK(remoteokFeed[1]), remoteokFeed[1].url, remoteokFeed[1].url],
    ["arbeitnow", fromArbeitnow(arbeitnowFeed.data[0]), arbeitnowFeed.data[0].url, arbeitnowFeed.data[0].url],
    ["hn", fromHN(hnComments.hits[0]), "https://news.ycombinator.com/item?id=4300", "https://news.ycombinator.com/item?id=4300"],
  ];
  for (const [name, job, page, apply] of all) {
    assert.equal(job.url, page, `${name} page`);
    assert.equal(job.apply, apply, `${name} apply`);
    assert.match(job.apply, /^https:\/\//, `${name} apply is https`);
  }
});

test("a job with a missing or unsafe link falls back to its job page or the site", () => {
  const noApply = fromHimalayas({ ...himalayasJob, applicationLink: "" });
  assert.equal(noApply.apply, himalayasJob.guid);
  const bad = fromHimalayas({ ...himalayasJob, applicationLink: "javascript:alert(1)" });
  assert.equal(bad.apply, himalayasJob.guid);
  const noUrl = fromRemotive({ ...remotiveJob, url: "" });
  assert.equal(noUrl.url, "https://remotive.com");
  assert.equal(noUrl.apply, "https://remotive.com");
  const slugOnly = fromRemoteOK({ ...remoteokFeed[1], url: undefined });
  assert.equal(slugOnly.apply, "https://remoteok.com/remote-jobs/remote-junior-python-developer-acme-501");
  const arb = fromArbeitnow({ ...arbeitnowFeed.data[0], url: "data:text/html,hi" });
  assert.equal(arb.apply, "https://www.arbeitnow.com");
});

test("Hacker News posts use the employer's own link from the comment", () => {
  // Shape of Algolia's comment_text: links are <a href> with escaped slashes.
  const hit = { objectID: "4400", parent_id: 4242, created_at_i: 1797750000, comment_text: 'Brightpath | Backend Engineer | Remote<p>Apply here: <a href="https:&#x2F;&#x2F;brightpath.example&#x2F;careers&#x2F;backend" rel="nofollow">https:&#x2F;&#x2F;brightpath.example&#x2F;careers&#x2F;backend</a>' };
  const job = fromHN(hit);
  assert.equal(job.apply, "https://brightpath.example/careers/backend");
  assert.equal(job.url, "https://news.ycombinator.com/item?id=4400");
  // A plain link in the text works too; HN's own links are skipped.
  const plain = fromHN({ ...hit, comment_text: 'Gamma | Data Engineer | Berlin<p>See <a href="https:&#x2F;&#x2F;news.ycombinator.com&#x2F;item?id=1">earlier</a> and https://gamma.example/jobs.' });
  assert.equal(plain.apply, "https://gamma.example/jobs");
  // Only an email address: apply goes to the post itself.
  assert.equal(fromHN(hnComments.hits[0]).apply, "https://news.ycombinator.com/item?id=4300");
});

test("safeLink keeps only http(s) links", () => {
  assert.equal(safeLink("https://a.example/x?y=1"), "https://a.example/x?y=1");
  assert.equal(safeLink("javascript:alert(1)"), "");
  assert.equal(safeLink("/jobs/1"), "");
  assert.equal(safeLink("https://user:pw@a.example"), "");
  assert.equal(firstLink("no links here"), "");
});

test("the jobs API returns apply links for every job", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u) => {
    const url = String(u);
    const body = url.includes("remotive") ? { jobs: [remotiveJob] }
      : url.includes("himalayas") ? { jobs: [himalayasJob] }
      : url.includes("jobicy") ? { jobs: [jobicyJob] }
      : url.includes("remoteok") ? remoteokFeed
      : url.includes("arbeitnow") ? arbeitnowFeed
      : url.includes("search_by_date") ? hnStories
      : url.includes("algolia") ? hnComments
      : {};
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    for (const source of ["remotive", "himalayas", "jobicy", "remoteok", "arbeitnow", "hn"]) {
      const res = await worker.fetch(new Request(`https://x.test/api/jobs?q=developer&source=${source}`), {});
      const data = await res.json();
      assert.equal(res.status, 200, source);
      for (const j of data.jobs) {
        assert.match(j.apply, /^https:\/\//, `${source} apply`);
        assert.match(j.url, /^https:\/\//, `${source} url`);
      }
    }
  } finally {
    globalThis.fetch = realFetch;
  }
});
