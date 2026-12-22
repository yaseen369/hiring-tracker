// Job search across free job boards whose terms allow it (checked Dec 2026):
// - Remotive  https://remotive.com/api/remote-jobs   Credit Remotive and link back to each job; at most 2 requests a minute,
//   a few a day advised, so each search is cached for 12 hours. Don't pass jobs on to other job boards.
// - Himalayas https://himalayas.app/jobs/api/search  Call from the backend, use applicationLink unchanged, show Himalayas
//   as the source, remove expired jobs. Cached for 1 hour.
// - Jobicy    https://jobicy.com/api/jobs            Keep Jobicy as the source with the canonical job link, don't poll more
//   than hourly. Cached for 1 hour.
// - Jooble (optional) https://jooble.org/api/{key}  Only when the owner adds a free key as the JOOBLE_KEY secret; 100
//   requests a day per key, so cached for 6 hours. Adds on-site jobs in countries like Egypt and Saudi Arabia.
// Jobs are only shown in this app, never passed on to other job boards.
import { htmlToText } from "./extract.js";

export const SOURCES = {
  remotive: { name: "Remotive", home: "https://remotive.com", ttl: 12 * 3600 },
  himalayas: { name: "Himalayas", home: "https://himalayas.app", ttl: 3600 },
  jobicy: { name: "Jobicy", home: "https://jobicy.com", ttl: 3600 },
  jooble: { name: "Jooble", home: "https://jooble.org", ttl: 6 * 3600, needsKey: true },
};

const MAX_TEXT = 4000;

export function cleanQuery(q) {
  return String(q || "")
    .replace(/[^\p{L}\p{N}+#.\- ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

function excerpt(text, n = 260) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n).replace(/\s\S*$/, "") + "…" : t;
}

/* ---------- Classifying jobs for filters ---------- */

export function jobTypeOf(...hints) {
  const h = hints.join(" ").toLowerCase();
  if (/intern/.test(h)) return "internship";
  if (/part[\s_-]?time/.test(h)) return "part-time";
  if (/contract|freelance|temporary|temp\b/.test(h)) return "contract";
  if (/full[\s_-]?time|permanent/.test(h)) return "full-time";
  return "";
}

export function levelOf(title, ...hints) {
  const t = `${title} ${hints.join(" ")}`.toLowerCase();
  if (/\b(intern|internship|junior|jr\.?|graduate|entry[\s-]?level|trainee|associate|new grad)\b/.test(t)) return "entry";
  if (/\b(senior|sr\.?|lead|principal|staff|head|director|manager|architect|vp|chief)\b/.test(t)) return "senior";
  if (/\b(mid[\s-]?level|middle|intermediate|ii)\b/.test(t)) return "mid";
  return "";
}

export function workplaceOf(source, ...hints) {
  const h = hints.join(" ").toLowerCase();
  if (/hybrid/.test(h)) return "hybrid";
  if (source !== "jooble") return "remote";
  if (/remote|work from home|wfh|عن بعد/.test(h)) return "remote";
  return "onsite";
}

function salaryText(min, max, currency, period) {
  if (!min && !max) return "";
  const nums = [min, max].filter(Boolean).map((n) => Number(n).toLocaleString("en"));
  return `${currency || ""} ${nums.join("–")}${period ? " / " + period : ""}`.trim();
}

function finish(job) {
  job.text = job.text.slice(0, MAX_TEXT);
  job.excerpt = excerpt(job.excerpt || job.text);
  return job;
}

/* ---------- Source adapters ---------- */

export function fromRemotive(job) {
  const text = htmlToText(job.description || "");
  const loc = String(job.candidate_required_location || "").trim();
  return finish({
    id: `remotive-${job.id}`,
    source: "remotive",
    title: String(job.title || "").trim(),
    company: String(job.company_name || "").trim(),
    location: loc || "Worldwide",
    worldwide: !loc || /worldwide|anywhere/i.test(loc),
    workplace: "remote",
    type: jobTypeOf(job.job_type || ""),
    level: levelOf(job.title || ""),
    salary: String(job.salary || "").trim(),
    posted: Date.parse(job.publication_date) || null,
    url: String(job.url || ""),
    apply: String(job.url || ""),
    tags: Array.isArray(job.tags) ? job.tags.slice(0, 12).map(String) : [],
    text,
  });
}

export function fromHimalayas(job) {
  const text = htmlToText(job.description || job.excerpt || "");
  const places = Array.isArray(job.locationRestrictions) ? job.locationRestrictions.map((p) => (typeof p === "string" ? p : p?.name || "")).filter(Boolean) : [];
  const page = /^https?:\/\//.test(String(job.guid || "")) ? String(job.guid) : SOURCES.himalayas.home + "/jobs";
  return finish({
    id: `himalayas-${job.guid || job.title + job.companyName}`,
    source: "himalayas",
    title: String(job.title || "").trim(),
    company: String(job.companyName || "").trim(),
    location: places.length ? places.slice(0, 4).join(", ") + (places.length > 4 ? "…" : "") : "Worldwide",
    worldwide: places.length === 0,
    workplace: "remote",
    type: jobTypeOf(job.employmentType || ""),
    level: levelOf(job.title || "", job.seniority || ""),
    salary: salaryText(job.minSalary, job.maxSalary, job.currency, job.salaryPeriod),
    posted: job.pubDate ? Number(job.pubDate) * 1000 : null,
    expires: job.expiryDate ? Number(job.expiryDate) * 1000 : null,
    url: page,
    apply: String(job.applicationLink || page),
    tags: Array.isArray(job.categories) ? job.categories.slice(0, 12).map(String) : [],
    excerpt: String(job.excerpt || ""),
    text,
  });
}

export function fromJobicy(job) {
  const text = htmlToText(job.jobDescription || job.jobExcerpt || "");
  const geo = String(job.jobGeo || "").trim();
  const types = Array.isArray(job.jobType) ? job.jobType.join(" ") : String(job.jobType || "");
  return finish({
    id: `jobicy-${job.id}`,
    source: "jobicy",
    title: htmlToText(String(job.jobTitle || "")),
    company: htmlToText(String(job.companyName || "")),
    location: geo || "Worldwide",
    worldwide: !geo || /anywhere|worldwide/i.test(geo),
    workplace: "remote",
    type: jobTypeOf(types),
    level: levelOf(String(job.jobTitle || ""), String(job.jobLevel || "").replace(/any/i, "")),
    salary: salaryText(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod),
    posted: Date.parse(job.pubDate) || null,
    url: String(job.url || ""),
    apply: String(job.url || ""),
    tags: Array.isArray(job.jobIndustry) ? job.jobIndustry.map((x) => htmlToText(String(x))) : [],
    excerpt: htmlToText(String(job.jobExcerpt || "")),
    text,
  });
}

export function fromJooble(job) {
  const text = htmlToText(job.snippet || "");
  const loc = String(job.location || "").trim();
  return finish({
    id: `jooble-${job.id}`,
    source: "jooble",
    title: htmlToText(String(job.title || "")),
    company: String(job.company || "").trim(),
    location: loc || "—",
    worldwide: false,
    workplace: workplaceOf("jooble", job.title || "", loc, job.type || "", text),
    type: jobTypeOf(job.type || "", job.title || ""),
    level: levelOf(String(job.title || "")),
    salary: String(job.salary || "").trim(),
    posted: Date.parse(job.updated) || null,
    url: String(job.link || ""),
    apply: String(job.link || ""),
    tags: [],
    text,
  });
}

/* ---------- Ranking ---------- */

const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}+#.]+/gu, " ").trim();

/** 0-100 score: how many of the user's skills and query words show up in the job. */
export function scoreJob(job, skills, query) {
  const title = " " + norm(job.title) + " ";
  const body = " " + norm([job.title, job.tags.join(" "), job.text].join(" ")) + " ";
  const qWords = norm(query).split(" ").filter((w) => w.length > 1);
  const sk = [...new Set(skills.map(norm).filter(Boolean))];
  const hit = (w) => body.includes(" " + w + " ") || (w.length > 4 && body.includes(w));
  const skillHits = sk.filter(hit).length;
  const titleHits = qWords.filter((w) => title.includes(" " + w + " ") || (w.length > 4 && title.includes(w))).length;
  const skillPart = sk.length ? skillHits / Math.min(sk.length, 8) : 0.5;
  const titlePart = qWords.length ? titleHits / qWords.length : 0.5;
  return Math.max(1, Math.min(100, Math.round(100 * (0.55 * Math.min(1, skillPart) + 0.45 * titlePart))));
}

/** Merge, drop duplicates and expired jobs, score and sort by match, then date. */
export function rankJobs(lists, { skills = [], query = "", worldwideOnly = false, now = Date.now() } = {}) {
  const seen = new Set();
  const out = [];
  for (const job of lists.flat()) {
    if (!job.title || !job.url) continue;
    if (job.expires && job.expires < now) continue;
    if (worldwideOnly && !job.worldwide) continue;
    const key = norm(job.title + " " + job.company);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...job, match: scoreJob(job, skills, query) });
  }
  out.sort((a, b) => b.match - a.match || (b.posted || 0) - (a.posted || 0));
  return out;
}

/* ---------- Fetching with a cache ---------- */

/**
 * Runs `load` (which fetches and converts one source's jobs) at most once per `ttl` seconds per key.
 * The converted jobs are cached, so a cache hit costs almost no CPU.
 */
async function cached(cache, key, ttl, load) {
  const req = new Request("https://jobs-cache.internal/" + encodeURIComponent(key));
  if (cache) {
    const hit = await cache.match(req);
    if (hit) return hit.json();
  }
  const jobs = await load();
  if (cache) {
    await cache.put(req, new Response(JSON.stringify(jobs), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` } }));
  }
  return jobs;
}

async function getJson(url, init = {}) {
  const res = await fetch(url, {
    ...init,
    headers: { accept: "application/json", "user-agent": "JobHelper/1.0 (+https://github.com/yaseen369/hiring-tracker)", ...(init.headers || {}) },
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error(`${new URL(url).hostname} answered ${res.status}`);
  return res.json();
}

/** One loader per source. Each returns normalised jobs. */
export const LOADERS = {
  remotive: (q) => getJson(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}&limit=50`).then((d) => (d.jobs || []).map(fromRemotive)),
  himalayas: async (q) => {
    const pages = await Promise.all([1, 2].map((p) => getJson(`https://himalayas.app/jobs/api/search?q=${encodeURIComponent(q)}&sort=relevant&page=${p}`).catch((e) => (p === 1 ? Promise.reject(e) : { jobs: [] }))));
    return pages.flatMap((d) => d.jobs || []).map(fromHimalayas);
  },
  jobicy: (q) => {
    const tag = q.length >= 3 ? `&tag=${encodeURIComponent(q.slice(0, 50))}` : "";
    return getJson(`https://jobicy.com/api/jobs?count=50${tag}`).then((d) => (d.jobs || []).map(fromJobicy));
  },
  jooble: (q, { location, env }) =>
    getJson(`https://${env.JOOBLE_HOST || "jooble.org"}/api/${encodeURIComponent(env.JOOBLE_KEY)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ keywords: q, location: location || "", page: 1, ResultOnPage: 40 }),
    }).then((d) => (d.jobs || []).map(fromJooble)),
};

export function activeSources(env = {}) {
  return Object.keys(SOURCES).filter((id) => !SOURCES[id].needsKey || (id === "jooble" && env.JOOBLE_KEY));
}

/** Searches every active source in parallel. One source failing doesn't stop the others. */
export async function searchJobs(query, { cache = null, env = {}, location = "", only = null } = {}) {
  const ids = (only || activeSources(env)).filter((id) => LOADERS[id]);
  const loc = (id) => (id === "jooble" ? cleanQuery(location).toLowerCase() : "");
  const settled = await Promise.allSettled(
    ids.map((id) => cached(cache, `${id}|${query.toLowerCase()}|${loc(id)}`, SOURCES[id].ttl, () => LOADERS[id](query, { location, env }))),
  );
  const lists = [];
  const failed = [];
  const counts = {};
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") {
      lists.push(r.value);
      counts[ids[i]] = r.value.length;
    } else {
      failed.push({ source: ids[i], error: String(r.reason && r.reason.message ? r.reason.message : r.reason).slice(0, 200) });
    }
  });
  return { lists, failed, counts };
}
