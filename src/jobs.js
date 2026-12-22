// Job search across free job boards whose terms allow it.
// - Remotive: https://remotive.com/api/remote-jobs (link back to Remotive and credit it; at most 2 requests a minute,
//   a few a day advised, so results are cached for 12 hours per search).
// - Himalayas: https://himalayas.app/jobs/api/search (use applicationLink unchanged, show Himalayas as the source,
//   call from the backend only, remove expired jobs; cached for 1 hour).
// Jobs are only shown in this app, never passed on to other job boards.
import { htmlToText } from "./extract.js";

export const SOURCES = {
  remotive: { name: "Remotive", home: "https://remotive.com", ttl: 12 * 3600 },
  himalayas: { name: "Himalayas", home: "https://himalayas.app", ttl: 3600 },
};


export function cleanQuery(q) {
  return String(q || "")
    .replace(/[^\p{L}\p{N}+#.\- ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

function excerpt(text, n = 280) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n).replace(/\s\S*$/, "") + "…" : t;
}

export function fromRemotive(job) {
  const text = htmlToText(job.description || "").slice(0, 6000);
  const loc = String(job.candidate_required_location || "").trim();
  return {
    id: `remotive-${job.id}`,
    source: "remotive",
    title: String(job.title || "").trim(),
    company: String(job.company_name || "").trim(),
    location: loc || "Worldwide",
    worldwide: !loc || /worldwide|anywhere/i.test(loc),
    type: String(job.job_type || "").replace(/_/g, " "),
    salary: String(job.salary || "").trim(),
    posted: Date.parse(job.publication_date) || null,
    url: String(job.url || ""),
    apply: String(job.url || ""),
    tags: Array.isArray(job.tags) ? job.tags.slice(0, 12).map(String) : [],
    excerpt: excerpt(text),
    text,
  };
}

export function fromHimalayas(job) {
  const text = htmlToText(job.description || job.excerpt || "").slice(0, 6000);
  const places = Array.isArray(job.locationRestrictions) ? job.locationRestrictions.map((p) => (typeof p === "string" ? p : p?.name || "")).filter(Boolean) : [];
  const salary =
    job.minSalary || job.maxSalary
      ? `${job.currency || ""} ${[job.minSalary, job.maxSalary].filter(Boolean).map((n) => Number(n).toLocaleString("en")).join("–")}${job.salaryPeriod ? " / " + job.salaryPeriod : ""}`.trim()
      : "";
  const page = /^https?:\/\//.test(String(job.guid || "")) ? String(job.guid) : SOURCES.himalayas.home + "/jobs";
  return {
    id: `himalayas-${job.guid || job.title + job.companyName}`,
    source: "himalayas",
    title: String(job.title || "").trim(),
    company: String(job.companyName || "").trim(),
    location: places.length ? places.slice(0, 4).join(", ") + (places.length > 4 ? "…" : "") : "Worldwide",
    worldwide: places.length === 0,
    type: String(job.employmentType || ""),
    salary,
    posted: job.pubDate ? Number(job.pubDate) * 1000 : null,
    expires: job.expiryDate ? Number(job.expiryDate) * 1000 : null,
    url: page,
    apply: String(job.applicationLink || page),
    tags: Array.isArray(job.categories) ? job.categories.slice(0, 12).map(String) : [],
    excerpt: excerpt(text || String(job.excerpt || "")),
    text,
  };
}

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

/** Merge, drop duplicates and expired jobs, score and sort. */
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

/** Fetch JSON with an edge cache (Cache API) so repeated searches don't hit the job boards again. */
async function cachedJson(url, ttl, cache) {
  const key = new Request(url);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return hit.json();
  }
  const res = await fetch(url, {
    headers: { accept: "application/json", "user-agent": "JobHelper/1.0 (+https://github.com/yaseen369/hiring-tracker)" },
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error(`${new URL(url).hostname} ${res.status}`);
  const text = await res.text();
  if (cache) {
    await cache.put(key, new Response(text, { headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` } }));
  }
  return JSON.parse(text);
}

export async function searchJobs(query, { cache = null } = {}) {
  const q = encodeURIComponent(query);
  const tasks = [
    cachedJson(`https://remotive.com/api/remote-jobs?search=${q}&limit=40`, SOURCES.remotive.ttl, cache).then((d) => (d.jobs || []).map(fromRemotive)),
    cachedJson(`https://himalayas.app/jobs/api/search?q=${q}&sort=relevant&page=1`, SOURCES.himalayas.ttl, cache).then((d) => (d.jobs || []).map(fromHimalayas)),
  ];
  const settled = await Promise.allSettled(tasks);
  const lists = [];
  const failed = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") lists.push(r.value);
    else failed.push(i === 0 ? "remotive" : "himalayas");
  });
  return { lists, failed };
}
