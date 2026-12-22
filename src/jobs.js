// Job search across free job boards whose terms allow it (checked Dec 2026):
// - Remotive  https://remotive.com/api/remote-jobs   Credit Remotive and link back to each job; at most 2 requests a minute,
//   a few a day advised, so each search is cached for 12 hours. Don't pass jobs on to other job boards.
// - Himalayas https://himalayas.app/jobs/api/search  Call from the backend, use applicationLink unchanged, show Himalayas
//   as the source, remove expired jobs. Cached for 1 hour.
// - Jobicy    https://jobicy.com/api/jobs            Keep Jobicy as the source with the canonical job link, don't poll more
//   than hourly. Cached for 1 hour.
// - Jooble (optional) https://jooble.org/api/{key}  Only when the owner adds a free key as the JOOBLE_KEY secret; 100
//   requests a day per key, so cached for 6 hours. Adds on-site jobs in countries like Egypt and Saudi Arabia.
// - RemoteOK  https://remoteok.com/api              Credit Remote OK and link back to its job page (its feed's legal notice
//   asks for this). The feed has no search, so it is fetched at most once an hour and filtered here.
// - Arbeitnow https://www.arbeitnow.com/api/job-board-api  Free public API (paid deal only for commercial use; this app is
//   free). No search, so the feed is fetched at most once an hour and filtered here. Mostly Europe, many on-site jobs.
// - Hacker News "Who is hiring?" via the public HN Algolia API. Each job links to its HN comment.
// Left out on purpose: We Work Remotely (its API terms forbid job search services and storing its data), LinkedIn and
// Indeed (no open API, scraping not allowed), Careerjet (needs each visitor's IP address sent to it).
// Jobs are only shown in this app, never passed on to other job boards.
import { htmlToText, decodeEntities } from "./extract.js";

export const SOURCES = {
  remotive: { name: "Remotive", home: "https://remotive.com", ttl: 12 * 3600 },
  himalayas: { name: "Himalayas", home: "https://himalayas.app", ttl: 3600 },
  jobicy: { name: "Jobicy", home: "https://jobicy.com", ttl: 3600 },
  remoteok: { name: "Remote OK", home: "https://remoteok.com", ttl: 3600 },
  arbeitnow: { name: "Arbeitnow", home: "https://www.arbeitnow.com", ttl: 3600 },
  hn: { name: "Hacker News", home: "https://news.ycombinator.com", ttl: 3600 },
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

/** A web link we can safely show as a button: absolute http(s) only, nothing else. */
export function safeLink(u) {
  const s = String(u || "").trim();
  if (!/^https?:\/\//i.test(s)) return "";
  try {
    const url = new URL(s);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (url.username || url.password) return "";
    return url.toString();
  } catch {
    return "";
  }
}

/** First outside web link in an HTML post (HN comments put the apply link there). */
export function firstLink(html, skipHost = "") {
  const src = decodeEntities(String(html || ""));
  const hrefs = [...src.matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  const bare = [...src.replace(/<[^>]*>/g, " ").matchAll(/https?:\/\/[^\s<>"')\]]+/gi)].map((m) => m[0].replace(/[.,;:!?]+$/, ""));
  for (const u of [...hrefs, ...bare]) {
    const ok = safeLink(u);
    if (ok && !(skipHost && new URL(ok).hostname.endsWith(skipHost))) return ok;
  }
  return "";
}

/**
 * Every job gets two links: `url` is the job's page on the site we found it on (always
 * there, so we credit the source), and `apply` is where to apply. `apply` is the
 * employer's own link when the site gives one, otherwise the same job page.
 */
function finish(job) {
  const home = SOURCES[job.source]?.home || "";
  job.url = safeLink(job.url) || home;
  job.apply = safeLink(job.apply) || job.url;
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

export function fromRemoteOK(job) {
  const text = htmlToText(job.description || "");
  const loc = String(job.location || "").trim();
  const page = String(job.url || (job.slug ? `https://remoteok.com/remote-jobs/${job.slug}` : SOURCES.remoteok.home));
  const tags = Array.isArray(job.tags) ? job.tags.slice(0, 12).map(String) : [];
  return finish({
    id: `remoteok-${job.id}`,
    source: "remoteok",
    title: htmlToText(String(job.position || job.title || "")),
    company: htmlToText(String(job.company || "")),
    location: loc || "Worldwide",
    worldwide: !loc || /worldwide|anywhere|global/i.test(loc),
    workplace: "remote",
    type: jobTypeOf(tags.join(" "), job.position || ""),
    level: levelOf(String(job.position || ""), tags.join(" ")),
    salary: salaryText(job.salary_min, job.salary_max, job.salary_min || job.salary_max ? "USD" : "", job.salary_min || job.salary_max ? "year" : ""),
    posted: Date.parse(job.date) || (job.epoch ? Number(job.epoch) * 1000 : null),
    url: page,
    apply: page, // Remote OK asks for traffic back to its job page
    tags,
    text,
  });
}

export function fromArbeitnow(job) {
  const text = htmlToText(job.description || "");
  const types = Array.isArray(job.job_types) ? job.job_types.join(" ") : "";
  const remote = Boolean(job.remote);
  return finish({
    id: `arbeitnow-${job.slug}`,
    source: "arbeitnow",
    title: String(job.title || "").trim(),
    company: String(job.company_name || "").trim(),
    location: String(job.location || "").trim() || (remote ? "Remote" : "—"),
    worldwide: false,
    workplace: remote ? "remote" : workplaceOf("jooble", job.title || "", job.location || "", types),
    type: jobTypeOf(types),
    level: levelOf(String(job.title || ""), types),
    salary: "",
    posted: job.created_at ? Number(job.created_at) * 1000 : null,
    url: String(job.url || ""),
    apply: String(job.url || ""),
    tags: Array.isArray(job.tags) ? job.tags.slice(0, 12).map(String) : [],
    text,
  });
}

/** A "Who is hiring?" comment usually starts "Company | Role | Location | Remote | Salary". */
export function fromHN(hit) {
  const text = htmlToText(hit.comment_text || "");
  const first = text.split("\n")[0] || "";
  const parts = first.split(/\s*[|·•]\s*/).map((x) => x.trim()).filter(Boolean);
  const roleIdx = parts.findIndex((x, i) => i > 0 && /engineer|developer|scientist|designer|analyst|manager|intern|lead|architect|devops|sre|programmer|qa|ml|data|frontend|backend|full[\s-]?stack/i.test(x));
  const title = (roleIdx > 0 ? parts[roleIdx] : parts[1] || first).slice(0, 120);
  const locPart = parts.find((x, i) => i > 0 && i !== roleIdx && /remote|onsite|on-site|hybrid|[A-Z][a-z]+,\s?[A-Z]{2}|london|berlin|new york|sf|nyc|europe|usa|us\b|uk\b|canada|anywhere/i.test(x)) || "";
  const remote = /remote/i.test(first);
  return finish({
    id: `hn-${hit.objectID}`,
    source: "hn",
    title: title || "Job post",
    company: (parts[0] || "").slice(0, 80),
    location: locPart || (remote ? "Remote" : "—"),
    worldwide: /remote\s*\(?(worldwide|global|anywhere)/i.test(first),
    workplace: /hybrid/i.test(first) ? "hybrid" : remote ? "remote" : "onsite",
    type: jobTypeOf(first),
    level: levelOf(first),
    salary: (first.match(/[$€£]\s?\d[\d,.]*\s?[kK]?(\s?[-–]\s?[$€£]?\s?\d[\d,.]*\s?[kK]?)?/) || [""])[0],
    posted: hit.created_at_i ? Number(hit.created_at_i) * 1000 : null,
    url: `https://news.ycombinator.com/item?id=${encodeURIComponent(hit.objectID)}`,
    // The poster's own link (careers page or form) when the comment has one.
    apply: firstLink(hit.comment_text, "ycombinator.com") || `https://news.ycombinator.com/item?id=${encodeURIComponent(hit.objectID)}`,
    tags: [],
    text,
  });
}

/** True when every word of the search appears in the job's title, tags or the start of its description. */
export function matchesQuery(q, ...fields) {
  const hay = " " + norm(fields.join(" ")) + " ";
  const words = norm(q).split(" ").filter((w) => w.length > 1);
  return words.length > 0 && words.every((w) => hay.includes(w));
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

/** Caches a whole feed's raw text (for sources without search), so the feed is fetched at most once per ttl. */
async function cachedFeed(cache, key, ttl, url) {
  const req = new Request("https://jobs-cache.internal/feed/" + encodeURIComponent(key));
  if (cache) {
    const hit = await cache.match(req);
    if (hit) return hit.json();
  }
  const data = await getJson(url);
  if (cache) {
    await cache.put(req, new Response(JSON.stringify(data), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` } }));
  }
  return data;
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
  remoteok: async (q, { cache }) => {
    const feed = await cachedFeed(cache, "remoteok", SOURCES.remoteok.ttl, "https://remoteok.com/api");
    return (Array.isArray(feed) ? feed : [])
      .filter((j) => j && j.id && j.position)
      .filter((j) => matchesQuery(q, j.position, j.company, (j.tags || []).join(" "), String(j.description || "").slice(0, 1500)))
      .slice(0, 40)
      .map(fromRemoteOK);
  },
  arbeitnow: async (q, { cache }) => {
    const pages = await Promise.all([1, 2].map((p) => cachedFeed(cache, `arbeitnow-${p}`, SOURCES.arbeitnow.ttl, `https://www.arbeitnow.com/api/job-board-api?page=${p}`).catch((e) => (p === 1 ? Promise.reject(e) : { data: [] }))));
    return pages
      .flatMap((d) => d.data || [])
      .filter((j) => matchesQuery(q, j.title, j.company_name, (j.tags || []).join(" "), String(j.description || "").slice(0, 1500)))
      .slice(0, 40)
      .map(fromArbeitnow);
  },
  hn: async (q, { cache }) => {
    const stories = await cachedFeed(cache, "hn-whoishiring", 6 * 3600, "https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=10");
    const story = (stories.hits || []).find((h) => /who is hiring/i.test(h.title || ""));
    if (!story) return [];
    const res = await getJson(`https://hn.algolia.com/api/v1/search?tags=comment,story_${encodeURIComponent(story.objectID)}&query=${encodeURIComponent(q)}&hitsPerPage=40`);
    // Only top-level comments are job posts; replies are discussion.
    return (res.hits || []).filter((h) => h.comment_text && String(h.parent_id) === String(story.objectID)).map(fromHN);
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
    ids.map((id) => cached(cache, `${id}|${query.toLowerCase()}|${loc(id)}`, SOURCES[id].ttl, () => LOADERS[id](query, { location, env, cache }))),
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
