// Job Helper front end. Plain JavaScript, no build step.
// Flow: landing (first visit) -> 1. CV -> 2. Job -> 3. Results.

const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs";
const PDFJS_WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs";
const MAMMOTH = "https://cdn.jsdelivr.net/npm/mammoth@1.13.1/mammoth.browser.min.js";
const DEMO = Boolean(window.JH_DEMO); // preview build: answers come from built-in samples

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */
const T = {
  en: {
    appName: "Job Helper",
    heroTitle: "A cover letter written for this job, in 30 seconds",
    heroText: "Upload your CV once. Paste any job post. Get a tailored cover letter, stronger CV points and a skills check in English or Arabic.",
    startBtn: "Get started, it's free",
    trust1: "No sign-up", trust2: "Your CV stays on your device", trust3: "English and Arabic",
    pvTitle: "Frontend Developer", pvSub: "Strong match: React, TypeScript, REST APIs",
    pvText: "Dear Hiring Team, I'm excited to apply for the Frontend Developer role. In my graduation project I built a React and TypeScript dashboard that…",
    how1t: "Add your CV", how1: "Upload a PDF or Word file once. It's remembered on this device.",
    how2t: "Add the job", how2: "Paste the job link or the job text from LinkedIn, Bayt, Wuzzuf or any site.",
    how3t: "Copy and apply", how3: "Get your letter, CV points and an email ready to send.",
    step1: "Your CV", step2: "The job", step3: "Results",
    cvTitle: "Add your CV", cvSub: "It's only used to write your application and is never stored on our server.",
    dropTitle: "Drop your CV here or tap to choose", dropHint: "PDF, Word (.docx) or text file",
    or: "or", pasteCv: "Paste CV text", sampleCv: "Use a sample CV",
    edit: "Edit", replace: "Replace", cvTextLabel: "CV text", cvPlaceholder: "Paste your CV here…",
    remember: "Remember my CV on this device", next: "Next", back: "Back",
    jobTitle: "Add the job", jobSub: "Paste a link to the job, or copy everything from the job page.",
    linkLabel: "Job link", linkPlaceholder: "Paste a job link: https://…", getJob: "Get job", orPaste: "or paste the job text",
    gettingJob: "Reading the job…", jobLoaded: "Job loaded. Check it below, then write your application.",
    linkBlocked: "This site doesn't let us read the job. Please open the link, copy the job text and paste it below.",
    badUrl: "Please paste a full link that starts with https://",
    jobPlaceholder: "Paste the job description here…", pasteClip: "Paste from clipboard", sampleJob: "Use a sample job",
    writeIn: "Write it in", tone: "Tone", toneProfessional: "Professional", toneFriendly: "Friendly", toneConfident: "Confident",
    generate: "Write my application", recent: "Recent applications",
    load1: "Reading your CV", load2: "Matching your skills to the job", load3: "Writing your cover letter", load4: "Polishing the final version",
    loadHint: "This usually takes 10 to 30 seconds.", retry: "Try again",
    tabLetter: "Cover letter", tabPoints: "CV points", tabEmail: "Email", tabSkills: "Skills", tabTips: "Interview",
    copy: "Copy", copyAll: "Copy all", dlWord: "Download Word", editHint: "You can edit the text before copying.",
    pointsHint: "Add these to the experience or projects part of your CV. Tap one to copy it.",
    subject: "Subject", message: "Message",
    matched: "You already show", missing: "The job also asks for",
    missingHint: "Don't claim these. Say you're learning them, or build a small project that shows them.",
    newJob: "Try another job", regen: "Write it again",
    privacy: "Your CV is sent only to write your answer and is never stored on our server.", madeBy: "Made by",
    langBtn: "العربية",
    copied: "Copied", readingFile: "Reading your file…", words: "words", savedOn: "Saved on this device", notSaved: "Not saved",
    pastedCv: "Pasted CV", sampleName: "Sample CV",
    noClip: "Your browser blocked pasting. Press Ctrl+V or long-press in the box instead.",
    fileFailed: "Couldn't read that file. Try a PDF or Word file, or paste the text.",
    fileEmpty: "This file has no text we can read (it may be a scanned image). Please paste the text instead.",
    fileType: "Please use a PDF, Word (.docx) or text file.",
    cvShort: "Your CV looks too short. Add your skills, projects and experience.",
    jobShort: "Please paste the full job post (at least a few lines).",
    tooLong: "This text is too long. Please shorten it.",
    network: "Couldn't reach the server. Check your connection and try again.",
    busy: "We've reached today's free limit or the AI is busy. Please try again later.",
    aiError: "The AI couldn't answer this time. Please try again.",
    matchHigh: "Strong match", matchMid: "Good match", matchLow: "Partial match",
    demoNote: "Preview: this is a sample answer.",
    justNow: "just now",
    partial: "The answer was a bit long and may be cut short. Try \"Write it again\" if anything is missing.",
  },
  ar: {
    appName: "مساعد الوظائف",
    heroTitle: "خطاب تقديم مكتوب لهذه الوظيفة خلال 30 ثانية",
    heroText: "ارفع سيرتك الذاتية مرة واحدة، والصق أي إعلان وظيفة، واحصل على خطاب تقديم مناسب ونقاط أقوى لسيرتك ومقارنة للمهارات بالعربية أو الإنجليزية.",
    startBtn: "ابدأ مجاناً",
    trust1: "بدون تسجيل", trust2: "سيرتك تبقى على جهازك", trust3: "عربي وإنجليزي",
    pvTitle: "مطور واجهات أمامية", pvSub: "تطابق قوي: React و TypeScript و REST",
    pvText: "السادة فريق التوظيف، يسعدني التقدم لوظيفة مطور الواجهات الأمامية. في مشروع تخرجي بنيت لوحة تحكم باستخدام React و TypeScript…",
    how1t: "أضف سيرتك", how1: "ارفع ملف PDF أو Word مرة واحدة، ونحفظه على هذا الجهاز.",
    how2t: "أضف الوظيفة", how2: "الصق رابط الوظيفة أو نصها من لينكدإن أو بيت أو وظّف أو أي موقع.",
    how3t: "انسخ وقدّم", how3: "احصل على الخطاب ونقاط السيرة ورسالة بريد جاهزة للإرسال.",
    step1: "سيرتك", step2: "الوظيفة", step3: "النتيجة",
    cvTitle: "أضف سيرتك الذاتية", cvSub: "نستخدمها فقط لكتابة طلبك، ولا تُحفظ على خادمنا.",
    dropTitle: "اسحب سيرتك هنا أو اضغط للاختيار", dropHint: "ملف PDF أو Word ‏(.docx) أو نص",
    or: "أو", pasteCv: "الصق نص السيرة", sampleCv: "جرّب سيرة نموذجية",
    edit: "تعديل", replace: "استبدال", cvTextLabel: "نص السيرة", cvPlaceholder: "الصق سيرتك الذاتية هنا…",
    remember: "احفظ سيرتي على هذا الجهاز", next: "التالي", back: "رجوع",
    jobTitle: "أضف الوظيفة", jobSub: "الصق رابط الوظيفة، أو انسخ كل ما في صفحة الوظيفة.",
    linkLabel: "رابط الوظيفة", linkPlaceholder: "الصق رابط الوظيفة: https://…", getJob: "جلب الوظيفة", orPaste: "أو الصق نص الوظيفة",
    gettingJob: "نقرأ الوظيفة…", jobLoaded: "تم جلب الوظيفة. راجعها بالأسفل ثم اكتب طلبك.",
    linkBlocked: "هذا الموقع لا يسمح لنا بقراءة الوظيفة. افتح الرابط وانسخ نص الوظيفة والصقه بالأسفل.",
    badUrl: "الصق رابطاً كاملاً يبدأ بـ https://",
    jobPlaceholder: "الصق وصف الوظيفة هنا…", pasteClip: "لصق من الحافظة", sampleJob: "جرّب وظيفة نموذجية",
    writeIn: "لغة الكتابة", tone: "الأسلوب", toneProfessional: "رسمي", toneFriendly: "ودود", toneConfident: "واثق",
    generate: "اكتب طلبي", recent: "طلبات سابقة",
    load1: "نقرأ سيرتك", load2: "نطابق مهاراتك مع الوظيفة", load3: "نكتب خطاب التقديم", load4: "نراجع الصيغة النهائية",
    loadHint: "يستغرق هذا عادة من 10 إلى 30 ثانية.", retry: "حاول مرة أخرى",
    tabLetter: "خطاب التقديم", tabPoints: "نقاط السيرة", tabEmail: "البريد", tabSkills: "المهارات", tabTips: "المقابلة",
    copy: "نسخ", copyAll: "نسخ الكل", dlWord: "تنزيل Word", editHint: "يمكنك تعديل النص قبل نسخه.",
    pointsHint: "أضف هذه النقاط إلى قسم الخبرات أو المشاريع في سيرتك. اضغط على أي نقطة لنسخها.",
    subject: "الموضوع", message: "الرسالة",
    matched: "مهارات تظهر في سيرتك", missing: "مهارات تطلبها الوظيفة أيضاً",
    missingHint: "لا تدّعِها. اذكر أنك تتعلمها، أو ابنِ مشروعاً صغيراً يُظهرها.",
    newJob: "جرّب وظيفة أخرى", regen: "اكتبه من جديد",
    privacy: "تُرسل سيرتك فقط لكتابة النتيجة، ولا تُحفظ على خادمنا.", madeBy: "صنعه",
    langBtn: "English",
    copied: "تم النسخ", readingFile: "نقرأ الملف…", words: "كلمة", savedOn: "محفوظة على هذا الجهاز", notSaved: "غير محفوظة",
    pastedCv: "سيرة ملصقة", sampleName: "سيرة نموذجية",
    noClip: "منع المتصفح اللصق. اضغط Ctrl+V أو اضغط مطولاً داخل المربع.",
    fileFailed: "تعذّرت قراءة الملف. جرّب ملف PDF أو Word، أو الصق النص.",
    fileEmpty: "لا يحتوي هذا الملف على نص يمكن قراءته (قد يكون صورة ممسوحة). الصق النص بدلاً من ذلك.",
    fileType: "استخدم ملف PDF أو Word ‏(.docx) أو ملفاً نصياً.",
    cvShort: "سيرتك قصيرة جداً. أضف مهاراتك ومشاريعك وخبراتك.",
    jobShort: "الصق إعلان الوظيفة كاملاً (بضعة أسطر على الأقل).",
    tooLong: "النص طويل جداً. اختصره من فضلك.",
    network: "تعذّر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى.",
    busy: "وصلنا إلى الحد المجاني لليوم أو أن الذكاء الاصطناعي مشغول. حاول لاحقاً.",
    aiError: "لم يتمكن الذكاء الاصطناعي من الرد هذه المرة. حاول مرة أخرى.",
    matchHigh: "تطابق قوي", matchMid: "تطابق جيد", matchLow: "تطابق جزئي",
    demoNote: "معاينة: هذه إجابة نموذجية.",
    justNow: "الآن",
    partial: "كانت الإجابة طويلة وقد تكون ناقصة. اضغط «اكتبه من جديد» إن نقص شيء.",
  },
};

const ERR = {
  job_too_short: "jobShort", cv_too_short: "cvShort", job_too_long: "tooLong", cv_too_long: "tooLong",
  too_large: "tooLong", busy: "busy", ai_error: "aiError", parse_error: "aiError",
};

const SAMPLE_CV = `Lina Mahmoud
Software Engineering graduate, 2026 · lina@example.com

SKILLS
Python, FastAPI, Flask, JavaScript, React, PostgreSQL, Git, unit testing, LLM API integration, OpenAI Whisper

PROJECTS
Lecture Transcriber: web app that turns recorded lectures into searchable notes using Whisper and FastAPI.
Clinic Booking API: Flask REST API with PostgreSQL for booking appointments, covered by 40+ unit tests.
Portfolio website built with React.

EXPERIENCE
Software Intern (3 months): built internal tools in Python and wrote API tests.

LANGUAGES
Arabic (native), English (fluent)`;

const SAMPLE_JOB = `Junior Backend Developer (Remote)
Brightpath Labs is hiring a Junior Backend Developer to join our product team.

What you'll do
- Build and maintain REST APIs in Python (FastAPI or Flask)
- Design PostgreSQL schemas and write efficient SQL
- Integrate third-party and AI APIs into our platform
- Write unit and integration tests
- Work with Docker and deploy to the cloud

Requirements
- Degree in Computer Science or Software Engineering
- 0-2 years of experience with Python
- Knowledge of Git and REST APIs
- Good English; Arabic is a plus`;

/* ------------------------------------------------------------------ */
/* Storage (all optional: the app works without it)                    */
/* ------------------------------------------------------------------ */
const store = {
  get(k, fallback = null) {
    try { const v = localStorage.getItem("jh." + k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(k, v) { try { localStorage.setItem("jh." + k, JSON.stringify(v)); } catch { /* full or blocked */ } },
  del(k) { try { localStorage.removeItem("jh." + k); } catch { /* blocked */ } },
};

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */
const navLang = (navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en";
const prefs = store.get("prefs", {});
const state = {
  ui: store.get("ui", navLang),
  step: 1,
  cv: store.get("cv", null), // { text, name }
  remember: store.get("remember", true),
  job: "",
  outLang: prefs.outLang || store.get("ui", navLang),
  tone: prefs.tone || "professional",
  result: null,
  resultLang: "en",
  busy: false,
  failed: false,
};

const $ = (id) => document.getElementById(id);
const t = (k) => T[state.ui][k] ?? T.en[k] ?? k;

/* ------------------------------------------------------------------ */
/* Language                                                            */
/* ------------------------------------------------------------------ */
function applyLang() {
  const root = document.documentElement;
  root.lang = state.ui;
  root.dir = state.ui === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = t(el.dataset.tp); });
  $("langBtn").textContent = t("langBtn");
  $("switchLangBtn").textContent = switchLabel();
  renderCv();
  renderRecent();
  store.set("ui", state.ui);
}

$("langBtn").addEventListener("click", () => {
  state.ui = state.ui === "ar" ? "en" : "ar";
  applyLang();
});

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
function showLanding() {
  $("landing").hidden = false;
  $("app").hidden = true;
  window.scrollTo(0, 0);
}

function go(step) {
  if (step === 2 && !hasCv()) step = 1;
  if (step === 3 && !state.result && !state.busy && !state.failed) step = hasCv() ? 2 : 1;
  state.step = step;
  $("landing").hidden = true;
  $("app").hidden = false;
  $("app").classList.toggle("wide", step === 3);
  document.querySelectorAll(".panel").forEach((p) => { p.hidden = Number(p.dataset.step) !== step; });
  document.querySelectorAll(".step").forEach((b) => {
    const n = Number(b.dataset.go);
    b.classList.toggle("on", n === step);
    b.classList.toggle("done", n < step);
    b.disabled = (n === 2 && !hasCv()) || (n === 3 && !state.result) || state.busy;
    if (n === step) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (step === 2) setTimeout(() => { if (!$("jobText").value) $("jobText").focus({ preventScroll: true }); }, 50);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b && !b.disabled) go(Number(b.dataset.go));
});
$("startBtn").addEventListener("click", () => { store.set("seen", true); go(hasCv() ? 2 : 1); });
$("homeLink").addEventListener("click", (e) => { e.preventDefault(); if (state.busy) return; showLanding(); });

/* ------------------------------------------------------------------ */
/* Step 1: CV                                                          */
/* ------------------------------------------------------------------ */
const hasCv = () => Boolean(state.cv && state.cv.text && state.cv.text.trim().length >= 40);
const wordCount = (s) => (s.trim().match(/\S+/g) || []).length;

function setCv(text, name) {
  state.cv = { text: text.trim(), name };
  $("cvText").value = state.cv.text;
  saveCv();
  renderCv();
}

function saveCv() {
  store.set("remember", state.remember);
  if (state.remember && state.cv) store.set("cv", state.cv);
  else store.del("cv");
}

function renderCv() {
  const filled = Boolean(state.cv);
  $("cvEmpty").hidden = filled;
  $("cvFilled").hidden = !filled;
  if (!filled) return;
  $("cvName").textContent = state.cv.name || t("pastedCv");
  const words = wordCount(state.cv.text);
  $("cvInfo").textContent = `${words.toLocaleString(state.ui === "ar" ? "ar-EG" : "en")} ${t("words")} · ${state.remember ? t("savedOn") : t("notSaved")}`;
  $("remember").checked = state.remember;
}

async function loadScript(src) {
  await new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

let pdfLib = null;
async function readPdf(file) {
  if (!pdfLib) {
    pdfLib = await import(PDFJS);
    pdfLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  }
  const doc = await pdfLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    let line = "";
    const lines = [];
    for (const item of content.items) {
      line += item.str;
      if (item.hasEOL) { lines.push(line); line = ""; } else line += " ";
    }
    if (line.trim()) lines.push(line);
    pages.push(lines.map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n"));
  }
  return pages.join("\n\n");
}

async function readDocx(file) {
  if (!window.mammoth) await loadScript(MAMMOTH);
  const out = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return out.value.replace(/\n{3,}/g, "\n\n");
}

async function handleFile(file) {
  if (!file) return;
  showErr("cvErr", "");
  const name = file.name || "CV";
  const ext = name.toLowerCase().split(".").pop();
  const drop = $("drop");
  drop.classList.add("busy");
  const label = drop.querySelector("b");
  label.textContent = t("readingFile");
  try {
    let text;
    if (ext === "pdf" || file.type === "application/pdf") text = await readPdf(file);
    else if (ext === "docx") text = await readDocx(file);
    else if (["txt", "md"].includes(ext) || file.type.startsWith("text/")) text = await file.text();
    else { showErr("cvErr", t("fileType")); return; }
    if (!text || text.trim().length < 40) { showErr("cvErr", t("fileEmpty")); return; }
    setCv(text, name);
  } catch (err) {
    console.error(err);
    showErr("cvErr", t("fileFailed"));
  } finally {
    drop.classList.remove("busy");
    label.textContent = t("dropTitle");
  }
}

$("cvFile").addEventListener("change", (e) => { handleFile(e.target.files[0]); e.target.value = ""; });
["dragenter", "dragover"].forEach((ev) => $("drop").addEventListener(ev, (e) => { e.preventDefault(); $("drop").classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => $("drop").addEventListener(ev, (e) => { e.preventDefault(); $("drop").classList.remove("over"); }));
$("drop").addEventListener("drop", (e) => handleFile(e.dataTransfer.files[0]));

$("pasteCvBtn").addEventListener("click", () => {
  state.cv = { text: "", name: t("pastedCv") };
  renderCv();
  $("cvTextWrap").hidden = false;
  $("cvText").value = "";
  $("cvText").focus();
});
$("sampleCvBtn").addEventListener("click", () => setCv(SAMPLE_CV, t("sampleName")));
$("editCvBtn").addEventListener("click", () => {
  $("cvTextWrap").hidden = !$("cvTextWrap").hidden;
  if (!$("cvTextWrap").hidden) { $("cvText").value = state.cv.text; $("cvText").focus(); }
});
$("replaceCvBtn").addEventListener("click", () => {
  state.cv = null;
  store.del("cv");
  $("cvTextWrap").hidden = true;
  renderCv();
  $("cvFile").click();
});
$("cvText").addEventListener("input", () => {
  state.cv = { text: $("cvText").value, name: state.cv?.name || t("pastedCv") };
  saveCv();
  $("cvInfo").textContent = `${wordCount(state.cv.text)} ${t("words")}`;
});
$("remember").addEventListener("change", (e) => { state.remember = e.target.checked; saveCv(); renderCv(); });

$("toJobBtn").addEventListener("click", () => {
  if (!hasCv()) { showErr("cvErr", t("cvShort")); return; }
  showErr("cvErr", "");
  $("cvTextWrap").hidden = true;
  store.set("seen", true);
  go(2);
});

/* ------------------------------------------------------------------ */
/* Step 2: Job                                                         */
/* ------------------------------------------------------------------ */
function setSeg(id, value) {
  document.querySelectorAll(`#${id} button`).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.v === value)));
}
function bindSeg(id, key) {
  $(id).addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    state[key] = b.dataset.v;
    setSeg(id, state[key]);
    store.set("prefs", { outLang: state.outLang, tone: state.tone });
  });
}
bindSeg("outLang", "outLang");
bindSeg("tone", "tone");

function updateJobCount() {
  const n = $("jobText").value.length;
  $("jobCount").textContent = n ? n.toLocaleString() : "";
}
$("jobText").addEventListener("input", () => { state.job = $("jobText").value; updateJobCount(); showErr("jobErr", ""); });
$("sampleJobBtn").addEventListener("click", () => { $("jobText").value = state.job = SAMPLE_JOB; updateJobCount(); });
$("pasteJobBtn").addEventListener("click", async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (text) { $("jobText").value = state.job = text; updateJobCount(); }
  } catch { toast(t("noClip")); $("jobText").focus(); }
});

/* Job link */
const URL_ONLY = /^\s*https?:\/\/\S+\s*$/i;
function linkNote(msg, ok = false) {
  const el = $("linkMsg");
  el.textContent = msg;
  el.hidden = !msg;
  el.classList.toggle("ok", ok);
}

async function loadJobLink(raw) {
  const url = String(raw || "").trim();
  if (!/^https?:\/\//i.test(url)) { linkNote(t("badUrl")); return; }
  const btn = $("loadUrlBtn");
  btn.classList.add("loading");
  btn.textContent = t("gettingJob");
  linkNote("");
  try {
    let data;
    if (DEMO) {
      await new Promise((r) => setTimeout(r, 1200));
      data = { text: SAMPLE_JOB };
    } else {
      const res = await fetch("/api/fetch-job", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.text) {
        linkNote(data && data.code === "bad_url" ? t("badUrl") : t("linkBlocked"));
        if (URL_ONLY.test($("jobText").value)) $("jobText").value = state.job = "";
        updateJobCount();
        $("jobText").focus();
        return;
      }
    }
    $("jobText").value = state.job = data.text;
    updateJobCount();
    linkNote(t("jobLoaded"), true);
  } catch {
    linkNote(t("network"));
  } finally {
    btn.classList.remove("loading");
    btn.textContent = t("getJob");
  }
}

$("linkForm").addEventListener("submit", (e) => { e.preventDefault(); loadJobLink($("jobUrl").value); });
// Someone pastes a link straight into the text box: load it for them.
$("jobText").addEventListener("paste", () => {
  setTimeout(() => {
    const v = $("jobText").value;
    if (URL_ONLY.test(v)) { $("jobUrl").value = v.trim(); loadJobLink(v); }
  }, 0);
});

$("generateBtn").addEventListener("click", () => {
  if (URL_ONLY.test(state.job)) { $("jobUrl").value = state.job.trim(); loadJobLink(state.job); return; }
  if (state.job.trim().length < 40) { showErr("jobErr", t("jobShort")); $("jobText").focus(); return; }
  generate();
});

/* ------------------------------------------------------------------ */
/* Generate                                                            */
/* ------------------------------------------------------------------ */
let loadTimer = null;
function startLoading() {
  $("loading").hidden = false;
  $("failed").hidden = true;
  $("result").hidden = true;
  const items = [...document.querySelectorAll("#loadSteps li")];
  let i = 0;
  const paint = () => items.forEach((li, j) => { li.className = j < i ? "done" : j === i ? "on" : ""; });
  paint();
  clearInterval(loadTimer);
  loadTimer = setInterval(() => { if (i < items.length - 1) { i++; paint(); } }, 4000);
}
function stopLoading() { clearInterval(loadTimer); $("loading").hidden = true; }

async function callApi(body) {
  if (DEMO) {
    await new Promise((r) => setTimeout(r, 3200));
    return { ok: true, data: { result: demoResult(body.language) } };
  }
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  return { ok: res.ok && data && data.result, data };
}

async function generate() {
  if (state.busy) return;
  state.busy = true;
  state.failed = false;
  state.result = null;
  go(3);
  startLoading();
  const body = { jobPost: state.job, cv: state.cv.text, language: state.outLang, tone: state.tone };
  try {
    const { ok, data } = await callApi(body);
    if (!ok) {
      const key = data && ERR[data.code];
      throw new Error(key ? t(key) : (data && data.error) || t("network"));
    }
    state.result = data.result;
    state.resultLang = state.outLang;
    if (data.partial) toast(t("partial"));
    addRecent(state.result, state.resultLang, state.job);
    stopLoading();
    renderResult();
  } catch (err) {
    stopLoading();
    state.failed = true;
    $("genErr").textContent = err.message && !/fetch|network/i.test(err.message) ? err.message : t("network");
    $("failed").hidden = false;
  } finally {
    state.busy = false;
    go(3);
  }
}

$("retryBtn").addEventListener("click", generate);
$("regenBtn").addEventListener("click", generate);
$("switchLangBtn").addEventListener("click", () => {
  state.outLang = state.resultLang === "ar" ? "en" : "ar";
  setSeg("outLang", state.outLang);
  generate();
});
$("newJobBtn").addEventListener("click", () => {
  $("jobText").value = state.job = "";
  $("jobUrl").value = "";
  linkNote("");
  updateJobCount();
  state.result = null;
  go(2);
});

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */
function fill(ul, items, make) {
  ul.replaceChildren(...(items || []).map(make));
}
const li = (text) => { const el = document.createElement("li"); el.textContent = text; return el; };

function renderResult() {
  const r = state.result;
  if (!r) return;
  const dir = state.resultLang === "ar" ? "rtl" : "ltr";
  const score = Number.isFinite(r.match_score) ? r.match_score : 0;
  $("ring").style.setProperty("--p", String(score));
  $("score").textContent = String(score);
  const level = score >= 75 ? t("matchHigh") : score >= 50 ? t("matchMid") : t("matchLow");
  $("rTitle").textContent = [r.job_title, r.company].filter(Boolean).join(" · ") || level;
  $("rSummary").textContent = (DEMO ? t("demoNote") + " " : "") + (r.summary || level);

  $("letter").value = r.cover_letter || "";
  $("emailSubject").value = r.email_subject || "";
  $("emailBody").value = r.email_body || "";
  fill($("points"), r.cv_bullets, (text) => {
    const item = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.addEventListener("click", async () => {
      await copyText(text);
      b.classList.add("copied");
      setTimeout(() => b.classList.remove("copied"), 1500);
    });
    item.appendChild(b);
    return item;
  });
  fill($("matched"), r.matched_skills, li);
  fill($("missing"), r.missing_skills, li);
  fill($("tips"), r.interview_tips, li);
  ["letter", "emailSubject", "emailBody", "points", "tips", "rTitle", "rSummary", "matched", "missing"].forEach((id) => { $(id).dir = dir; });
  $("switchLangBtn").textContent = switchLabel();
  showTab("letter");
  $("result").hidden = false;
}

function showTab(name) {
  document.querySelectorAll("#tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
  document.querySelectorAll(".tabpane").forEach((p) => { p.hidden = p.dataset.pane !== name; });
}
$("tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) showTab(b.dataset.tab); });

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch { /* ignore */ }
    ta.remove();
  }
  toast(t("copied"));
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b || !state.result) return;
  const what = b.dataset.copy;
  const text = what === "letter" ? $("letter").value
    : what === "email" ? `${$("emailSubject").value}\n\n${$("emailBody").value}`
    : (state.result.cv_bullets || []).map((x) => `• ${x}`).join("\n");
  copyText(text);
});

$("dlWord").addEventListener("click", () => {
  const dir = state.resultLang === "ar" ? "rtl" : "ltr";
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paras = $("letter").value.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const html = `<html><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial,sans-serif;font-size:12pt;line-height:1.5}</style></head><body dir="${dir}">${paras}</body></html>`;
  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const slug = (state.result.company || "cover-letter").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "cover-letter";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${slug}-cover-letter.doc`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});

/* ------------------------------------------------------------------ */
/* Recent applications (this device only)                              */
/* ------------------------------------------------------------------ */
function addRecent(result, lang, job) {
  const list = store.get("recent", []);
  list.unshift({ at: Date.now(), lang, job: job.slice(0, 8000), result });
  store.set("recent", list.slice(0, 8));
  renderRecent();
}

function ago(ts) {
  const mins = Math.round((Date.now() - ts) / 60000);
  const rtf = new Intl.RelativeTimeFormat(state.ui, { numeric: "auto" });
  if (mins < 1) return t("justNow");
  if (mins < 60) return rtf.format(-mins, "minute");
  if (mins < 1440) return rtf.format(-Math.round(mins / 60), "hour");
  return rtf.format(-Math.round(mins / 1440), "day");
}

function renderRecent() {
  const list = store.get("recent", []);
  $("recentWrap").hidden = list.length === 0;
  $("recentList").replaceChildren(...list.map((item) => {
    const row = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    const title = document.createElement("span");
    title.textContent = [item.result.job_title, item.result.company].filter(Boolean).join(" · ") || "—";
    title.dir = item.lang === "ar" ? "rtl" : "ltr";
    const meta = document.createElement("small");
    const sc = document.createElement("span");
    sc.className = "sc";
    sc.textContent = Number.isFinite(item.result.match_score) ? `${item.result.match_score}%` : "";
    meta.append(sc, " · ", ago(item.at));
    b.append(title, meta);
    b.addEventListener("click", () => {
      state.result = item.result;
      state.resultLang = item.lang;
      $("jobText").value = state.job = item.job || "";
      updateJobCount();
      go(3);
      $("loading").hidden = true;
      $("failed").hidden = true;
      renderResult();
    });
    row.appendChild(b);
    return row;
  }));
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function switchLabel() {
  const toArabic = state.resultLang !== "ar";
  if (state.ui === "ar") return toArabic ? "اكتبه بالعربية" : "اكتبه بالإنجليزية";
  return toArabic ? "Write it in Arabic" : "Write it in English";
}

function showErr(id, msg) { $(id).textContent = msg; $(id).hidden = !msg; }

let toastTimer = null;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function demoResult(lang) {
  if (lang === "ar") {
    return {
      job_title: "مطور واجهات خلفية مبتدئ", company: "Brightpath Labs", match_score: 82,
      summary: "خبرتك في Python و FastAPI و PostgreSQL تناسب الوظيفة جيداً، لكن الإعلان يطلب Docker ولم يظهر في سيرتك.",
      matched_skills: ["Python", "FastAPI", "Flask", "PostgreSQL", "Git", "REST APIs", "اختبارات الوحدات", "دمج واجهات الذكاء الاصطناعي"],
      missing_skills: ["Docker", "النشر السحابي"],
      cv_bullets: [
        "طوّرت تطبيق ويب يحوّل المحاضرات المسجلة إلى ملاحظات قابلة للبحث باستخدام Whisper و FastAPI.",
        "بنيت واجهة REST بلغة Flask مع قاعدة بيانات PostgreSQL لحجز المواعيد، وغطيتها بأكثر من 40 اختبار وحدة.",
        "طوّرت أدوات داخلية بلغة Python خلال تدريب لمدة 3 أشهر، وكتبت اختبارات للواجهات البرمجية.",
        "دمجت واجهات نماذج اللغة الكبيرة في تطبيقات ويب لتقديم مزايا ذكية للمستخدمين.",
        "استخدمت Git لإدارة الشيفرة والعمل بشكل منظم على المشاريع.",
      ],
      cover_letter: "السادة فريق التوظيف في Brightpath Labs،\n\nيسعدني التقدم لوظيفة مطور الواجهات الخلفية المبتدئ. تخرجت في هندسة البرمجيات عام 2026، وعملت خلال دراستي وتدريبي على بناء واجهات برمجية بلغة Python.\n\nفي مشروع «محوّل المحاضرات» استخدمت FastAPI و Whisper لتحويل المحاضرات المسجلة إلى ملاحظات قابلة للبحث، وفي مشروع حجز المواعيد بنيت واجهة REST بلغة Flask مع PostgreSQL وكتبت أكثر من 40 اختبار وحدة. هذه الخبرات تتوافق مباشرة مع مهام الوظيفة في بناء الواجهات وتصميم قواعد البيانات ودمج واجهات الذكاء الاصطناعي.\n\nأعمل حالياً على تعلّم Docker والنشر السحابي، وأتطلع إلى تطوير هذه المهارات مع فريقكم.\n\nشكراً لوقتكم، وأتطلع إلى فرصة الحديث معكم.\n\nمع خالص التحية،\nلينا محمود",
      interview_tips: ["جهّز شرحاً قصيراً لمشروع محوّل المحاضرات وكيف بنيت الواجهة البرمجية.", "راجع أساسيات Docker وكيف تبني صورة لتطبيق FastAPI.", "تدرّب على أسئلة تصميم جداول PostgreSQL والاستعلامات."],
      email_subject: "طلب وظيفة: مطور واجهات خلفية مبتدئ – لينا محمود",
      email_body: "السلام عليكم،\n\nأرفقت سيرتي الذاتية للتقدم لوظيفة مطور الواجهات الخلفية المبتدئ. لدي خبرة في Python و FastAPI و PostgreSQL من مشاريعي وتدريبي.\n\nيسعدني ترتيب مقابلة في الوقت المناسب لكم.\n\nمع التحية،\nلينا محمود",
    };
  }
  return {
    job_title: "Junior Backend Developer", company: "Brightpath Labs", match_score: 82,
    summary: "Your Python, FastAPI and PostgreSQL work fits this role well. The post also asks for Docker, which your CV doesn't show yet.",
    matched_skills: ["Python", "FastAPI", "Flask", "PostgreSQL", "Git", "REST APIs", "Unit testing", "AI API integration"],
    missing_skills: ["Docker", "Cloud deployment"],
    cv_bullets: [
      "Built a web app that turns recorded lectures into searchable notes using OpenAI Whisper and FastAPI.",
      "Developed a Flask REST API with PostgreSQL for appointment booking, covered by 40+ unit tests.",
      "Built internal Python tools during a 3-month software internship and wrote automated API tests.",
      "Integrated large language model APIs into web apps to add AI features for users.",
      "Managed code with Git across team and personal projects.",
    ],
    cover_letter: "Dear Brightpath Labs Hiring Team,\n\nI'm excited to apply for the Junior Backend Developer role. I graduated in Software Engineering in 2026, and most of my work has been building REST APIs in Python.\n\nIn my Lecture Transcriber project I used FastAPI and OpenAI Whisper to turn recorded lectures into searchable notes. For a clinic booking system I built a Flask REST API on PostgreSQL and covered it with more than 40 unit tests. That's the same mix of API work, database design and AI integration your team describes.\n\nI'm currently learning Docker and cloud deployment, and I'd love to grow those skills on a team that ships real products.\n\nThank you for your time. I'd be glad to talk about how I can help.\n\nBest regards,\nLina Mahmoud",
    interview_tips: ["Prepare a 2-minute walkthrough of the Lecture Transcriber API design.", "Review Docker basics: writing a Dockerfile for a FastAPI app.", "Practise PostgreSQL schema design and a few SQL query questions."],
    email_subject: "Application: Junior Backend Developer – Lina Mahmoud",
    email_body: "Hello,\n\nPlease find my CV attached for the Junior Backend Developer role. I build REST APIs with Python, FastAPI and PostgreSQL, and I'd be glad to bring that to Brightpath Labs.\n\nI'm happy to talk at a time that suits you.\n\nBest regards,\nLina Mahmoud",
  };
}

/* ------------------------------------------------------------------ */
/* Start                                                               */
/* ------------------------------------------------------------------ */
setSeg("outLang", state.outLang);
setSeg("tone", state.tone);
applyLang();
if (hasCv()) go(2);
else if (store.get("seen", false)) go(1);
else showLanding();
