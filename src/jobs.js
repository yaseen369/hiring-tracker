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
// - Working Nomads https://www.workingnomads.com/api/exposed_jobs/  Public feed of remote jobs; each job links back to
//   its Working Nomads page. No search, so fetched at most once an hour and filtered here.
// - Remote First Jobs https://remotefirstjobs.com/api/search-jobs  Free API: credit Remote First Jobs and link to its job
//   page; don't pass its jobs on to other job boards. Fetched at most once an hour and filtered here.
// - SmartRecruiters public postings API for a few large employers with offices in Egypt and the Gulf (Delivery Hero,
//   whose brands include talabat, and Bosch). Searched by keyword, and by country when a place is typed.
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
  workingnomads: { name: "Working Nomads", home: "https://www.workingnomads.com", ttl: 3600 },
  remotefirst: { name: "Remote First Jobs", home: "https://remotefirstjobs.com", ttl: 3600 },
  smartrecruiters: { name: "SmartRecruiters", home: "https://www.smartrecruiters.com", ttl: 6 * 3600 },
  jooble: { name: "Jooble", home: "https://jooble.org", ttl: 6 * 3600, needsKey: true },
  adzuna: { name: "Adzuna", home: "https://www.adzuna.co.uk", ttl: 6 * 3600, needsKey: true },
  jsearch: { name: "Google for Jobs (JSearch)", home: "https://www.openwebninja.com/api/jsearch", ttl: 24 * 3600, needsKey: true },
  // Company career pages, searched in parts (see boards.js); not in LOADERS.
  greenhouse: { name: "Greenhouse", home: "https://www.greenhouse.com", ttl: 12 * 3600, board: true },
  lever: { name: "Lever", home: "https://www.lever.co", ttl: 12 * 3600, board: true },
  ashby: { name: "Ashby", home: "https://www.ashbyhq.com", ttl: 12 * 3600, board: true },
  workable: { name: "Workable", home: "https://www.workable.com", ttl: 12 * 3600, board: true },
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
  if (["remotive", "himalayas", "jobicy", "remoteok"].includes(source)) return "remote";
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
  // Skip links that are clearly not where you apply (videos, social posts, code hosts).
  const NOT_APPLY = /(^|\.)(youtube\.com|youtu\.be|vimeo\.com|twitter\.com|x\.com|facebook\.com|instagram\.com|tiktok\.com|github\.com|medium\.com|loom\.com)$/i;
  const JOBBY = /career|jobs?\b|apply|hiring|join|greenhouse|lever\.co|ashbyhq|workable|recruitee|teamtailor|bamboohr|wellfound|forms?\b/i;
  const links = [...hrefs, ...bare].map(safeLink).filter((u) => u && !(skipHost && new URL(u).hostname.endsWith(skipHost)) && !NOT_APPLY.test(new URL(u).hostname));
  return links.find((u) => JOBBY.test(u)) || links[0] || "";
}

/**
 * Every job gets two links: `url` is the job's page on the site we found it on (always
 * there, so we credit the source), and `apply` is where to apply. `apply` is the
 * employer's own link when the site gives one, otherwise the same job page.
 */
export function finish(job) {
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
  // Some Arbeitnow posts carry their HTML escaped twice, so tags survive one pass.
  let text = htmlToText(job.description || "");
  if (/<\/?(p|h\d|strong|ul|li|br|div|span)\b/i.test(text)) text = htmlToText(text);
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

export function fromWorkingNomads(job) {
  const loc = String(job.location || "").trim();
  const tags = String(job.tags || "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 12);
  const text = htmlToText(job.description || "");
  return finish({
    id: `workingnomads-${String(job.url || "").replace(/\D+/g, "") || job.title}`,
    source: "workingnomads",
    title: String(job.title || "").trim(),
    company: String(job.company_name || "").trim(),
    location: loc || "Remote",
    worldwide: /anywhere|worldwide|global/i.test(loc) && !/united states|usa|\bus\b/i.test(loc),
    workplace: "remote",
    type: jobTypeOf(job.title || "", tags.join(" "), text.slice(0, 400)),
    level: levelOf(String(job.title || ""), tags.join(" ")),
    salary: "",
    posted: Date.parse(job.pub_date) || null,
    url: String(job.url || ""),
    apply: String(job.url || ""), // the job's Working Nomads page, which leads to the employer
    tags: [job.category_name, ...tags].filter(Boolean).map(String),
    text,
  });
}

export function fromRemoteFirst(job) {
  const locs = Array.isArray(job.locations) ? job.locations.map(String) : [];
  const level = { junior: "entry", entry: "entry", intern: "entry", middle: "mid", senior: "senior", lead: "senior" }[String(job.seniority || "").toLowerCase()] || levelOf(String(job.title || ""));
  const page = String(job.url || "");
  return finish({
    id: `remotefirst-${job.id}`,
    source: "remotefirst",
    title: String(job.title || "").trim(),
    company: String(job.company_name || "").trim(),
    location: locs.length ? locs.join(", ") : "Remote",
    worldwide: locs.some((l) => /worldwide|anywhere/i.test(l)),
    workplace: "remote",
    type: jobTypeOf(job.title || ""),
    level,
    salary: salaryText(job.salary_min || 0, job.salary_max || 0, job.salary_min || job.salary_max ? "USD" : "", job.salary_min || job.salary_max ? "year" : ""),
    posted: Date.parse(job.published_at) || null,
    url: page,
    apply: page, // Remote First Jobs asks for a link to its job page
    tags: [job.category].filter(Boolean).map(String),
    text: htmlToText(job.description || ""),
  });
}

export function fromSmartRecruiters(p) {
  const l = p.location || {};
  const loc = String(l.fullLocation || [l.city, l.region, l.country].filter(Boolean).join(", ")).replace(/,\s*,/g, ",").trim();
  const company = String(p.company?.identifier || "");
  const page = company && p.id ? `https://jobs.smartrecruiters.com/${encodeURIComponent(company)}/${encodeURIComponent(p.id)}` : "";
  const exp = String(p.experienceLevel?.id || "");
  const brand = (p.customField || []).find((f) => /brand/i.test(f.fieldLabel || ""))?.valueLabel;
  const name = String(p.company?.name || company);
  return finish({
    id: `smartrecruiters-${company}-${p.id}`,
    source: "smartrecruiters",
    title: String(p.name || "").trim(),
    company: brand && !/default/i.test(brand) && brand.toLowerCase() !== name.toLowerCase() ? `${brand} (${name})` : name,
    location: loc || "—",
    worldwide: false,
    workplace: l.remote ? "remote" : l.hybrid ? "hybrid" : "onsite",
    type: jobTypeOf(p.typeOfEmployment?.label || "", exp === "internship" ? "intern" : ""),
    level: /entry|internship|associate/.test(exp) ? "entry" : /director|executive/.test(exp) ? "senior" : levelOf(String(p.name || "")),
    salary: "",
    posted: Date.parse(p.releasedDate) || null,
    url: page,
    apply: page,
    tags: [p.function?.label, p.department?.label].filter(Boolean).map(String),
    text: "",
  });
}

// Companies searched through SmartRecruiters, with their SmartRecruiters ids.
export const SMARTRECRUITERS = [["DeliveryHero", "Delivery Hero"], ["BoschGroup", "Bosch"]];
const COUNTRY_CODE = { egypt: "eg", "saudi arabia": "sa", uae: "ae", qatar: "qa", kuwait: "kw", bahrain: "bh", oman: "om", jordan: "jo", turkey: "tr", cyprus: "cy", sudan: "sd", germany: "de", "united kingdom": "gb", "united states": "us", netherlands: "nl", canada: "ca", france: "fr" };

// Adzuna covers these countries (not Egypt or the Gulf).
const ADZUNA = { at: ["austria"], au: ["australia"], be: ["belgium"], br: ["brazil"], ca: ["canada"], ch: ["switzerland"], de: ["germany", "deutschland", "berlin", "munich"], es: ["spain"], fr: ["france", "paris"], gb: ["uk", "united kingdom", "england", "london", "britain"], in: ["india"], it: ["italy"], mx: ["mexico"], nl: ["netherlands", "amsterdam"], nz: ["new zealand"], pl: ["poland"], sg: ["singapore"], us: ["usa", "united states", "america", "new york", "us"], za: ["south africa"] };

/** Which Adzuna countries to search for a location. Places Adzuna doesn't cover get remote jobs from the UK and US. */
export function adzunaPlan(location) {
  const l = " " + norm(location) + " ";
  if (!norm(location)) return { countries: ["gb", "us"], where: "", extra: "" };
  for (const [cc, names] of Object.entries(ADZUNA)) {
    const name = names.find((n) => l.includes(" " + n + " "));
    if (name) return { countries: [cc], where: names.indexOf(name) === 0 || ["uk", "us", "usa"].includes(name) ? "" : location, extra: "" };
  }
  return { countries: ["gb", "us"], where: "", extra: " remote" };
}

export function fromAdzuna(r, cc = "gb") {
  const text = htmlToText(r.description || "");
  const loc = String(r.location?.display_name || "").trim();
  const title = htmlToText(String(r.title || ""));
  return finish({
    id: `adzuna-${r.id}`,
    source: "adzuna",
    title,
    company: String(r.company?.display_name || "").trim(),
    location: loc || cc.toUpperCase(),
    worldwide: false,
    workplace: workplaceOf("adzuna", title, loc, text),
    type: jobTypeOf(r.contract_time || "", r.contract_type || "", title),
    level: levelOf(title),
    salary: salaryText(Math.round(r.salary_min || 0) || "", Math.round(r.salary_max || 0) || "", { gb: "GBP", us: "USD", de: "EUR", fr: "EUR", nl: "EUR", es: "EUR", it: "EUR", at: "EUR", be: "EUR", in: "INR", ca: "CAD", au: "AUD" }[cc] || "", "year"),
    posted: Date.parse(r.created) || null,
    url: String(r.redirect_url || ""),
    apply: String(r.redirect_url || ""),
    tags: r.category?.label ? [String(r.category.label)] : [],
    text,
  });
}

export function fromJSearch(j) {
  const text = String(j.job_description || "");
  const loc = [j.job_city, j.job_state, j.job_country].filter(Boolean).join(", ");
  const title = String(j.job_title || "").trim();
  return finish({
    id: `jsearch-${j.job_id}`,
    source: "jsearch",
    publisher: String(j.job_publisher || "").slice(0, 40),
    title,
    company: String(j.employer_name || "").trim(),
    location: loc || (j.job_is_remote ? "Remote" : "—"),
    worldwide: false,
    workplace: j.job_is_remote ? "remote" : workplaceOf("jsearch", title, loc),
    type: jobTypeOf(j.job_employment_type || "", title),
    level: levelOf(title),
    salary: salaryText(j.job_min_salary, j.job_max_salary, j.job_salary_currency, String(j.job_salary_period || "").toLowerCase()),
    posted: j.job_posted_at_timestamp ? Number(j.job_posted_at_timestamp) * 1000 : null,
    url: String(j.job_apply_link || j.job_google_link || ""),
    apply: String(j.job_apply_link || ""),
    tags: [],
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
/* ---------- Matching a search to a job, with related words ---------- */

// Words that describe the kind of role rather than the field. They count for ranking but a
// job doesn't need them: a search for "python developer" also finds "Backend Engineer (Python)".
const GENERIC = new Set(["developer", "engineer", "programmer", "dev", "swe", "software", "specialist", "junior", "jr", "senior", "sr", "mid", "lead", "remote", "job", "jobs", "role", "staff", "associate", "entry", "level", "i", "ii", "iii", "graduate", "trainee", "position", "work", "from", "home", "the", "and", "or", "of", "for", "in", "a"]);
// Each group: words or phrases that mean the same thing in a job title.
const RELATED = [
  ["developer", "engineer", "programmer", "dev", "swe", "development", "engineering"],
  ["frontend", "front end", "front-end", "ui engineer", "react", "angular", "vue"],
  ["backend", "back end", "back-end", "server side", "api"],
  ["fullstack", "full stack", "full-stack"],
  ["javascript", "js", "node", "nodejs", "node.js", "typescript"],
  ["typescript", "ts"],
  ["react", "reactjs", "react.js"],
  ["node", "nodejs", "node.js"],
  ["golang", "go"],
  ["ml", "machine learning", "ai", "deep learning"],
  ["ai", "artificial intelligence", "llm", "machine learning", "ml", "genai"],
  ["devops", "sre", "site reliability", "platform", "infrastructure", "cloud"],
  ["qa", "quality assurance", "test", "tester", "testing", "sdet", "automation"],
  ["data scientist", "data science"],
  ["data analyst", "data analytics", "business intelligence", "bi analyst", "analytics"],
  ["mobile", "android", "ios", "flutter", "react native"],
  ["android", "kotlin"],
  ["ios", "swift"],
  ["designer", "design", "ui", "ux", "product designer"],
  ["ux", "user experience", "ui ux"],
  ["support", "customer support", "customer success", "customer service", "help desk", "helpdesk"],
  ["sales", "account executive", "business development", "sdr", "bdr"],
  ["marketing", "growth", "seo", "content", "social media"],
  ["accountant", "accounting", "finance", "bookkeeper"],
  ["hr", "human resources", "recruiter", "talent", "people"],
  ["security", "cyber", "cybersecurity", "infosec", "penetration", "soc"],
  ["cybersecurity", "security", "cyber", "infosec"],
  ["network", "networking", "network engineer", "noc"],
  ["intern", "internship", "graduate", "trainee"],
  ["manager", "management", "lead", "head"],
  ["writer", "copywriter", "content writer", "technical writer"],
  ["translator", "translation", "localization", "interpreter"],
  ["arabic", "arabic speaker"],
];

function groupOf(word) {
  const groups = RELATED.filter((g) => g.includes(word));
  return groups.length ? [...new Set(groups.flat())] : [word];
}

/** The search split into concepts: { core: [[alternatives]...], generic: [[alternatives]...] }. */
export function concepts(q) {
  let text = " " + norm(q) + " ";
  const core = [];
  const generic = [];
  // Two-word phrases first (e.g. "data scientist", "front end").
  for (const g of RELATED) for (const w of g) if (w.includes(" ") && text.includes(" " + w + " ")) { core.push(groupOf(w)); text = text.replace(" " + w + " ", " "); }
  for (const w of text.split(" ").filter((x) => x.length > 0)) {
    if (w.length < 2 && !/[+#]/.test(w)) continue;
    (GENERIC.has(w) ? generic : core).push(groupOf(w));
  }
  return { core, generic };
}

const has = (hay, alt) => hay.includes(" " + alt + " ") || (alt.length > 5 && hay.includes(alt));

/** True when a job fits the search: every field word (or a related one) shows up. */
export function matchesQuery(q, ...fields) {
  const hay = " " + norm(fields.join(" ")) + " ";
  const { core, generic } = concepts(q);
  if (core.length) return core.every((alts) => alts.some((a) => has(hay, a)));
  return generic.length > 0 && generic.some((alts) => alts.some((a) => has(hay, a)));
}

/** The search without the role words, e.g. "python developer" -> "python"; "" when nothing would change. */
export function coreQuery(q) {
  const words = norm(q).split(" ").filter((w) => w && !GENERIC.has(w));
  const out = words.join(" ");
  return out && out !== norm(q) ? out : "";
}

/* ---------- Ranking ---------- */

const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}+#.]+/gu, " ").trim();

/** 0-100 score: how many of the user's skills and query words show up in the job. */
export function scoreJob(job, skills, query) {
  const title = " " + norm(job.title) + " ";
  const body = " " + norm([job.title, job.tags.join(" "), job.text].join(" ")) + " ";
  const { core, generic } = concepts(query);
  const all = [...core, ...generic.filter((g) => !g.every((w) => ["the", "and", "or", "of", "for", "in", "a", "remote", "job", "jobs"].includes(w)))];
  const sk = [...new Set(skills.map(norm).filter(Boolean))];
  const hit = (w) => body.includes(" " + w + " ") || (w.length > 4 && body.includes(w));
  const skillHits = sk.filter(hit).length;
  // A field word in the title counts fully, in the text half.
  const titleHits = all.reduce((n, alts) => n + (alts.some((a) => has(title, a)) ? 1 : alts.some((a) => has(body, a)) ? 0.5 : 0), 0);
  const skillPart = sk.length ? skillHits / Math.min(sk.length, 8) : 0.5;
  const titlePart = all.length ? titleHits / all.length : 0.5;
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
export async function cached(cache, key, ttl, load) {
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
    headers: { accept: "application/json", "user-agent": "HiringTracker/1.0 (+https://github.com/yaseen369/hiring-tracker)", ...(init.headers || {}) },
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error(`${new URL(url).hostname} answered ${res.status}`);
  return res.json();
}

/** One loader per source. Each returns normalised jobs. */
export const LOADERS = {
  // The search as typed, plus the same search without role words ("python developer" -> "python") for more results.
  remotive: async (q) => {
    const qs = [q, coreQuery(q)].filter(Boolean);
    const lists = await Promise.all(qs.map((x, i) => getJson(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(x)}&limit=100`).catch((e) => (i === 0 ? Promise.reject(e) : { jobs: [] }))));
    return lists.flatMap((d) => d.jobs || []).map(fromRemotive);
  },
  // Himalayas answers 429 to several calls at once, so ask one page at a time and stop at the first refusal.
  himalayas: async (q) => {
    const calls = [[q, 1], [q, 2]];
    if (coreQuery(q)) calls.push([coreQuery(q), 1]);
    const jobs = [];
    for (const [i, [x, p]] of calls.entries()) {
      try {
        const d = await getJson(`https://himalayas.app/jobs/api/search?q=${encodeURIComponent(x)}&sort=relevant&page=${p}`);
        jobs.push(...(d.jobs || []));
      } catch (e) {
        if (i === 0) throw e;
        break;
      }
    }
    return jobs.map(fromHimalayas);
  },
  jobicy: async (q) => {
    const qs = [q, coreQuery(q)].filter((x) => x && x.length >= 2);
    const lists = await Promise.all(qs.map((x, i) => getJson(`https://jobicy.com/api/jobs?count=100&tag=${encodeURIComponent(x.slice(0, 50))}`).catch((e) => (i === 0 ? Promise.reject(e) : { jobs: [] }))));
    return lists.flatMap((d) => d.jobs || []).map(fromJobicy);
  },
  remoteok: async (q, { cache }) => {
    const feed = await cachedFeed(cache, "remoteok", SOURCES.remoteok.ttl, "https://remoteok.com/api");
    return (Array.isArray(feed) ? feed : [])
      .filter((j) => j && j.id && j.position)
      .filter((j) => matchesQuery(q, j.position, j.company, (j.tags || []).join(" "), String(j.description || "").slice(0, 1500)))
      .slice(0, 100)
      .map(fromRemoteOK);
  },
  arbeitnow: async (q, { cache }) => {
    const pages = await Promise.all([1, 2, 3].map((p) => cachedFeed(cache, `arbeitnow-${p}`, SOURCES.arbeitnow.ttl, `https://www.arbeitnow.com/api/job-board-api?page=${p}`).catch((e) => (p === 1 ? Promise.reject(e) : { data: [] }))));
    return pages
      .flatMap((d) => d.data || [])
      .filter((j) => matchesQuery(q, j.title, j.company_name, (j.tags || []).join(" "), String(j.description || "").slice(0, 1500)))
      .slice(0, 100)
      .map(fromArbeitnow);
  },
  hn: async (q, { cache }) => {
    const stories = await cachedFeed(cache, "hn-whoishiring", 6 * 3600, "https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=10");
    // This month's and last month's threads.
    const threads = (stories.hits || []).filter((h) => /who is hiring/i.test(h.title || "")).slice(0, 2);
    if (!threads.length) return [];
    const words = coreQuery(q) || q;
    const results = await Promise.all(threads.map((story, i) =>
      getJson(`https://hn.algolia.com/api/v1/search?tags=comment,story_${encodeURIComponent(story.objectID)}&query=${encodeURIComponent(words)}&hitsPerPage=100`)
        .then((res) => (res.hits || []).filter((h) => h.comment_text && String(h.parent_id) === String(story.objectID)))
        .catch((e) => (i === 0 ? Promise.reject(e) : []))));
    // Only top-level comments are job posts; replies are discussion.
    return results.flat().map(fromHN);
  },
  workingnomads: async (q, { cache }) => {
    const feed = await cachedFeed(cache, "workingnomads", SOURCES.workingnomads.ttl, "https://www.workingnomads.com/api/exposed_jobs/");
    return (Array.isArray(feed) ? feed : [])
      .filter((j) => j && j.title && j.url)
      .filter((j) => matchesQuery(q, j.title, j.company_name, j.tags || "", j.category_name || ""))
      .slice(0, 100)
      .map(fromWorkingNomads);
  },
  remotefirst: async (q, { cache }) => {
    const pages = await Promise.all([0, 1, 2].map((p) => cachedFeed(cache, `remotefirst-${p}`, SOURCES.remotefirst.ttl, `https://remotefirstjobs.com/api/search-jobs?page=${p}`).catch((e) => (p === 0 ? Promise.reject(e) : { jobs: [] }))));
    return pages
      .flatMap((d) => d.jobs || [])
      .filter((j) => j && j.title && j.url)
      .filter((j) => matchesQuery(q, j.title, j.company_name, j.category || ""))
      .slice(0, 100)
      .map(fromRemoteFirst);
  },
  // Searched with the typed words; with a known country, only that country's jobs, so the 100 results are the ones that fit.
  smartrecruiters: async (q, { location }) => {
    const place = placeName(location);
    const cc = place ? COUNTRY_CODE[place.key] : "";
    const lists = await Promise.all(SMARTRECRUITERS.map(([id], i) => {
      const params = new URLSearchParams({ q, limit: "100" });
      if (cc) params.set("country", cc);
      return getJson(`https://api.smartrecruiters.com/v1/companies/${id}/postings?${params}`)
        .then((d) => (d.content || []).map(fromSmartRecruiters))
        .catch((e) => (i === 0 ? Promise.reject(e) : []));
    }));
    return lists.flat().filter((j) => j.title && j.url);
  },
  jooble: (q, { location, env }) =>
    getJson(`https://${env.JOOBLE_HOST || "jooble.org"}/api/${encodeURIComponent(env.JOOBLE_KEY)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ keywords: q, location: location || "", page: 1, ResultOnPage: 100 }),
    }).then((d) => (d.jobs || []).map(fromJooble)),
  adzuna: async (q, { location, env }) => {
    const { countries, where, extra } = adzunaPlan(location);
    const lists = await Promise.all(countries.map((cc, i) => {
      const params = new URLSearchParams({ app_id: env.ADZUNA_APP_ID, app_key: env.ADZUNA_APP_KEY, what: (q + extra).trim(), results_per_page: "50", "content-type": "application/json" });
      if (where) params.set("where", where);
      return getJson(`https://api.adzuna.com/v1/api/jobs/${cc}/search/1?${params}`).then((d) => (d.results || []).map((r) => fromAdzuna(r, cc))).catch((e) => (i === 0 ? Promise.reject(e) : []));
    }));
    return lists.flat();
  },
  jsearch: (q, { location, env }) => {
    const params = new URLSearchParams({ query: location ? `${q} in ${location}` : q, page: "1", num_pages: "1", date_posted: "month" });
    return getJson(`https://jsearch.p.rapidapi.com/search?${params}`, {
      headers: { "x-rapidapi-key": env.JSEARCH_KEY, "x-rapidapi-host": "jsearch.p.rapidapi.com" },
    }).then((d) => (d.data || []).map(fromJSearch));
  },
};

export function hasKey(id, env = {}) {
  if (id === "jooble") return Boolean(env.JOOBLE_KEY);
  if (id === "adzuna") return Boolean(env.ADZUNA_APP_ID && env.ADZUNA_APP_KEY);
  if (id === "jsearch") return Boolean(env.JSEARCH_KEY);
  return true;
}
/** Search sites in use (company boards are listed separately, in parts). */
export function activeSources(env = {}) {
  return Object.keys(SOURCES).filter((id) => !SOURCES[id].board && (!SOURCES[id].needsKey || hasKey(id, env)));
}

/** Searches every active source in parallel. One source failing doesn't stop the others. */
export async function searchJobs(query, { cache = null, env = {}, location = "", only = null } = {}) {
  const ids = (only || activeSources(env)).filter((id) => LOADERS[id]);
  const loc = (id) => (["jooble", "adzuna", "jsearch", "smartrecruiters"].includes(id) ? cleanQuery(location).toLowerCase() : "");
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


/* ---------- Location ---------- */

// Place names a job's location may use, in English and Arabic. Arabic is written here
// already normalised (see placeNorm): no hamza on alef, ه for ة, ي for ى.
// Each country has its own names, then its cities, each city with its other spellings.
const PLACES = {
  egypt: { names: ["egypt", "eg", "مصر"], cities: [["cairo", "new cairo", "القاهره"], ["giza", "6th of october", "الجيزه"], ["alexandria", "الاسكندريه"], ["mansoura", "المنصوره"]] },
  "saudi arabia": { names: ["saudi", "saudi arabia", "ksa", "السعوديه"], cities: [["riyadh", "الرياض"], ["jeddah", "جده"], ["dammam", "الدمام"], ["khobar", "al khobar", "الخبر"]] },
  uae: { names: ["uae", "united arab emirates", "emirates", "الامارات"], cities: [["dubai", "دبي"], ["abu dhabi", "ابوظبي", "ابو ظبي"], ["sharjah", "الشارقه"]] },
  qatar: { names: ["qatar", "قطر"], cities: [["doha", "الدوحه"]] },
  kuwait: { names: ["kuwait", "الكويت"], cities: [] },
  bahrain: { names: ["bahrain", "البحرين"], cities: [["manama", "المنامه"]] },
  oman: { names: ["oman", "سلطنه عمان"], cities: [["muscat", "مسقط"]] },
  jordan: { names: ["jordan", "الاردن"], cities: [["amman"]] },
  turkey: { names: ["turkey", "turkiye", "türkiye", "تركيا"], cities: [["istanbul", "اسطنبول"], ["ankara", "انقره"], ["izmir", "ازمير"]] },
  cyprus: { names: ["cyprus", "قبرص"], cities: [["nicosia", "lefkosa", "نيقوسيا"], ["limassol"]] },
  sudan: { names: ["sudan", "السودان"], cities: [["khartoum", "الخرطوم"]] },
  germany: { names: ["germany", "deutschland", "المانيا"], cities: [["berlin", "برلين"], ["munich", "münchen", "ميونخ"], ["hamburg"], ["frankfurt"], ["cologne", "köln"], ["stuttgart"]] },
  "united kingdom": { names: ["united kingdom", "uk", "england", "britain", "بريطانيا"], cities: [["london", "لندن"], ["manchester"], ["edinburgh"]] },
  "united states": { names: ["united states", "usa", "us", "امريكا", "الولايات المتحده"], cities: [["new york", "nyc", "نيويورك"], ["san francisco", "sf"], ["seattle"], ["austin"], ["boston"], ["chicago"]] },
  netherlands: { names: ["netherlands", "holland", "هولندا"], cities: [["amsterdam", "امستردام"], ["rotterdam"], ["utrecht"], ["the hague"]] },
  canada: { names: ["canada", "كندا"], cities: [["toronto", "تورنتو"], ["vancouver"], ["montreal"], ["ottawa"]] },
  france: { names: ["france", "فرنسا"], cities: [["paris", "باريس"], ["lyon"]] },
};
const MENA = ["mena", "middle east", "emea"];
const GULF = [...MENA, "gcc", "gulf"];
const EUROPE = ["europe", "eu", "emea", "european union"];
const REGIONS = {
  egypt: [...MENA, "africa"], "saudi arabia": GULF, uae: GULF, qatar: GULF, kuwait: GULF, bahrain: GULF, oman: GULF,
  jordan: MENA, turkey: ["emea", "europe"], cyprus: EUROPE, sudan: [...MENA, "africa"],
  germany: EUROPE, "united kingdom": ["europe", "emea"], netherlands: EUROPE, france: EUROPE,
  "united states": ["americas", "north america"], canada: ["americas", "north america"],
};
const hasAny = (padded, names) => names.some((n) => padded.includes(" " + n + " "));
/** Lower case, no punctuation, and Arabic letters written one way, so "القاهرة" and "القاهره" match. */
export const placeNorm = (s) => String(s || "").toLowerCase()
  .replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
  .replace(/[^\p{L}\p{N}+#.]+/gu, " ").trim();
const REMOTE_WORDS = ["remote", "عن بعد", "من المنزل", "anywhere", "worldwide"];

// Remote jobs that say they are only for one country or region, read from the title and location.
const ONLY_FOR = [
  [["united states"], /\b(us|usa|u\.s\.?|united states|america)n?( based)?[ -]only\b|\bonly (in )?(the )?(us|usa|united states)\b|\bus work authori[sz]ation\b|\bus citizens?\b/],
  [["canada"], /\bcanada( based)?[ -]only\b|\bonly (in )?canada\b/],
  [["united kingdom"], /\b(uk|united kingdom)( based)?[ -]only\b|\bonly (in )?(the )?uk\b|\bright to work in the uk\b/],
  [["germany", "netherlands", "france", "cyprus", "united kingdom"], /\b(eu|europe)( based)?[ -]only\b|\bonly (in )?(the )?(eu|europe)\b/],
];
const titleCase = (s) => s.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
const LABEL = { uae: "United Arab Emirates", "united states": "United States", "united kingdom": "United Kingdom" };

/** The typed place in English, when it is on the list: { country, city } for links to other job sites. */
export function placeName(location) {
  const typed = " " + placeNorm(location) + " ";
  for (const [k, p] of Object.entries(PLACES)) {
    const c = p.cities.find((names) => hasAny(typed, names));
    if (c) return { key: k, country: LABEL[k] || titleCase(k), city: titleCase(c[0]) };
  }
  for (const [k, p] of Object.entries(PLACES)) if (hasAny(typed, p.names)) return { key: k, country: LABEL[k] || titleCase(k), city: "" };
  return null;
}

/**
 * How a job fits someone in this place: "here" when the job is in that place, "remote" when it's a
 * remote job they can do from there (open worldwide or to their region), "" when it doesn't fit.
 * With no place given every job is "here". Typing "remote" asks for remote jobs only.
 */
export function placeFit(job, location) {
  const want = placeNorm(location);
  if (!want) return "here";
  // Go by the job's own workplace label when it has one, so an "On-site" job never counts as remote.
  const isRemote = job.workplace ? job.workplace === "remote" : /remote/i.test(job.location || "");
  if (REMOTE_WORDS.some((w) => want === w)) return isRemote ? "remote" : "";
  const typed = " " + want + " ";
  const loc = " " + placeNorm(job.location || "") + " ";
  // Which country, and which city of it, was typed?
  let key = null, city = null;
  for (const [k, p] of Object.entries(PLACES)) {
    const c = p.cities.find((names) => hasAny(typed, names));
    if (c) { key = k; city = c; break; }
    if (!key && hasAny(typed, p.names)) key = k;
  }
  if (city) {
    // A city: jobs in that city. Elsewhere in the country only when the job is remote.
    if (hasAny(loc, city)) return "here";
    if (!isRemote) return "";
    if (hasAny(loc, PLACES[key].names)) return "remote";
  } else if (key) {
    // A country: jobs anywhere in it.
    if (hasAny(loc, PLACES[key].names) || PLACES[key].cities.some((c) => hasAny(loc, c))) return "here";
    if (!isRemote) return "";
  } else {
    // A place not on the list: match its words.
    if (hasAny(loc, want.split(" ").filter((w) => w.length > 2))) return "here";
    if (!isRemote) return "";
  }
  // A remote job only for another country, like "US only", doesn't suit someone here.
  const said = (job.title || "").toLowerCase() + " " + (job.location || "").toLowerCase();
  if (key && ONLY_FOR.some(([keys, re]) => re.test(said) && !keys.includes(key))) return "";
  if (job.worldwide || /anywhere|worldwide|global|international/.test(loc)) return "remote";
  if (key && REGIONS[key].some((r) => loc.includes(" " + r + " "))) return "remote";
  // "Remote" with no place named.
  return loc.replace(/\b(remote|first|only|fully|100|—|-)\b/g, " ").trim() === "" ? "remote" : "";
}
/** Does a job suit someone in this place? See placeFit. */
export function fitsLocation(job, location) {
  return placeFit(job, location) !== "";
}
