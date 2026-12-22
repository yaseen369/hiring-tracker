// Cloudflare Worker: serves the API. Static files in ./public are served automatically.
import { MODEL, validateInput, buildMessages, extractText, parseModelOutput } from "./prompt.js";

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

  let aiResponse;
  try {
    aiResponse = await env.AI.run(MODEL, {
      messages: buildMessages(input),
      max_completion_tokens: 3000,
      temperature: 0.4,
    });
  } catch (err) {
    const msg = String(err && err.message ? err.message : err);
    console.error("Workers AI error:", msg);
    if (/neuron|allocation|3036|rate|limit|capacity/i.test(msg)) {
      return json(
        { code: "busy", error: "The free daily AI limit was reached or the model is busy. Please try again later." },
        503,
      );
    }
    return json({ code: "ai_error", error: "The AI model could not answer. Please try again." }, 502);
  }

  const text = extractText(aiResponse);
  const result = parseModelOutput(text);
  if (!result) {
    console.error("Could not parse model output:", text.slice(0, 500));
    return json({ code: "parse_error", error: "The AI gave an unexpected answer. Please try again.", raw: text }, 502);
  }

  return json({ result, model: MODEL });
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
