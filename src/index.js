// Cloudflare Worker: serves the API. Static files in ./public are served automatically.
import { MODEL, MODELS, EXTRAS, LIMITS, validateInput, buildMessages, buildExtraMessages, buildProfileMessages, parseProfile, cleanExtra, extractText, parseAnswer } from "./prompt.js";
import { activeSources, cached, cleanQuery, finish, hasKey, matchesQuery, placeFit, placeName, rankJobs, searchJobs, SOURCES } from "./jobs.js";
import { BOARD_TTL, boardDetail, boardSites, COMPANIES, loadBoard, loadPart, parseBoardId } from "./boards.js";
import { checkJobUrl, extractJob, looksBlocked, FETCH_LIMITS } from "./extract.js";

const MAX_BODY_BYTES = 40_000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({ ok: true, model: MODEL, backups: MODELS.slice(1).map((m) => m.id), mock: env.MOCK_AI === "1", ai: Boolean(env.AI) });
    }

    if (url.pathname === "/api/diag") {
      return handleDiag(env);
    }

    if (url.pathname === "/api/fetch-job") {
      if (request.method !== "POST") return json({ error: "Use POST." }, 405);
      return handleFetchJob(request, env);
    }

    if (url.pathname === "/api/jobs") {
      return handleJobs(url, env);
    }

    if (url.pathname === "/api/job-detail") {
      if (env.MOCK_AI === "1") return json({ text: "Python Engineer at Board Co. Build APIs with Python, FastAPI and PostgreSQL. (Full text from mock mode.)", company: "Board Co" });
      return handleJobDetail(url);
    }
    if (url.pathname === "/api/sources") {
      return json({ sources: siteList(env) });
    }

    if (url.pathname === "/api/cv-profile") {
      if (request.method !== "POST") return json({ error: "Use POST." }, 405);
      return handleProfile(request, env);
    }

    if (url.pathname === "/api/extra") {
      if (request.method !== "POST") return json({ error: "Use POST." }, 405);
      return handleExtra(request, env);
    }

    if (url.pathname === "/api/generate") {
      if (request.method !== "POST") return json({ error: "Use POST." }, 405);
      return handleGenerate(request, env);
    }

    // Anything else that isn't a static file.
    return json({ error: "Not found." }, 404);
  },
};

async function handleGenerate(request, env) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ code: "too_large", error: "Request is too large." }, 413);
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ code: "bad_request", error: "Request body must be JSON." }, 400);
  }

  const checked = validateInput(body);
  if (!checked.ok) return json({ code: checked.code, error: checked.error }, 400);
  const input = checked.value;

  // Local testing without a Cloudflare login: `npm run dev:mock`
  if (env.MOCK_AI === "1") {
    return json({ result: mockResult(input.language), model: "mock" });
  }

  if (!env.AI) {
    return json({ code: "no_ai", error: "The AI binding is not configured." }, 500);
  }

  const out = await askAI(env, buildMessages(input), {
    maxTokens: input.language === "en" ? 5000 : 7000,
    temperature: 0.4,
    parse: parseAnswer,
    label: `generate/${input.language}`,
  });
  if (out.ok) return json({ result: out.value, model: out.model, partial: out.partial });
  return aiFailure(out);
}

const QUOTA_RE = /neuron|allocation|3036|daily/i;
const BUSY = { code: "busy", error: "The free daily AI limit was reached or the model is busy. Please try again later." };

/**
 * Runs the prompt on each model in MODELS until one gives a usable answer.
 * Returns { ok: true, value, model, partial } or { ok: false, quota, errors: [{ model, error }] }.
 * Every failure is logged, so `npx wrangler tail` shows the real reason.
 */
async function askAI(env, messages, { maxTokens, temperature, parse, label }) {
  const errors = [];
  for (const m of MODELS) {
    const short = m.id.split("/").pop();
    let res;
    try {
      res = await env.AI.run(m.id, { messages, ...m.params(maxTokens, temperature) });
    } catch (err) {
      const msg = String(err && err.message ? err.message : err).slice(0, 300);
      console.error(`[${label}] ${short} failed: ${msg}`);
      errors.push({ model: short, error: msg });
      if (QUOTA_RE.test(msg)) return { ok: false, quota: true, errors };
      continue;
    }
    const text = extractText(res);
    const value = parse(text);
    const finish = res?.choices?.[0]?.finish_reason;
    if (value) {
      if (errors.length) console.log(`[${label}] answered by backup model ${short}`);
      return { ok: true, value, model: m.id, partial: finish === "length" };
    }
    const why = text ? `unusable answer (finish: ${finish || "?"}, ${text.length} chars)` : `empty answer (finish: ${finish || "?"})`;
    console.error(`[${label}] ${short}: ${why}`, { usage: res?.usage, start: text.slice(0, 200), end: text.slice(-150) });
    errors.push({ model: short, error: why });
  }
  return { ok: false, quota: false, errors };
}

function aiFailure(out) {
  const detail = out.errors.map((e) => `${e.model}: ${e.error}`).join(" | ").slice(0, 600);
  if (out.quota || out.errors.some((e) => /rate|capacity|limit/i.test(e.error))) return json({ ...BUSY, detail }, 503);
  return json({ code: "ai_error", error: "The AI model could not answer. Please try again.", detail }, 502);
}

async function handleExtra(request, env) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ code: "too_large", error: "Request is too large." }, 413);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ code: "bad_request", error: "Request body must be JSON." }, 400);
  }
  const kind = body && body.kind;
  if (!Object.hasOwn(EXTRAS, kind)) return json({ code: "bad_request", error: "Unknown kind." }, 400);
  const checked = validateInput(body);
  if (!checked.ok) return json({ code: checked.code, error: checked.error }, 400);
  const input = checked.value;

  if (env.MOCK_AI === "1") {
    return json({ kind, text: `Sample ${kind} text from mock mode.\n\nSecond paragraph.` });
  }
  if (!env.AI) return json({ code: "no_ai", error: "The AI binding is not configured." }, 500);

  const out = await askAI(env, buildExtraMessages(kind, input), {
    maxTokens: EXTRAS[kind].tokens * (input.language === "en" ? 1 : 2),
    temperature: 0.4,
    parse: (text) => { const t = cleanExtra(text); return t.length >= 20 ? t : null; },
    label: `extra/${kind}/${input.language}`,
  });
  if (out.ok) return json({ kind, text: out.value, model: out.model, partial: out.partial });
  return aiFailure(out);
}

// Quick self-test: asks each model for one word and reports what happened.
// Results are cached for 5 minutes so the page can't be used to burn the free AI quota.
async function handleDiag(env) {
  const cache = globalThis.caches ? caches.default : null;
  const key = new Request("https://diag.internal/v3");
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return new Response(hit.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-cached": "1" } });
  }
  const report = { time: new Date().toISOString(), ai_binding: Boolean(env.AI), models: [] };
  if (env.AI) {
    for (const m of MODELS) {
      const t0 = Date.now();
      try {
        const res = await env.AI.run(m.id, { messages: [{ role: "user", content: "Reply with the single word OK." }], ...m.params(50, 0) });
        const text = extractText(res);
        report.models.push({ model: m.id, ok: Boolean(text.trim()), ms: Date.now() - t0, reply: text.slice(0, 40), finish: res?.choices?.[0]?.finish_reason || null });
      } catch (err) {
        report.models.push({ model: m.id, ok: false, ms: Date.now() - t0, error: String(err && err.message ? err.message : err).slice(0, 300) });
      }
    }
  }
  report.job_sites = [];
  for (const id of Object.keys(SOURCES)) {
    if (SOURCES[id].board) {
      // One company per system, straight from its API (a full part would make too many calls here).
      const entry = COMPANIES[id][0];
      const t0 = Date.now();
      try {
        const jobs = await loadBoard(id, entry);
        report.job_sites.push({ site: `${SOURCES[id].name} (${entry[1]})`, ok: jobs.length > 0, ms: Date.now() - t0, jobs_found: jobs.length, companies_listed: COMPANIES[id].length });
      } catch (err) {
        report.job_sites.push({ site: `${SOURCES[id].name} (${entry[1]})`, ok: false, ms: Date.now() - t0, error: String(err && err.message ? err.message : err).slice(0, 200) });
      }
      continue;
    }
    if (!activeSources(env).includes(id)) {
      report.job_sites.push({ site: SOURCES[id].name, ok: null, note: "Not set up (needs a free key added as a secret)" });
      continue;
    }
    const t0 = Date.now();
    const { lists, failed } = await searchJobs("developer", { env, only: [id], location: "Egypt" });
    report.job_sites.push(failed.length
      ? { site: SOURCES[id].name, ok: false, ms: Date.now() - t0, error: failed[0].error }
      : { site: SOURCES[id].name, ok: lists[0].length > 0, ms: Date.now() - t0, jobs_found: lists[0].length, first: lists[0][0] ? lists[0][0].title : null });
  }
  report.summary = report.models.every((m) => m.ok) && report.job_sites.every((j) => j.ok !== false) ? "Everything works" : "Something failed: see the entries with ok: false";
  const body = JSON.stringify(report, null, 2);
  if (cache) await cache.put(key, new Response(body, { headers: { "content-type": "application/json", "cache-control": "public, max-age=300" } }));
  return new Response(body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}

/** Every "site" the page asks: the search sites, then each part of the company career boards. */
function siteList(env) {
  const main = activeSources(env).map((id) => ({ id, name: SOURCES[id].name, home: SOURCES[id].home }));
  const boards = boardSites().map(({ id, kind }) => ({ id, name: SOURCES[kind].name, home: SOURCES[kind].home, group: "boards" }));
  return [...main, ...boards];
}

/** One part of the company boards: every company's list is cached for 12 hours, then filtered for this search. */
/** Drops jobs that don't suit the place and marks the rest "here" (in the place) or "remote". */
function withPlace(jobs, location) {
  if (!location) return jobs;
  return jobs.map((j) => ({ ...j, place: placeFit(j, location) })).filter((j) => j.place);
}

async function handleBoardPart({ kind, part }, { query, skills, location, sources }) {
  const cache = globalThis.caches ? caches.default : null;
  try {
    const data = await cached(cache, `board|${kind}|${part}|v1`, BOARD_TTL, async () => {
      const { jobs, missing } = await loadPart(kind, part);
      return { jobs: jobs.map((j) => finish({ level: "", salary: "", excerpt: "", ...j, text: j.text || "" })), missing };
    });
    const fit = withPlace(data.jobs.filter((j) => matchesQuery(query, j.title, (j.tags || []).join(" "))), location);
    const jobs = rankJobs([fit], { skills, query }).slice(0, 150);
    return json({ jobs, failed: [], counts: { [`${kind}:${part}`]: jobs.length }, companies_missing: data.missing, sources, place: placeName(location) });
  } catch (err) {
    const msg = String(err && err.message ? err.message : err);
    console.error("Board part failed", kind, part, msg);
    return json({ code: "jobs_failed", error: "The job sites didn't answer. Please try again in a minute.", detail: `${kind}: ${msg}`.slice(0, 300), sources }, 502);
  }
}

/** Full text for a company-board job whose list had only the title. */
async function handleJobDetail(url) {
  const kind = url.searchParams.get("kind") || "";
  const board = url.searchParams.get("board") || "";
  const id = url.searchParams.get("id") || "";
  if (!["greenhouse", "workable"].includes(kind) || !(COMPANIES[kind] || []).some(([b]) => b === board)) return json({ code: "bad_request", error: "Unknown job." }, 400);
  const cache = globalThis.caches ? caches.default : null;
  try {
    const out = await cached(cache, `detail|${kind}|${board}|${id}`, BOARD_TTL, () => boardDetail(kind, board, id));
    return json({ text: String(out.text || "").slice(0, 8000), company: out.company || "" });
  } catch (err) {
    return json({ code: "detail_failed", error: "Couldn't load the full job text. Open the job page instead.", detail: String(err && err.message ? err.message : err).slice(0, 200) }, 502);
  }
}

async function handleJobs(url, env) {
  const query = cleanQuery(url.searchParams.get("q"));
  if (query.length < 2) return json({ code: "bad_request", error: "Type a job title or a few keywords." }, 400);
  const skills = String(url.searchParams.get("skills") || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 15);
  const location = cleanQuery(url.searchParams.get("location"));
  const sources = siteList(env);
  // The page asks each site in its own request, so one slow site never holds up the others.
  const one = url.searchParams.get("source");
  const board = one ? parseBoardId(one) : null;
  if (one && !board && !activeSources(env).includes(one)) return json({ code: "bad_request", error: "Unknown job site." }, 400);
  if (board && env.MOCK_AI !== "1") return handleBoardPart(board, { query, skills, location, sources });

  if (env.MOCK_AI === "1") {
    const now = Date.now();
    const base = { tags: [], expires: null };
    const sample = [
      { ...base, id: "remotive-1", source: "remotive", title: "Junior Python Developer", company: "Example Labs", location: "Worldwide", worldwide: true, workplace: "remote", type: "full-time", level: "entry", salary: "", posted: now - 86400000, url: "https://remotive.com/remote-jobs/software-dev/example-1", apply: "https://remotive.com/remote-jobs/software-dev/example-1", tags: ["python", "fastapi"], excerpt: "Build APIs with Python and FastAPI. (Sample job from mock mode.)", text: "Junior Python Developer at Example Labs. Build APIs with Python, FastAPI and PostgreSQL. (Sample job from mock mode.)" },
      { ...base, id: "himalayas-2", source: "himalayas", title: "Senior Backend Engineer", company: "Sample Co", location: "Europe", worldwide: false, workplace: "remote", type: "full-time", level: "senior", salary: "USD 40,000–55,000 / year", posted: now - 9 * 86400000, url: "https://himalayas.app/jobs", apply: "https://himalayas.app/jobs", excerpt: "Node.js and PostgreSQL backend role. (Sample job from mock mode.)", text: "Senior Backend Engineer at Sample Co. Node.js, PostgreSQL, Docker. (Sample job from mock mode.)" },
      { ...base, id: "jobicy-3", source: "jobicy", title: "Python Developer (Contract)", company: "Gamma", location: "Anywhere", worldwide: true, workplace: "remote", type: "contract", level: "", salary: "", posted: now - 2 * 86400000, url: "https://jobicy.com/jobs/3", apply: "https://jobicy.com/jobs/3", excerpt: "Short contract building Python scripts. (Sample job from mock mode.)", text: "Python Developer contract at Gamma. Python, Flask. (Sample job from mock mode.)" },
    ];
    if (board) sample.push({ ...base, id: `${board.kind}-mock-${board.part}`, source: board.kind, title: "Python Engineer", company: `${board.kind} Co ${board.part}`, location: "Remote (EMEA)", worldwide: false, workplace: "remote", type: "full-time", level: "", salary: "", posted: now - 3 * 86400000, url: "https://boards.greenhouse.io/example/jobs/1", apply: "https://boards.greenhouse.io/example/jobs/1", tags: [], excerpt: "Company board job (mock mode).", text: "", detail: board.kind === "greenhouse" ? { kind: "greenhouse", board: "stripe", id: "1" } : undefined });
    const pick = withPlace(one ? sample.filter((j) => j.source === (board ? board.kind : one)) : sample, location);
    return json({ jobs: rankJobs([pick], { skills, query }), failed: [], counts: { [one || "all"]: pick.length }, sources, place: placeName(location) });
  }

  try {
    const { lists, failed, counts } = await searchJobs(query, { cache: globalThis.caches ? caches.default : null, env, location, only: one ? [one] : null });
    if (failed.length) console.error("Job sources failed", failed);
    if (!lists.length) {
      return json({ code: "jobs_failed", error: "The job sites didn't answer. Please try again in a minute.", detail: failed.map((f) => `${f.source}: ${f.error}`).join(" | "), sources }, 502);
    }
    // Keep only jobs that suit the typed place: jobs there, and remote jobs open to it.
    const jobs = rankJobs([withPlace(lists.flat(), location)], { skills, query }).slice(0, 150);
    return json({ jobs, failed: failed.map((f) => f.source), counts, sources, place: placeName(location) });
  } catch (err) {
    const msg = String(err && err.message ? err.message : err);
    console.error("Job search error", msg);
    return json({ code: "jobs_failed", error: "The job sites didn't answer. Please try again in a minute.", detail: msg.slice(0, 300), sources }, 502);
  }
}

async function handleProfile(request, env) {
  let body;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return json({ code: "bad_request", error: "Request body must be JSON." }, 400);
  }
  const cv = typeof body?.cv === "string" ? body.cv.trim() : "";
  if (cv.length < 40) return json({ code: "cv_too_short", error: "Please add your CV first." }, 400);
  if (cv.length > LIMITS.cv) return json({ code: "cv_too_long", error: "The CV is too long." }, 400);
  if (env.MOCK_AI === "1") return json({ titles: ["Backend Developer", "Python Developer", "Software Engineer"], skills: ["Python", "FastAPI", "PostgreSQL", "Git", "REST APIs"] });
  if (!env.AI) return json({ code: "no_ai", error: "The AI binding is not configured." }, 500);
  const out = await askAI(env, buildProfileMessages(cv), { maxTokens: 1500, temperature: 0.2, parse: parseProfile, label: "cv-profile" });
  if (out.ok) return json(out.value);
  return aiFailure(out);
}

async function handleFetchJob(request, env) {
  let body;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return json({ code: "bad_request", error: "Request body must be JSON." }, 400);
  }
  let url = checkJobUrl(body && body.url);
  if (!url) return json({ code: "bad_url", error: "Please paste a full job link starting with https://" }, 400);

  if (env.MOCK_AI === "1") {
    return json({ title: "Junior Backend Developer", company: "Example Co", text: "Junior Backend Developer · Example Co\n\nWe need Python, FastAPI, PostgreSQL and Docker. (Sample text from mock mode.)", source: "mock" });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_LIMITS.timeoutMs);
  try {
    let res;
    for (let hop = 0; hop < 4; hop++) {
      res = await fetch(url.toString(), {
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; HiringTracker/1.0; +https://github.com/yaseen369/hiring-tracker)",
          accept: "text/html,application/xhtml+xml",
          "accept-language": "en,ar;q=0.8",
        },
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        const next = checkJobUrl(new URL(res.headers.get("location"), url).toString());
        if (!next) return json({ code: "link_failed", error: "This link redirects somewhere we can't open." }, 422);
        url = next;
        continue;
      }
      break;
    }
    if (!res.ok) {
      console.log("Job link fetch failed", { host: url.hostname, status: res.status });
      return json({ code: "link_blocked", error: "This site doesn't let us read the job. Please copy and paste the text instead." }, 422);
    }
    const type = res.headers.get("content-type") || "";
    if (!/text\/html|application\/xhtml/i.test(type)) {
      return json({ code: "link_failed", error: "That link isn't a web page." }, 422);
    }
    const html = await readLimited(res, FETCH_LIMITS.maxBytes);
    const job = extractJob(html);
    if (!job || looksBlocked(job.text)) {
      console.log("Job link had no readable job", { host: url.hostname, found: Boolean(job) });
      return json({ code: "link_blocked", error: "This site doesn't let us read the job. Please copy and paste the text instead." }, 422);
    }
    return json(job);
  } catch (err) {
    console.error("Job link error", { host: url.hostname, error: String(err && err.message ? err.message : err) });
    return json({ code: "link_failed", error: "We couldn't open that link. Please copy and paste the job text instead." }, 422);
  } finally {
    clearTimeout(timer);
  }
}

async function readLimited(res, maxBytes) {
  const reader = res.body.getReader();
  const chunks = [];
  let size = 0;
  while (size < maxBytes) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
  }
  reader.cancel().catch(() => {});
  const all = new Uint8Array(Math.min(size, maxBytes));
  let off = 0;
  for (const c of chunks) {
    const part = c.subarray(0, Math.min(c.byteLength, all.length - off));
    all.set(part, off);
    off += part.byteLength;
    if (off >= all.length) break;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(all);
}



function mockResult(language) {
  if (language === "ar") {
    return {
      job_title: "مطور واجهات خلفية مبتدئ",
      company: "شركة تجريبية",
      match_score: 78,
      summary: "خبرتك في Python و FastAPI و PostgreSQL تناسب الوظيفة، لكن الإعلان يطلب Docker ولم يظهر في سيرتك.",
      matched_skills: ["Python", "FastAPI", "PostgreSQL", "REST APIs"],
      missing_skills: ["Docker", "AWS"],
      keywords: ["Python", "FastAPI", "PostgreSQL", "REST APIs", "Docker", "Git", "اختبارات"],
      cv_bullets: [
        "طوّرت واجهات REST باستخدام FastAPI وقاعدة بيانات PostgreSQL لمشروع التخرج.",
        "دمجت نموذج Whisper لتحويل الكلام إلى نص داخل تطبيق ويب.",
        "كتبت اختبارات آلية رفعت ثقة الفريق في كل إصدار.",
      ],
      cover_letter:
        "السادة فريق التوظيف،\n\nأتقدم لوظيفة مطور واجهات خلفية مبتدئ... (هذا نص تجريبي من وضع المحاكاة).\n\nمع خالص التحية،\nلينا",
      interview_tips: ["راجع أساسيات Docker.", "جهّز مثالاً عن مشروع FastAPI.", "تدرّب على أسئلة SQL."],
      email_subject: "طلب وظيفة: مطور واجهات خلفية مبتدئ",
      email_body: "السلام عليكم،\n\nأرفقت سيرتي الذاتية للتقديم على وظيفة مطور واجهات خلفية مبتدئ. (نص تجريبي).\n\nمع التحية",
    };
  }
  return {
    job_title: "Junior Backend Developer",
    company: "Example Co",
    match_score: 78,
    summary: "Your Python, FastAPI and PostgreSQL work fits the role well, but the post asks for Docker, which your CV does not show.",
    matched_skills: ["Python", "FastAPI", "PostgreSQL", "REST APIs"],
    missing_skills: ["Docker", "AWS"],
    keywords: ["Python", "FastAPI", "PostgreSQL", "REST APIs", "Docker", "Git", "unit tests"],
    cv_bullets: [
      "Built REST APIs with FastAPI and PostgreSQL for a graduation project.",
      "Integrated OpenAI Whisper speech-to-text into a web application.",
      "Wrote automated tests that made every release safer to ship.",
    ],
    cover_letter:
      "Dear Hiring Team,\n\nI am applying for the Junior Backend Developer role... (this is sample text from mock mode).\n\nBest regards,\nLina",
    interview_tips: ["Review Docker basics.", "Prepare a FastAPI project story.", "Practice SQL questions."],
    email_subject: "Application: Junior Backend Developer",
    email_body: "Hello,\n\nPlease find my CV attached for the Junior Backend Developer role. (Sample text from mock mode.)\n\nBest regards",
  };
}
