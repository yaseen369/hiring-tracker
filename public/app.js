// Front end for Job Helper. No framework, no build step.

const PDFJS_VERSION = "6.5.438";
const PDFJS_URL = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.min.mjs`;
const PDFJS_WORKER_URL = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`;

const I18N = {
  en: {
    appName: "Job Helper",
    heroTitle: "Apply smarter, in English or Arabic",
    heroText: "Paste a job post and your CV. Get a matching cover letter, stronger CV points and a skills check in seconds.",
    jobLabel: "Job post",
    jobPlaceholder: "Paste the full job description here…",
    cvLabel: "Your CV",
    cvPlaceholder: "Paste your CV text, or upload a PDF…",
    uploadBtn: "Upload PDF",
    nameLabel: "Your name (optional)",
    outLangLabel: "Write it in",
    toneLabel: "Tone",
    toneProfessional: "Professional",
    toneFriendly: "Friendly",
    toneConfident: "Confident",
    rememberCv: "Remember my CV on this device",
    generate: "Generate",
    generating: "Writing…",
    trySample: "Try a sample",
    matched: "Skills you match",
    missing: "Skills to work on",
    bullets: "CV points for this job",
    letter: "Cover letter",
    tips: "Interview tips",
    copy: "Copy",
    copied: "Copied",
    download: "Download",
    editHint: "You can edit the letter before copying it.",
    privacy: "Your CV is sent only to generate this answer and is not stored on the server.",
    madeBy: "Made by",
    readingPdf: "Reading PDF…",
    pdfFailed: "Could not read that PDF. Please paste the text instead.",
    pdfEmpty: "This PDF has no selectable text (it may be a scan). Please paste the text instead.",
    networkError: "Could not reach the server. Check your connection and try again.",
    langToggle: "العربية",
    err_job_too_short: "Please paste the full job post (at least a few lines).",
    err_cv_too_short: "Please paste your CV or upload it as a PDF.",
    err_job_too_long: "The job post is too long. Please shorten it.",
    err_cv_too_long: "The CV is too long. Please shorten it.",
    err_busy: "The free daily AI limit was reached or the model is busy. Please try again later.",
    err_ai_error: "The AI model could not answer. Please try again.",
    err_parse_error: "The AI gave an unexpected answer. Please try again.",
  },
  ar: {
    appName: "مساعد الوظائف",
    heroTitle: "قدّم على الوظائف بذكاء، بالعربية أو الإنجليزية",
    heroText: "الصق إعلان الوظيفة وسيرتك الذاتية، واحصل خلال ثوانٍ على خطاب تقديم مناسب ونقاط أقوى لسيرتك ومقارنة للمهارات.",
    jobLabel: "إعلان الوظيفة",
    jobPlaceholder: "الصق وصف الوظيفة كاملاً هنا…",
    cvLabel: "سيرتك الذاتية",
    cvPlaceholder: "الصق نص سيرتك الذاتية أو ارفع ملف PDF…",
    uploadBtn: "رفع PDF",
    nameLabel: "اسمك (اختياري)",
    outLangLabel: "لغة النتيجة",
    toneLabel: "الأسلوب",
    toneProfessional: "رسمي",
    toneFriendly: "ودود",
    toneConfident: "واثق",
    rememberCv: "احفظ سيرتي على هذا الجهاز",
    generate: "أنشئ",
    generating: "جارٍ الكتابة…",
    trySample: "جرّب مثالاً",
    matched: "مهارات تطابق الوظيفة",
    missing: "مهارات تحتاج تطويرها",
    bullets: "نقاط لسيرتك لهذه الوظيفة",
    letter: "خطاب التقديم",
    tips: "نصائح للمقابلة",
    copy: "نسخ",
    copied: "تم النسخ",
    download: "تنزيل",
    editHint: "يمكنك تعديل الخطاب قبل نسخه.",
    privacy: "تُرسل سيرتك فقط لإنشاء هذه النتيجة ولا تُحفظ على الخادم.",
    madeBy: "صنعه",
    readingPdf: "جارٍ قراءة الملف…",
    pdfFailed: "تعذّرت قراءة ملف PDF. الصق النص بدلاً من ذلك.",
    pdfEmpty: "هذا الملف لا يحتوي على نص قابل للتحديد (قد يكون صورة ممسوحة). الصق النص بدلاً من ذلك.",
    networkError: "تعذّر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى.",
    langToggle: "English",
    err_job_too_short: "الصق إعلان الوظيفة كاملاً (بضعة أسطر على الأقل).",
    err_cv_too_short: "الصق سيرتك الذاتية أو ارفعها كملف PDF.",
    err_job_too_long: "إعلان الوظيفة طويل جداً. اختصره من فضلك.",
    err_cv_too_long: "السيرة الذاتية طويلة جداً. اختصرها من فضلك.",
    err_busy: "تم بلوغ الحد اليومي المجاني أو أن النموذج مشغول. حاول لاحقاً.",
    err_ai_error: "لم يتمكن النموذج من الرد. حاول مرة أخرى.",
    err_parse_error: "أعطى النموذج رداً غير متوقع. حاول مرة أخرى.",
  },
};

const SAMPLE = {
  job: `Junior Backend Developer (Remote)
Brightpath Labs is hiring a Junior Backend Developer to join our product team.

What you'll do:
- Build and maintain REST APIs in Python (FastAPI or Flask)
- Design PostgreSQL schemas and write efficient SQL
- Integrate third-party and AI APIs into our platform
- Write unit and integration tests
- Work with Docker and deploy to the cloud

Requirements:
- Degree in Computer Science or Software Engineering
- 0-2 years of experience with Python
- Knowledge of Git and REST APIs
- Good English; Arabic is a plus`,
  cv: `Lina Mahmoud
Software Engineering graduate, 2026

Skills: Python, FastAPI, Flask, JavaScript, React, PostgreSQL, Git, unit testing, LLM API integration, OpenAI Whisper

Projects:
- Lecture Transcriber: web app that turns recorded lectures into searchable notes using Whisper and FastAPI.
- Clinic Booking API: Flask REST API with PostgreSQL for booking appointments, with 40+ unit tests.
- Portfolio site built with React.

Internship: Software intern, 3 months. Built internal tools in Python and wrote API tests.

Languages: Arabic (native), English (fluent)`,
};

const $ = (id) => document.getElementById(id);
const els = {
  form: $("form"),
  jobPost: $("jobPost"),
  cv: $("cv"),
  name: $("name"),
  tone: $("tone"),
  rememberCv: $("rememberCv"),
  submitBtn: $("submitBtn"),
  sampleBtn: $("sampleBtn"),
  error: $("error"),
  results: $("results"),
  langToggle: $("langToggle"),
  uploadBtn: $("uploadBtn"),
  cvFile: $("cvFile"),
  jobCount: $("jobCount"),
  cvCount: $("cvCount"),
  ring: $("ring"),
  score: $("score"),
  jobTitle: $("jobTitle"),
  summary: $("summary"),
  matched: $("matched"),
  missing: $("missing"),
  bulletsList: $("bulletsList"),
  letter: $("letter"),
  tips: $("tips"),
  downloadBtn: $("downloadBtn"),
};

let uiLang = localStorage.getItem("jh.uiLang") || ((navigator.language || "").startsWith("ar") ? "ar" : "en");
let lastResult = null;

const t = (key) => (I18N[uiLang] && I18N[uiLang][key]) || I18N.en[key] || key;

function applyUiLang() {
  const html = document.documentElement;
  html.lang = uiLang;
  html.dir = uiLang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  els.langToggle.textContent = t("langToggle");
  localStorage.setItem("jh.uiLang", uiLang);
}

function selectedOutputLang() {
  return document.querySelector('input[name="language"]:checked').value;
}

function updateCounts() {
  els.jobCount.textContent = els.jobPost.value.length.toLocaleString();
  els.cvCount.textContent = els.cv.value.length.toLocaleString();
}

function showError(msg) {
  els.error.textContent = msg;
  els.error.hidden = !msg;
}

function setLoading(on) {
  els.submitBtn.disabled = on;
  els.submitBtn.classList.toggle("loading", on);
  els.submitBtn.querySelector("[data-i18n]").textContent = on ? t("generating") : t("generate");
}

// ---------- PDF upload (parsed in the browser, never uploaded as a file) ----------
let pdfjsPromise = null;
async function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(PDFJS_URL).then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
      return lib;
    });
  }
  return pdfjsPromise;
}

async function readPdf(file) {
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let line = "";
    const lines = [];
    for (const item of content.items) {
      line += item.str;
      if (item.hasEOL) {
        lines.push(line);
        line = "";
      } else {
        line += " ";
      }
    }
    if (line.trim()) lines.push(line);
    pages.push(lines.map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n"));
  }
  return pages.join("\n\n").trim();
}

els.uploadBtn.addEventListener("click", () => els.cvFile.click());
els.cvFile.addEventListener("change", async () => {
  const file = els.cvFile.files[0];
  els.cvFile.value = "";
  if (!file) return;
  showError("");
  const prev = els.cv.value;
  els.cv.value = t("readingPdf");
  try {
    let text;
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      text = await readPdf(file);
      if (!text) {
        els.cv.value = prev;
        showError(t("pdfEmpty"));
        return;
      }
    } else {
      text = (await file.text()).trim();
    }
    els.cv.value = text;
  } catch (err) {
    console.error(err);
    els.cv.value = prev;
    showError(t("pdfFailed"));
  }
  updateCounts();
  saveCvIfWanted();
});

// ---------- Remember CV (localStorage only) ----------
function saveCvIfWanted() {
  if (els.rememberCv.checked) {
    localStorage.setItem("jh.cv", els.cv.value);
    localStorage.setItem("jh.name", els.name.value);
  }
}
els.rememberCv.addEventListener("change", () => {
  localStorage.setItem("jh.remember", els.rememberCv.checked ? "1" : "0");
  if (els.rememberCv.checked) saveCvIfWanted();
  else {
    localStorage.removeItem("jh.cv");
    localStorage.removeItem("jh.name");
  }
});

// ---------- Generate ----------
els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError("");
  saveCvIfWanted();
  setLoading(true);
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jobPost: els.jobPost.value,
        cv: els.cv.value,
        name: els.name.value,
        language: selectedOutputLang(),
        tone: els.tone.value,
      }),
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      /* not JSON */
    }
    if (!res.ok || !data || !data.result) {
      const key = data && data.code ? `err_${data.code}` : "";
      showError((key && I18N.en[key] && t(key)) || (data && data.error) || t("networkError"));
      return;
    }
    renderResult(data.result, selectedOutputLang());
  } catch (err) {
    console.error(err);
    showError(t("networkError"));
  } finally {
    setLoading(false);
  }
});

function fillList(ul, items) {
  ul.replaceChildren(
    ...items.map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    }),
  );
}

function renderResult(r, outLang) {
  lastResult = r;
  const dir = outLang === "ar" ? "rtl" : "ltr";
  const score = Number.isFinite(r.match_score) ? r.match_score : 0;
  els.ring.style.setProperty("--p", String(score));
  els.score.textContent = String(score);
  els.jobTitle.textContent = [r.job_title, r.company].filter(Boolean).join(" · ");
  els.summary.textContent = r.summary || "";
  fillList(els.matched, r.matched_skills || []);
  fillList(els.missing, r.missing_skills || []);
  fillList(els.bulletsList, r.cv_bullets || []);
  fillList(els.tips, r.interview_tips || []);
  els.letter.value = r.cover_letter || "";
  for (const el of [els.summary, els.jobTitle, els.bulletsList, els.letter, els.tips, els.matched, els.missing]) {
    el.dir = dir;
  }
  els.results.hidden = false;
  els.results.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- Copy & download ----------
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const what = btn.dataset.copy;
  const text =
    what === "letter"
      ? els.letter.value
      : (lastResult?.cv_bullets || []).map((b) => `• ${b}`).join("\n");
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  btn.textContent = t("copied");
  setTimeout(() => (btn.textContent = t("copy")), 1500);
});

els.downloadBtn.addEventListener("click", () => {
  const blob = new Blob(["\ufeff" + els.letter.value], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  const slug = (lastResult?.company || "cover-letter").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  a.href = URL.createObjectURL(blob);
  a.download = `${slug || "cover-letter"}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// ---------- Misc ----------
els.langToggle.addEventListener("click", () => {
  uiLang = uiLang === "ar" ? "en" : "ar";
  applyUiLang();
});

els.sampleBtn.addEventListener("click", () => {
  els.jobPost.value = SAMPLE.job;
  els.cv.value = SAMPLE.cv;
  updateCounts();
});

els.jobPost.addEventListener("input", updateCounts);
els.cv.addEventListener("input", updateCounts);

// Restore saved state
if (localStorage.getItem("jh.remember") === "1") {
  els.rememberCv.checked = true;
  els.cv.value = localStorage.getItem("jh.cv") || "";
  els.name.value = localStorage.getItem("jh.name") || "";
}
if (uiLang === "ar") document.getElementById("lang-ar").checked = true;
applyUiLang();
updateCounts();
