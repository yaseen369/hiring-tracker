// Cloudflare Worker: serves the API. Static files in ./public are served automatically.
import { MODEL, EXTRAS, LIMITS, validateInput, buildMessages, buildExtraMessages, buildProfileMessages, parseProfile, cleanExtra, extractText, parseAnswer } from "./prompt.js";
import { cleanQuery, rankJobs, searchJobs, SOURCES } from "./jobs.js";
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
      return json({ ok: true, model: MODEL, mock: env.MOCK_AI === "1" });
    }

    if (url.pathname === "/api/fetch-job") {
      if (request.method !== "POST") return json({ error: "Use POST." }, 405);
      return handleFetchJob(request, env);
    }

    if (url.pathname === "/api/jobs") {
      return handleJobs(url, env);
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

  // Up to two tries: answers can come back cut off or in an unexpected shape.
  const messages = buildMessages(input);
  let lastError = null;
  let lastText = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    let aiResponse;
    try {
      aiResponse = await env.AI.run(MODEL, {
        messages,
        max_completion_tokens: input.language === "ar" ? 7000 : 5000,
        temperature: attempt === 1 ? 0.4 : 0.2,
      });
    } catch (err) {
      lastError = String(err && err.message ? err.message : err);
      console.error(`Workers AI error (try ${attempt}):`, lastError);
      if (/neuron|allocation|3036|daily/i.test(lastError)) break; // out of free quota: don't retry
      continue;
    }
    const text = extractText(aiResponse);
    const result = parseAnswer(text);
    const finish = aiResponse?.choices?.[0]?.finish_reason;
    if (result) {
      if (attempt > 1) console.log("Succeeded on retry", { language: input.language });
      return json({ result, model: MODEL, partial: finish === "length" });
    }
    lastText = text;
    console.error(`Unusable answer (try ${attempt})`, {
      language: input.language,
      finish,
      usage: aiResponse?.usage,
      length: text.length,
      start: text.slice(0, 300),
      end: text.slice(-200),
    });
  }

  if (lastError && /neuron|allocation|3036|rate|limit|capacity|daily/i.test(lastError)) {
    return json({ code: "busy", error: "The free daily AI limit was reached or the model is busy. Please try again later." }, 503);
  }
  if (lastError && !lastText) {
    return json({ code: "ai_error", error: "The AI model could not answer. Please try again." }, 502);
  }
  return json({ code: "parse_error", error: "The AI gave an unexpected answer. Please try again." }, 502);
}

const QUOTA_RE = /neuron|allocation|3036|daily/i;
const BUSY = { code: "busy", error: "The free daily AI limit was reached or the model is busy. Please try again later." };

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

  const messages = buildExtraMessages(kind, input);
  let lastError = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await env.AI.run(MODEL, {
        messages,
        max_completion_tokens: EXTRAS[kind].tokens * (input.language === "en" ? 1 : 2),
        temperature: 0.4,
      });
      const text = cleanExtra(extractText(res));
      if (text.length >= 20) return json({ kind, text, partial: res?.choices?.[0]?.finish_reason === "length" });
      console.error(`Empty extra answer (try ${attempt})`, { kind, language: input.language, finish: res?.choices?.[0]?.finish_reason });
    } catch (err) {
      lastError = String(err && err.message ? err.message : err);
      console.error(`Workers AI error on extra (try ${attempt}):`, lastError);
      if (QUOTA_RE.test(lastError)) break;
    }
  }
  if (lastError && /neuron|allocation|3036|rate|limit|capacity|daily/i.test(lastError)) return json(BUSY, 503);
  return json({ code: "ai_error", error: "The AI model could not answer. Please try again." }, 502);
}

async function handleJobs(url, env) {
  const query = cleanQuery(url.searchParams.get("q"));
  if (query.length < 2) return json({ code: "bad_request", error: "Type a job title or a few keywords." }, 400);
  const skills = String(url.searchParams.get("skills") || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 15);
  const worldwideOnly = url.searchParams.get("worldwide") === "1";
  const sources = Object.entries(SOURCES).map(([id, s]) => ({ id, name: s.name, home: s.home }));

  if (env.MOCK_AI === "1") {
    const now = Date.now();
    const sample = [
      { id: "remotive-1", source: "remotive", title: "Junior Python Developer", company: "Example Labs", location: "Worldwide", worldwide: true, type: "full time", salary: "", posted: now - 86400000, url: "https://remotive.com/remote-jobs/software-dev/example-1", apply: "https://remotive.com/remote-jobs/software-dev/example-1", tags: ["python", "fastapi"], excerpt: "Build APIs with Python and FastAPI. (Sample job from mock mode.)", text: "Junior Python Developer at Example Labs. Build APIs with Python, FastAPI and PostgreSQL. (Sample job from mock mode.)" },
      { id: "himalayas-2", source: "himalayas", title: "Backend Engineer", company: "Sample Co", location: "Europe", worldwide: false, type: "Full Time", salary: "USD 40,000–55,000 / year", posted: now - 3 * 86400000, url: "https://himalayas.app/jobs", apply: "https://himalayas.app/jobs", tags: ["Backend"], excerpt: "Node.js and PostgreSQL backend role. (Sample job from mock mode.)", text: "Backend Engineer at Sample Co. Node.js, PostgreSQL, Docker. (Sample job from mock mode.)" },
    ];
    return json({ jobs: rankJobs([sample], { skills, query, worldwideOnly }), failed: [], sources });
  }

  try {
    const { lists, failed } = await searchJobs(query, { cache: globalThis.caches ? caches.default : null });
    if (!lists.length) {
      console.error("All job sources failed", { failed });
      return json({ code: "jobs_failed", error: "The job sites didn't answer. Please try again in a minute.", sources }, 502);
    }
    const jobs = rankJobs(lists, { skills, query, worldwideOnly }).slice(0, 40);
    return json({ jobs, failed, sources });
  } catch (err) {
    console.error("Job search error", String(err && err.message ? err.message : err));
    return json({ code: "jobs_failed", error: "The job sites didn't answer. Please try again in a minute.", sources }, 502);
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
  let lastError = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await env.AI.run(MODEL, { messages: buildProfileMessages(cv), max_completion_tokens: 1200, temperature: 0.2 });
      const profile = parseProfile(extractText(res));
      if (profile) return json(profile);
      console.error(`Unusable profile answer (try ${attempt})`);
    } catch (err) {
      lastError = String(err && err.message ? err.message : err);
      console.error("Workers AI error on profile:", lastError);
      if (QUOTA_RE.test(lastError)) return json(BUSY, 503);
    }
  }
  return json({ code: "ai_error", error: "The AI model could not answer. Please try again." }, 502);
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
          "user-agent": "Mozilla/5.0 (compatible; JobHelper/1.0; +https://github.com/yaseen369/hiring-tracker)",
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
