// Hiring Tracker front end. Plain JavaScript, no build step.
// Flow: landing (every visit) -> 1. CV -> 2. Job -> 3. Results.

const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs";
const PDFJS_WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs";
const MAMMOTH = "https://cdn.jsdelivr.net/npm/mammoth@1.13.1/mammoth.browser.min.js";
const DEMO = Boolean(window.JH_DEMO); // preview build: answers come from built-in samples
// Light or dark follows the device. "?theme=dark" or "?theme=light" forces one (handy for checking both).
{
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced === "dark" || forced === "light") document.documentElement.dataset.theme = forced;
}

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */
const T = {
  en: {
    appName: "Hiring Tracker",
    heroTitle: "Find a job and apply with a letter written for it",
    heroText: "Add your CV once. Search thousands of jobs from many sites, then get a tailored cover letter, stronger CV points and a skills check in English or Arabic.",
    startBtn: "Get started, it's free",
    trust1: "No sign-up", trust2: "Your CV stays on your device", trust3: "English and Arabic",
    eyebrow: "Free job search and application tracker",
    stat1: "job sites", stat2: "company career pages", stat3b: "Free", stat3: "for every job seeker",
    pvTitle: "Frontend Developer", pvSub: "Strong match: React, TypeScript, REST APIs",
    pvText: "Dear Hiring Team, I'm excited to apply for the Frontend Developer role. In my graduation project I built a React and TypeScript dashboard that…",
    how1t: "Add your CV", how1: "Upload a PDF or Word file once, or skip it. It's remembered on this device.",
    how2t: "Find or add a job", how2: "Search jobs that fit you, or paste a job link from LinkedIn, Bayt, Wuzzuf or any site.",
    how3t: "Copy and apply", how3: "Get your letter, CV points and an email ready to send.",
    skipCv: "Skip for now", chooseTitle: "What would you like to do?", chooseSub: "Your CV is ready. Pick one, and you can switch any time.", chooseSubNoCv: "You can add your CV later. Pick one, and you can switch any time.",
    chooseFindT: "Find jobs for me", chooseFind: "Search thousands of jobs from many sites, ranked by how well they fit you.",
    chooseWriteT: "Write an application", chooseWrite: "Already found a job? Paste its link or text and get a cover letter, CV points and an email.",
    chooseNeed: "Needs your CV", chooseCv: "Change my CV", addCvFirst: "Add your CV first so the letter can be written about you.",
    finderCvHint: "Add your CV to rank jobs by your skills and get title suggestions.", addCv: "Add CV",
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
    myApps: "My applications", install: "Install app", status: "Status",
    st_saved: "Saved", st_applied: "Applied", st_interview: "Interview", st_offer: "Offer", st_rejected: "Rejected", st_all: "All",
    tabKeywords: "Keywords", tabMore: "More",
    atsHint: "Many companies scan CVs for these words before a person reads them. Add the missing ones to your CV only where they are true.",
    atsOf: "of the job's keywords are in your CV", kwFound: "In your CV", kwMissing: "Missing from your CV",
    practiceBtn: "Practice questions with answers",
    moreHint: "More things you can write for this job. Each one takes a few seconds.",
    ex_followup: "Follow-up email", ex_followup_d: "Ask about your application a week after applying.",
    ex_thankyou: "Thank-you email", ex_thankyou_d: "Send within a day after your interview.",
    ex_linkedin: "LinkedIn headline and About", ex_linkedin_d: "Profile text aimed at jobs like this one.",
    ex_questions: "Interview practice", ex_questions_d: "Likely questions with answers from your CV.",
    ex_cv: "Tailored CV", ex_cv_d: "Your whole CV reordered and reworded for this job.",
    writing: "Writing…", saved: "Saved in My applications",
    exportCsv: "Export CSV", newApp: "New application", seeAll: "See all",
    emptyTitle: "No applications yet",
    emptyText: "Each application you write is saved here, so you can track where you applied and what happened next.",
    open: "Open", del: "Delete", notes: "Notes", notesPh: "Contact person, salary, next step…",
    stTotal: "Applications", stApplied: "Applied", stInterview: "Interviews", stOffer: "Offers",
    confirmDel: "Tap again to delete", deleted: "Deleted",
    privacyTitle: "Your privacy",
    privacy1: "Your CV, job posts and applications are saved only in this browser, on this device.",
    privacy2: "When you press Write, your CV and the job post are sent to Cloudflare's AI to write the answer. Nothing is stored on our server.",
    privacy3: "Job links are read by our server only to get the job text.",
    privacy4: "You can delete everything at any time.",
    helpTop: "Help", contactTop: "Contact", infoHelp: "Help", infoFaq: "FAQ", infoAbout: "About", infoContact: "Contact and feedback", infoPrivacy: "Privacy", infoTerms: "Terms",
    wipe: "Delete all my data", close: "Close", wiped: "All your data was deleted from this device.",
    confirmWipe: "Tap again to delete everything",
    updated: "Updated",
    findJobs: "Find jobs", finderSub: "Jobs from many open job sites in one search, sorted by how well they match you.",
    findLabel: "Job title or keywords", findPh: "Job title or keywords, e.g. Python developer", search: "Search",
    suggest: "Suggest from my CV", suggesting: "Reading your CV…", worldwideOnly: "Worldwide only",
    searching: "Searching job boards…", jobsFrom: "Jobs from", found: "jobs found, best matches first", fromSites: "from", sitesWord: "sites", alsoOn: "Search the same on:", loadingText: "Loading the full job text…", textFailed: "Couldn't load the full text here. Open the job page to read it.", companySites: "company career pages",
    noJobs: "No jobs found. Try a shorter title, like \"Python\" or \"Frontend\".", noJobsHere: "No jobs found for this place on these sites. Try a nearby city, the country, or the job sites below.", inPlaceN: "in", remoteOpenN: "remote and open to you there", noneInPlace: "These sites have no office jobs in {p} right now, so these are remote jobs open to you there. The links below search jobs in {p}.", jobsFailed: "The job sites didn't answer. Please try again in a minute.",
    oneFailed: "One job site didn't answer, so these results may be incomplete.",
    writeApp: "Write application", saveJob: "Save", savedJob: "Saved", viewJob: "View job", via: "via",
    needCv: "Add your CV first, then I can suggest job titles.", match: "match", worldwide: "Worldwide",
    pickTitle: "Search for:", details: "Details", someFailed: "Not answering right now", jobsFromN: "Jobs from",
    locLabel: "Country or city", locPh: "Country or city (optional)", saveSearch: "Save this search", searchSaved: "Search saved. New jobs will show a badge.",
    savedSearches: "Saved searches:", new: "new",
    fDate: "Date posted", any: "Any", d1: "Past 24 hours", d3: "Past 3 days", d7: "Past week", d30: "Past month",
    fWork: "Workplace", remote: "Remote", hybrid: "Hybrid", onsite: "On-site",
    fType: "Job type", fullTime: "Full-time", partTime: "Part-time", contract: "Contract", internship: "Internship",
    fLevel: "Experience", entry: "Entry level and junior", entryShort: "Entry level", mid: "Mid level", senior: "Senior",
    fWhere: "Open to", anyone: "Any location", fSalary: "Salary", withSalary: "Shows salary",
    fSort: "Sort by", bestMatch: "Best match", newest: "Newest", clear: "Clear",
    showMore: "Show more jobs", noMatchFilters: "No jobs match these filters. Try clearing some.", hiddenByFilters: "hidden by filters",
    matchYou: "match with your skills", jdMissing: "Not in your CV", applyOn: "Apply on site", applyBtn: "Apply", applyJob: "Apply for this job", applyAt: "Opens", aboutJob: "About the job", similar: "Similar jobs",
  },
  ar: {
    appName: "متتبع التوظيف",
    heroTitle: "اعثر على وظيفة وقدّم بخطاب مكتوب لها",
    heroText: "أضف سيرتك الذاتية مرة واحدة، وابحث في آلاف الوظائف من مواقع كثيرة، ثم احصل على خطاب تقديم مناسب ونقاط أقوى لسيرتك ومقارنة للمهارات بالعربية أو الإنجليزية.",
    startBtn: "ابدأ مجاناً",
    trust1: "بدون تسجيل", trust2: "سيرتك تبقى على جهازك", trust3: "عربي وإنجليزي",
    eyebrow: "بحث مجاني عن الوظائف ومتابعة لطلباتك",
    stat1: "مواقع وظائف", stat2: "صفحة توظيف لشركات", stat3b: "مجاناً", stat3: "لكل باحث عن عمل",
    pvTitle: "مطور واجهات أمامية", pvSub: "تطابق قوي: React و TypeScript و REST",
    pvText: "السادة فريق التوظيف، يسعدني التقدم لوظيفة مطور الواجهات الأمامية. في مشروع تخرجي بنيت لوحة تحكم باستخدام React و TypeScript…",
    how1t: "أضف سيرتك", how1: "ارفع ملف PDF أو Word مرة واحدة أو تخطَّ هذه الخطوة، ونحفظه على هذا الجهاز.",
    how2t: "ابحث أو أضف وظيفة", how2: "ابحث عن وظائف تناسبك، أو الصق رابط وظيفة من لينكدإن أو بيت أو وظّف أو أي موقع.",
    skipCv: "تخطَّ الآن", chooseTitle: "ماذا تريد أن تفعل؟", chooseSub: "سيرتك جاهزة. اختر ما تريد، ويمكنك التبديل في أي وقت.", chooseSubNoCv: "يمكنك إضافة سيرتك لاحقاً. اختر ما تريد، ويمكنك التبديل في أي وقت.",
    chooseFindT: "ابحث لي عن وظائف", chooseFind: "ابحث في آلاف الوظائف من مواقع كثيرة، مرتبة حسب مدى مناسبتها لك.",
    chooseWriteT: "اكتب طلب تقديم", chooseWrite: "وجدت وظيفة بالفعل؟ الصق رابطها أو نصها واحصل على خطاب تقديم ونقاط للسيرة ورسالة بريد.",
    chooseNeed: "تحتاج سيرتك", chooseCv: "تغيير سيرتي", addCvFirst: "أضف سيرتك أولاً ليُكتب الخطاب عنك.",
    finderCvHint: "أضف سيرتك لترتيب الوظائف حسب مهاراتك واقتراح مسميات وظيفية.", addCv: "أضف السيرة",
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
    myApps: "طلباتي", install: "ثبّت التطبيق", status: "الحالة",
    st_saved: "محفوظ", st_applied: "تم التقديم", st_interview: "مقابلة", st_offer: "عرض", st_rejected: "مرفوض", st_all: "الكل",
    tabKeywords: "الكلمات المفتاحية", tabMore: "المزيد",
    atsHint: "كثير من الشركات تفحص السير الذاتية بحثاً عن هذه الكلمات قبل أن يقرأها أحد. أضف الناقص منها إلى سيرتك فقط إن كان صحيحاً.",
    atsOf: "من الكلمات المفتاحية للوظيفة موجودة في سيرتك", kwFound: "موجودة في سيرتك", kwMissing: "غير موجودة في سيرتك",
    practiceBtn: "أسئلة تدريبية مع إجابات",
    moreHint: "أشياء أخرى يمكنك كتابتها لهذه الوظيفة. كل واحدة تستغرق ثوانٍ.",
    ex_followup: "رسالة متابعة", ex_followup_d: "اسأل عن طلبك بعد أسبوع من التقديم.",
    ex_thankyou: "رسالة شكر", ex_thankyou_d: "أرسلها خلال يوم من المقابلة.",
    ex_linkedin: "عنوان ونبذة لينكدإن", ex_linkedin_d: "نص لملفك موجّه لوظائف مثل هذه.",
    ex_questions: "تدريب على المقابلة", ex_questions_d: "أسئلة متوقعة مع إجابات من سيرتك.",
    ex_cv: "سيرة ذاتية مخصصة", ex_cv_d: "سيرتك كاملة مرتبة ومعاد صياغتها لهذه الوظيفة.",
    writing: "جارٍ الكتابة…", saved: "حُفظ في طلباتي",
    exportCsv: "تصدير CSV", newApp: "طلب جديد", seeAll: "عرض الكل",
    emptyTitle: "لا توجد طلبات بعد",
    emptyText: "كل طلب تكتبه يُحفظ هنا، لتتابع أين قدّمت وماذا حدث بعد ذلك.",
    open: "فتح", del: "حذف", notes: "ملاحظات", notesPh: "الشخص المسؤول، الراتب، الخطوة التالية…",
    stTotal: "الطلبات", stApplied: "تم التقديم", stInterview: "مقابلات", stOffer: "عروض",
    confirmDel: "اضغط مرة أخرى للحذف", deleted: "تم الحذف",
    privacyTitle: "خصوصيتك",
    privacy1: "سيرتك وإعلانات الوظائف وطلباتك تُحفظ فقط في هذا المتصفح على هذا الجهاز.",
    privacy2: "عند الضغط على «اكتب» تُرسل سيرتك وإعلان الوظيفة إلى الذكاء الاصطناعي في Cloudflare لكتابة النتيجة. لا يُحفظ شيء على خادمنا.",
    privacy3: "يقرأ خادمنا روابط الوظائف فقط للحصول على نص الوظيفة.",
    privacy4: "يمكنك حذف كل شيء في أي وقت.",
    helpTop: "المساعدة", contactTop: "تواصل معنا", infoHelp: "المساعدة", infoFaq: "أسئلة شائعة", infoAbout: "من نحن", infoContact: "تواصل معنا", infoPrivacy: "الخصوصية", infoTerms: "الشروط",
    wipe: "احذف كل بياناتي", close: "إغلاق", wiped: "حُذفت كل بياناتك من هذا الجهاز.",
    confirmWipe: "اضغط مرة أخرى لحذف كل شيء",
    updated: "تم التحديث",
    findJobs: "ابحث عن وظائف", finderSub: "وظائف من مواقع وظائف مفتوحة كثيرة في بحث واحد، مرتبة حسب مدى تطابقها معك.",
    findLabel: "المسمى الوظيفي أو كلمات مفتاحية", findPh: "المسمى الوظيفي أو كلمات، مثل Python developer", search: "بحث",
    suggest: "اقترح من سيرتي", suggesting: "نقرأ سيرتك…", worldwideOnly: "من أي دولة فقط",
    searching: "نبحث في مواقع الوظائف…", jobsFrom: "الوظائف من", found: "وظيفة، الأنسب أولاً", fromSites: "من", sitesWord: "مواقع", alsoOn: "ابحث عن نفس الوظيفة في:", loadingText: "نحمّل نص الوظيفة كاملاً…", textFailed: "تعذّر تحميل النص كاملاً هنا. افتح صفحة الوظيفة لقراءته.", companySites: "صفحات توظيف الشركات",
    noJobs: "لم نجد وظائف. جرّب مسمى أقصر مثل Python أو Frontend.", noJobsHere: "لم نجد وظائف لهذا المكان في هذه المواقع. جرّب مدينة قريبة أو اسم الدولة أو مواقع الوظائف بالأسفل.", inPlaceN: "في", remoteOpenN: "عن بُعد ومتاحة لك من هناك", noneInPlace: "لا توجد في هذه المواقع وظائف في {p} الآن، لذلك هذه وظائف عن بُعد متاحة لك من هناك. الروابط بالأسفل تبحث عن وظائف في {p}.", jobsFailed: "لم تستجب مواقع الوظائف. حاول بعد دقيقة.",
    oneFailed: "أحد مواقع الوظائف لم يستجب، لذلك قد تكون النتائج ناقصة.",
    writeApp: "اكتب طلب التقديم", saveJob: "حفظ", savedJob: "محفوظة", viewJob: "عرض الوظيفة", via: "عبر",
    needCv: "أضف سيرتك أولاً لأقترح عليك مسميات وظيفية.", match: "تطابق", worldwide: "من أي مكان",
    pickTitle: "ابحث عن:", details: "التفاصيل", someFailed: "لا يستجيب الآن", jobsFromN: "الوظائف من",
    locLabel: "الدولة أو المدينة", locPh: "الدولة أو المدينة (اختياري)", saveSearch: "احفظ هذا البحث", searchSaved: "حُفظ البحث. ستظهر علامة عند وجود وظائف جديدة.",
    savedSearches: "عمليات بحث محفوظة:", new: "جديدة",
    fDate: "تاريخ النشر", any: "الكل", d1: "آخر 24 ساعة", d3: "آخر 3 أيام", d7: "آخر أسبوع", d30: "آخر شهر",
    fWork: "مكان العمل", remote: "عن بُعد", hybrid: "هجين", onsite: "من المكتب",
    fType: "نوع الوظيفة", fullTime: "دوام كامل", partTime: "دوام جزئي", contract: "عقد", internship: "تدريب",
    fLevel: "الخبرة", entry: "مبتدئ وحديث التخرج", entryShort: "مبتدئ", mid: "متوسط", senior: "خبير",
    fWhere: "متاحة لـ", anyone: "أي مكان", fSalary: "الراتب", withSalary: "يظهر الراتب",
    fSort: "الترتيب", bestMatch: "الأنسب", newest: "الأحدث", clear: "مسح",
    showMore: "عرض المزيد", noMatchFilters: "لا توجد وظائف تطابق هذه الفلاتر. جرّب إزالة بعضها.", hiddenByFilters: "مخفية بالفلاتر",
    matchYou: "تطابق مع مهاراتك", jdMissing: "غير موجودة في سيرتك", applyOn: "قدّم في الموقع", applyBtn: "قدّم", applyJob: "قدّم على هذه الوظيفة", applyAt: "يفتح", aboutJob: "عن الوظيفة", similar: "وظائف مشابهة",
  },
};

const ERR = {
  job_too_short: "jobShort", cv_too_short: "cvShort", job_too_long: "tooLong", cv_too_long: "tooLong",
  too_large: "tooLong", busy: "busy", ai_error: "aiError", parse_error: "aiError", jobs_failed: "jobsFailed", no_ai: "aiError",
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
  relabelLists();
});
/** Lists built in code (jobs, tracker, the open job, the result's Apply) need redrawing in the new language. */
function relabelLists() {
  if (!$("choose").hidden) $("chooseSub").textContent = t(hasCv() ? "chooseSub" : "chooseSubNoCv");
  if (lastJobs.length) renderJobs();
  if (!$("tracker").hidden) renderTracker();
  if (!$("info").hidden) renderInfo();
  if (state.result && !$("result").hidden) renderResultApply();
  if (openJobRef && $("jobDialog").hasAttribute("open")) openJob(openJobRef);
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
/* Every screen change is a browser history entry, so the Back button on each screen,
   the browser's back button and a phone's back gesture all go to the screen before. */
let curScreen = { v: "landing" };
let restoring = false;
const sameScreen = (a, b) => Boolean(a && b && a.v === b.v && (a.step || 0) === (b.step || 0) && (a.page || "") === (b.page || ""));
function record(s, replace = false) {
  curScreen = s;
  if (restoring) return;
  const now = history.state && history.state.ht;
  if (sameScreen(now, s)) return;
  if (replace && now) { try { history.replaceState({ ht: s, d: history.state.d || 0 }, ""); } catch { /* ignore */ } return; }
  const d = now ? (history.state.d || 0) + 1 : 0;
  try { if (now) history.pushState({ ht: s, d }, ""); else history.replaceState({ ht: s, d: 0 }, ""); } catch { /* ignore */ }
}
function renderScreen(s) {
  restoring = true;
  try {
    if (s.v === "choose") showChoose();
    else if (s.v === "finder") showFinder();
    else if (s.v === "tracker") showTracker();
    else if (s.v === "app") go(s.step || 1);
    else if (s.v === "info") showInfo(s.page);
    else showLanding();
  } finally { restoring = false; }
}
/** The screen to go back to when there is no earlier history entry (for example after a reload). */
function parentOf(s) {
  if (s.v === "app" && s.step === 3) return { v: "app", step: 2 };
  if (s.v === "choose") return { v: "landing" };
  return s.v === "landing" ? null : { v: "choose" };
}
function goBack() {
  if (state.busy) return;
  if (history.state && history.state.ht && history.state.d > 0) { history.back(); return; }
  const to = parentOf(curScreen);
  if (!to) return;
  renderScreen(to);
  try { history.replaceState({ ht: curScreen, d: 0 }, ""); } catch { /* ignore */ }
}
window.addEventListener("popstate", (e) => {
  const open = [...document.querySelectorAll("dialog[open]")];
  const s = e.state && e.state.ht;
  if (open.length || state.busy || !s) {
    // Back while a window is open only closes it; while writing, stay on the screen.
    open.forEach((d) => d.close());
    if (s || open.length || state.busy) { try { history.pushState({ ht: curScreen, d: (e.state && e.state.d || 0) + 1 }, ""); } catch { /* ignore */ } }
    return;
  }
  if (sameScreen(s, curScreen)) return;
  renderScreen(s);
});
document.addEventListener("click", (e) => { if (e.target.closest("[data-back]")) goBack(); });

function showLanding() {
  $("info").hidden = true;
  $("landing").hidden = false;
  $("finderBtn").hidden = true; // one way in from the first page: Get started
  $("choose").hidden = true;
  $("app").hidden = true;
  $("tracker").hidden = true;
  $("finder").hidden = true;
  record({ v: "landing" });
  window.scrollTo(0, 0);
}

function go(step) {
  $("info").hidden = true;
  if (step === 2 && !hasCv()) step = 1;
  if (step === 3 && !state.result && !state.busy && !state.failed) step = hasCv() ? 2 : 1;
  state.step = step;
  $("landing").hidden = true;
  $("choose").hidden = true;
  $("tracker").hidden = true;
  $("finder").hidden = true;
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
  document.querySelectorAll("[data-back]").forEach((b) => { b.disabled = state.busy; });
  record({ v: "app", step });
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (step === 2) setTimeout(() => { if (!$("jobText").value) $("jobText").focus({ preventScroll: true }); }, 50);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b && !b.disabled) go(Number(b.dataset.go));
});
$("startBtn").addEventListener("click", () => { store.set("seen", true); $("finderBtn").hidden = false; if (hasCv()) showChoose(); else go(1); });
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
  showChoose();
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
/** Only absolute http(s) links become buttons; anything else (old data, odd feeds) is dropped. */
function safeHref(u) {
  const v = String(u || "").trim();
  if (!/^https?:\/\//i.test(v)) return "";
  try { const x = new URL(v); return x.protocol === "https:" || x.protocol === "http:" ? x.href : ""; } catch { return ""; }
}
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } }
/** The link to apply for a job from the search: the employer's link, else the job's page on its site. */
function applyLink(job) { return safeHref(job.apply) || safeHref(job.url); }
/** An "Apply ↗" link button that opens in a new tab, or null when there's no usable link. */
function applyButton(href, cls = "btn ghost sm", label = t("applyBtn")) {
  const ok = safeHref(href);
  if (!ok) return null;
  const a = document.createElement("a");
  a.className = cls + " apply-link";
  a.href = ok; a.target = "_blank"; a.rel = "noopener noreferrer";
  a.textContent = `${label} ↗`;
  a.title = `${t("applyAt")} ${hostOf(ok)}`;
  a.addEventListener("click", (e) => e.stopPropagation());
  return a;
}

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
  return { ok: res.ok && data && data.result, data, res };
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
    const { ok, data, res } = await callApi(body);
    if (!ok) throw apiError(res, data, "network");
    state.result = data.result;
    state.resultLang = state.outLang;
    const pending = state.fromAppId && findApp(state.fromAppId);
    if (pending && pending.jobOnly) {
      updateApp(pending.id, { result: state.result, lang: state.resultLang, job: state.job.slice(0, 8000), jobOnly: false, url: safeHref(pending.url) || safeHref($("jobUrl").value) });
      state.currentId = pending.id;
      renderRecent();
    } else {
      state.currentId = saveApp(state.result, state.resultLang, state.job, $("jobUrl").value.trim());
    }
    state.fromAppId = null;
    if (data.partial) toast(t("partial"));
    stopLoading();
    renderResult();
  } catch (err) {
    stopLoading();
    state.failed = true;
    $("genErr").textContent = err.detail !== undefined ? err.message : t("network");
    $("genDetail").textContent = err.detail ? `${t("details")}: ${err.detail}` : (err.detail === undefined ? String(err.message || "") : "");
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
  state.currentId = null;
  go(2);
});

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */
function fill(ul, items, make) {
  ul.replaceChildren(...(items || []).map(make));
}
const li = (text) => { const el = document.createElement("li"); el.textContent = text; return el; };

let lastRendered = null;
function renderResult() {
  const r = state.result;
  if (!r) return;
  const dir = state.resultLang === "ar" ? "rtl" : "ltr";
  if (state.currentId !== lastRendered) { extraKind = null; lastRendered = state.currentId; $("extraText").value = ""; }
  const score = Number.isFinite(r.match_score) ? r.match_score : 0;
  $("ring").style.setProperty("--p", String(score));
  $("score").textContent = String(score);
  const level = score >= 75 ? t("matchHigh") : score >= 50 ? t("matchMid") : t("matchLow");
  $("rTitle").textContent = [r.job_title, r.company].filter(Boolean).join(" · ") || level;
  $("rSummary").textContent = (DEMO ? t("demoNote") + " " : "") + (r.summary || level);
  renderResultApply();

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
  renderKeywords(r);
  renderStatus();
  renderExtras();
  fill($("matched"), r.matched_skills, li);
  fill($("missing"), r.missing_skills, li);
  fill($("tips"), r.interview_tips, li);
  ["letter", "emailSubject", "emailBody", "points", "tips", "rTitle", "rSummary", "matched", "missing", "kwFound", "kwMissing", "extraText"].forEach((id) => { $(id).dir = dir; });
  $("switchLangBtn").textContent = switchLabel();
  showTab("letter");
  $("result").hidden = false;
}

/** The "Apply for this job" button under the result, from the saved application's link. */
function renderResultApply() {
  const app = state.currentId ? findApp(state.currentId) : null;
  const href = safeHref((app && app.url) || $("jobUrl").value);
  const box = $("rApply");
  box.replaceChildren();
  const btn = applyButton(href, "btn primary sm", t("applyJob"));
  if (btn) {
    btn.id = "rApplyLink";
    const host = document.createElement("small");
    host.textContent = hostOf(href);
    box.append(btn, host);
  }
  box.hidden = !btn;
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

function download(name, content, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function wordDoc(name, text) {
  const dir = state.resultLang === "ar" ? "rtl" : "ltr";
  const esc = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paras = text.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const html = `<html><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial,sans-serif;font-size:12pt;line-height:1.5}</style></head><body dir="${dir}">${paras}</body></html>`;
  download(name, new Blob(["\ufeff", html], { type: "application/msword" }));
}

$("dlWord").addEventListener("click", () => {
  const slug = (state.result.company || "cover-letter").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "cover-letter";
  wordDoc(`${slug}-cover-letter.doc`, $("letter").value);
});

/* ------------------------------------------------------------------ */
/* Applications tracker (saved in this browser only)                   */
/* ------------------------------------------------------------------ */
const STATUSES = ["saved", "applied", "interview", "offer", "rejected"];

function loadApps() {
  let apps = store.get("apps", null);
  if (!apps) {
    // Move results saved by the earlier version into the tracker.
    apps = store.get("recent", []).map((r, i) => ({
      id: `m${r.at}${i}`, at: r.at, updatedAt: r.at, lang: r.lang, job: r.job || "", url: "", result: r.result,
      status: "saved", notes: "", extras: {},
    }));
    store.set("apps", apps);
    store.del("recent");
  }
  return Array.isArray(apps) ? apps : [];
}
let apps = loadApps();
const saveApps = () => { store.set("apps", apps.slice(0, 200)); updateCount(); };
const findApp = (id) => apps.find((a) => a.id === id);

function saveApp(result, lang, job, url) {
  const id = `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  apps.unshift({ id, at: Date.now(), updatedAt: Date.now(), lang, job: job.slice(0, 8000), url: /^https?:/i.test(url) ? url : "", result, status: "saved", notes: "", extras: {} });
  saveApps();
  renderRecent();
  return id;
}

function updateApp(id, patch) {
  const a = findApp(id);
  if (!a) return;
  Object.assign(a, patch, { updatedAt: Date.now() });
  if (patch.status === "applied" && !a.appliedAt) a.appliedAt = Date.now();
  saveApps();
}

function updateCount() {
  const n = apps.length;
  $("appCount").textContent = String(n);
  $("appCount").hidden = n === 0;
}

const appTitle = (a) => [a.result?.job_title, a.result?.company].filter(Boolean).join(" · ") || "—";

function ago(ts) {
  const mins = Math.round((Date.now() - ts) / 60000);
  const rtf = new Intl.RelativeTimeFormat(state.ui, { numeric: "auto" });
  if (mins < 1) return t("justNow");
  if (mins < 60) return rtf.format(-mins, "minute");
  if (mins < 1440) return rtf.format(-Math.round(mins / 60), "hour");
  if (mins < 43200) return rtf.format(-Math.round(mins / 1440), "day");
  return new Date(ts).toLocaleDateString(state.ui === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "short" });
}

function openApp(id) {
  const a = findApp(id);
  if (!a) return;
  if (a.jobOnly) {
    useJob(a.job, a.url, a.id);
    return;
  }
  state.result = a.result;
  state.resultLang = a.lang;
  state.currentId = a.id;
  state.failed = false;
  $("jobText").value = state.job = a.job || "";
  $("jobUrl").value = a.url || "";
  updateJobCount();
  go(3);
  $("loading").hidden = true;
  $("failed").hidden = true;
  renderResult();
}

function renderRecent() {
  const list = apps.slice(0, 3);
  $("recentWrap").hidden = list.length === 0;
  $("recentList").replaceChildren(...list.map((item) => {
    const row = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    const title = document.createElement("span");
    const tt = document.createElement("bdi");
    tt.textContent = appTitle(item);
    title.append(tt);
    const meta = document.createElement("small");
    const sc = document.createElement("span");
    sc.className = "sc";
    sc.textContent = Number.isFinite(item.result?.match_score) ? `${item.result.match_score}%` : "";
    meta.append(sc, " · ", t("st_" + item.status), " · ", ago(item.at));
    b.append(title, meta);
    b.addEventListener("click", () => openApp(item.id));
    row.appendChild(b);
    return row;
  }));
}

function statusSelect(value, onChange) {
  const sel = document.createElement("select");
  sel.className = "status-select";
  sel.setAttribute("aria-label", t("status"));
  STATUSES.forEach((st) => {
    const o = document.createElement("option");
    o.value = st;
    o.textContent = t("st_" + st);
    sel.appendChild(o);
  });
  sel.value = value;
  sel.addEventListener("change", () => onChange(sel.value));
  return sel;
}

function renderStatus() {
  const a = findApp(state.currentId);
  const sel = $("rStatus");
  sel.replaceChildren(...STATUSES.map((st) => { const o = document.createElement("option"); o.value = st; o.textContent = t("st_" + st); return o; }));
  sel.value = a ? a.status : "saved";
  sel.disabled = !a;
}
$("rStatus").addEventListener("change", (e) => { if (state.currentId) { updateApp(state.currentId, { status: e.target.value }); toast(t("updated")); renderRecent(); } });

let filter = "all";
/** After the CV (or skipping it): one screen to pick finding jobs or writing an application. */
function showChoose() {
  if (state.busy) return;
  $("info").hidden = true;
  store.set("seen", true);
  $("landing").hidden = true;
  $("app").hidden = true;
  $("tracker").hidden = true;
  $("finder").hidden = true;
  $("choose").hidden = false;
  $("chooseSub").textContent = t(hasCv() ? "chooseSub" : "chooseSubNoCv");
  $("chooseNeed").hidden = hasCv();
  $("finderBtn").hidden = false;
  record({ v: "choose" });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$("chooseFind").addEventListener("click", showFinder);
$("chooseWrite").addEventListener("click", () => {
  if (hasCv()) { go(2); return; }
  go(1);
  showErr("cvErr", t("addCvFirst"));
});
$("chooseCvBtn").addEventListener("click", () => go(1));
$("skipCvBtn").addEventListener("click", () => { showErr("cvErr", ""); $("cvTextWrap").hidden = true; showChoose(); });
$("jobBackBtn").addEventListener("click", showChoose);

function showTracker() {
  if (state.busy) return;
  $("info").hidden = true;
  $("landing").hidden = true;
  $("choose").hidden = true;
  $("app").hidden = true;
  $("finder").hidden = true;
  $("tracker").hidden = false;
  renderTracker();
  record({ v: "tracker" });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderTracker() {
  const count = (st) => apps.filter((a) => a.status === st).length;
  const statDefs = [
    ["stTotal", apps.length],
    ["stApplied", apps.filter((a) => a.status !== "saved").length],
    ["stInterview", count("interview") + count("offer")],
    ["stOffer", count("offer")],
  ];
  $("stats").replaceChildren(...statDefs.map(([k, n]) => {
    const d = document.createElement("div");
    d.className = "stat";
    const b = document.createElement("b"); b.textContent = String(n);
    const sp = document.createElement("span"); sp.textContent = t(k);
    d.append(b, sp);
    return d;
  }));
  $("filters").replaceChildren(...["all", ...STATUSES].map((st) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(filter === st));
    b.textContent = t("st_" + st);
    const sm = document.createElement("small");
    sm.textContent = String(st === "all" ? apps.length : count(st));
    b.appendChild(sm);
    b.addEventListener("click", () => { filter = st; renderTracker(); });
    return b;
  }));
  const shown = apps.filter((a) => filter === "all" || a.status === filter);
  $("appEmpty").hidden = apps.length > 0;
  $("filters").hidden = $("stats").hidden = apps.length === 0;
  $("exportBtn").hidden = apps.length === 0;
  $("appList").replaceChildren(...shown.map((a) => {
    const li = document.createElement("li");
    li.className = "app-card";
    const top = document.createElement("div");
    top.className = "app-top";
    const score = document.createElement("div");
    score.className = "app-score";
    score.textContent = Number.isFinite(a.result?.match_score) ? `${a.result.match_score}%` : "–";
    const info = document.createElement("div");
    info.className = "app-info";
    const b = document.createElement("b");
    // <bdi> keeps an English title in the right word order on an Arabic page,
    // while the line itself stays aligned with the rest of the page.
    const bt = document.createElement("bdi");
    bt.textContent = appTitle(a);
    b.append(bt);
    const sm = document.createElement("small");
    const dot = document.createElement("span");
    dot.className = `dot s-${a.status}`;
    sm.append(dot, t("st_" + a.status), " · ", ago(a.updatedAt || a.at));
    info.append(b, sm);
    top.append(score, info);

    const row = document.createElement("div");
    row.className = "app-row";
    const sel = statusSelect(a.status, (v) => { updateApp(a.id, { status: v }); renderTracker(); renderRecent(); });
    const grow = document.createElement("span");
    grow.className = "grow";
    const openB = document.createElement("button");
    openB.type = "button"; openB.className = "btn ghost sm"; openB.textContent = t("open");
    openB.addEventListener("click", () => openApp(a.id));
    const delB = document.createElement("button");
    delB.type = "button"; delB.className = "btn ghost sm"; delB.textContent = t("del");
    armConfirm(delB, t("confirmDel"), () => {
      apps = apps.filter((x) => x.id !== a.id);
      saveApps();
      renderTracker();
      renderRecent();
      toast(t("deleted"));
    });
    row.append(sel, grow, openB, delB);
    const link = applyButton(a.url);
    if (link) row.insertBefore(link, grow);

    const det = document.createElement("details");
    const sum = document.createElement("summary");
    sum.textContent = t("notes") + (a.notes ? ` · ${a.notes.slice(0, 40)}${a.notes.length > 40 ? "…" : ""}` : "");
    const ta = document.createElement("textarea");
    ta.value = a.notes || "";
    ta.placeholder = t("notesPh");
    ta.rows = 3;
    ta.addEventListener("change", () => { updateApp(a.id, { notes: ta.value }); });
    det.append(sum, ta);
    li.append(top, row, det);
    return li;
  }));
}

$("trackerBtn").addEventListener("click", showTracker);
$("seeAllBtn").addEventListener("click", showTracker);
const startNew = () => {
  $("jobText").value = state.job = "";
  $("jobUrl").value = "";
  linkNote("");
  updateJobCount();
  state.result = null;
  state.currentId = null;
  state.fromAppId = null;
  go(hasCv() ? 2 : 1);
};
$("trackerNewBtn").addEventListener("click", startNew);
$("emptyNewBtn").addEventListener("click", startNew);

$("exportBtn").addEventListener("click", () => {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [["Job title", "Company", "Match %", "Status", "Created", "Applied", "Link", "Notes"]];
  apps.forEach((a) => rows.push([
    a.result?.job_title, a.result?.company, a.result?.match_score, a.status,
    new Date(a.at).toISOString().slice(0, 10), a.appliedAt ? new Date(a.appliedAt).toISOString().slice(0, 10) : "", a.url, a.notes,
  ]));
  download("job-applications.csv", "\ufeff" + rows.map((r) => r.map(esc).join(",")).join("\r\n"), "text/csv;charset=utf-8");
});

/* ------------------------------------------------------------------ */
/* Find jobs                                                            */
/* ------------------------------------------------------------------ */
const PAGE = 20;
let lastJobs = [];
let shownCount = PAGE;
let lastQuery = { q: "", loc: "" };
let newIds = new Set();
const FILTERS = ["fDate", "fWork", "fType", "fLevel", "fWhere", "fSalary", "fSort"];

async function renderAttribution() {
  const seen = new Set();
  const sites = (await getSites()).filter((x) => x.id && x.name && !seen.has(x.name) && seen.add(x.name));
  if (!sites.length) return;
  const p = $("attrib");
  const lead = document.createElement("span");
  lead.textContent = t("jobsFrom") + " ";
  const links = sites.flatMap((x, i) => {
    const a = document.createElement("a");
    a.href = x.home; a.target = "_blank"; a.rel = "noopener"; a.textContent = x.name;
    return i ? [" · ", a] : [a];
  });
  p.replaceChildren(lead, ...links);
}

function showFinder() {
  if (state.busy) return;
  $("info").hidden = true;
  renderAttribution();
  $("landing").hidden = true;
  $("choose").hidden = true;
  $("app").hidden = true;
  $("tracker").hidden = true;
  $("finder").hidden = false;
  $("finderCvHint").hidden = hasCv();
  record({ v: "finder" });
  const prof = profileForCv();
  if (prof && !$("titleChips").childElementCount) renderTitleChips(prof.titles);
  if (!$("findQ").value && prof) $("findQ").value = prof.titles[0] || "";
  renderSavedSearches();
  checkSavedSearches();
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (!lastJobs.length) $("findQ").focus({ preventScroll: true });
}

function cvKey(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return String(h);
}
function profileForCv() {
  const p = store.get("profile", null);
  return p && state.cv && p.key === cvKey(state.cv.text) ? p : null;
}

function renderTitleChips(titles) {
  const box = $("titleChips");
  const label = document.createElement("span");
  label.className = "hint";
  label.dataset.t = "pickTitle"; // re-translated when the language changes
  label.textContent = t("pickTitle");
  box.replaceChildren(label, ...titles.map((title) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = title;
    b.addEventListener("click", () => { $("findQ").value = title; findJobs(); });
    return b;
  }));
  box.hidden = titles.length === 0;
}

$("suggestBtn").addEventListener("click", async () => {
  showErr("findErr", "");
  if (!hasCv()) { showErr("findErr", t("needCv")); return; }
  const cached = profileForCv();
  if (cached) { renderTitleChips(cached.titles); $("findQ").value = cached.titles[0]; findJobs(); return; }
  const btn = $("suggestBtn");
  btn.disabled = true;
  btn.textContent = t("suggesting");
  try {
    let data;
    if (DEMO) {
      await new Promise((r) => setTimeout(r, 1000));
      data = { titles: ["Backend Developer", "Python Developer", "Software Engineer"], skills: ["Python", "FastAPI", "PostgreSQL", "Git", "REST APIs"] };
    } else {
      const res = await fetch("/api/cv-profile", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ cv: state.cv.text }) });
      data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.titles) throw apiError(res, data, "aiError");
    }
    store.set("profile", { key: cvKey(state.cv.text), titles: data.titles, skills: data.skills || [] });
    renderTitleChips(data.titles);
    $("findQ").value = data.titles[0];
    findJobs();
  } catch (err) {
    showErr("findErr", withDetail(err));
  } finally {
    btn.disabled = false;
    btn.textContent = t("suggest");
  }
});

$("findForm").addEventListener("submit", (e) => { e.preventDefault(); findJobs(); });
// A changed place needs a new search (the job sites are asked per place), so run it as soon as
// the box loses focus, instead of leaving results for the old place on screen.
$("findLoc").addEventListener("change", () => {
  // Wait a moment: pressing Enter also submits the form, which already starts the search.
  setTimeout(() => {
    if (lastQuery.q && $("findLoc").value.trim() !== lastQuery.loc && $("findQ").value.trim().length >= 2) findJobs();
  }, 0);
});

/* Filters (applied in the browser, so changing them is instant and costs nothing) */
function readFilters() {
  return Object.fromEntries(FILTERS.map((id) => [id, $(id).value]));
}
function setFilters(f = {}) {
  FILTERS.forEach((id) => { $(id).value = f[id] ?? (id === "fSort" ? "match" : ""); });
  markFilters();
}
function markFilters() {
  FILTERS.forEach((id) => $(id).classList.toggle("set", id !== "fSort" && Boolean($(id).value)));
}
FILTERS.forEach((id) => $(id).addEventListener("change", () => {
  store.set("filters", readFilters());
  markFilters();
  shownCount = PAGE;
  renderJobs();
}));
$("clearFilters").addEventListener("click", () => { setFilters({}); store.set("filters", readFilters()); shownCount = PAGE; renderJobs(); });
{
  const saved = store.get("filters", null);
  if (saved) setFilters(saved);
  else if (store.get("worldwide", false)) setFilters({ fWhere: "worldwide" }); // setting from the earlier version
}

function applyFilters(jobs) {
  const f = readFilters();
  const days = Number(f.fDate || 0);
  const since = days ? Date.now() - days * 86400000 : 0;
  const out = jobs.filter((j) =>
    (!since || (j.posted && j.posted >= since)) &&
    (!f.fWork || (j.workplace || "remote") === f.fWork) &&
    (!f.fType || j.type === f.fType) &&
    (!f.fLevel || j.level === f.fLevel) &&
    (!f.fWhere || j.worldwide) &&
    (!f.fSalary || Boolean(j.salary)));
  // With a place typed, jobs in that place come before remote ones, then by match or date.
  const here = (j) => (j.place === "remote" ? 1 : 0);
  if (f.fSort === "date") out.sort((a, b) => here(a) - here(b) || (b.posted || 0) - (a.posted || 0));
  else out.sort((a, b) => here(a) - here(b) || b.match - a.match || (b.posted || 0) - (a.posted || 0));
  return out;
}

let siteList = null;
async function getSites() {
  if (siteList) return siteList;
  if (DEMO) return (siteList = [["remotive", "Remotive", "https://remotive.com"], ["himalayas", "Himalayas", "https://himalayas.app"], ["jobicy", "Jobicy", "https://jobicy.com"], ["remoteok", "Remote OK", "https://remoteok.com"], ["arbeitnow", "Arbeitnow", "https://www.arbeitnow.com"], ["hn", "Hacker News", "https://news.ycombinator.com"], ["greenhouse:0", "Greenhouse", "https://www.greenhouse.com"], ["lever:0", "Lever", "https://www.lever.co"], ["ashby:0", "Ashby", "https://www.ashbyhq.com"], ["workable:0", "Workable", "https://www.workable.com"]].map(([id, name, home]) => ({ id, name, home })));
  try {
    const res = await fetch("/api/sources");
    const data = await res.json();
    if (Array.isArray(data.sources) && data.sources.length) siteList = data.sources;
  } catch { /* fall back below */ }
  return siteList || [{ id: "", name: "", home: "" }]; // "" = ask the server to search all sites at once
}

const dedupeKey = (j) => norm(`${j.title} ${j.company}`);
function mergeJobs(into, more) {
  const byKey = new Map(into.map((j) => [dedupeKey(j), j]));
  for (const j of more) {
    const k = dedupeKey(j);
    const had = byKey.get(k);
    if (!had || j.match > had.match) byKey.set(k, j);
  }
  return [...byKey.values()];
}

/**
 * Asks every job site in its own request, in parallel, and calls onUpdate as each one answers,
 * so results appear quickly and one slow or failing site never holds up the rest.
 */
async function fetchJobs(q, loc, onUpdate = () => {}) {
  if (DEMO) {
    await new Promise((r) => setTimeout(r, 900));
    const d = demoJobs();
    onUpdate(d.jobs, 1, 1, []);
    return d;
  }
  const skills = profileForCv()?.skills || [];
  const sites = await getSites();
  let jobs = [];
  const failed = [];
  let done = 0;
  // At most 8 requests at a time: there are many sites and company-board parts.
  const queue = [...sites];
  const worker = async () => { while (queue.length) await one(queue.shift()); };
  const one = async (site) => {
    try {
      const params = new URLSearchParams({ q, skills: skills.join(","), location: loc });
      if (site.id) params.set("source", site.id);
      const res = await fetch("/api/jobs?" + params.toString());
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !Array.isArray(data.jobs)) throw apiError(res, data, "jobsFailed");
      jobs = mergeJobs(jobs, data.jobs);
      if (data.place !== undefined) lastPlace = data.place;
      (data.failed || []).forEach((f) => failed.push(f));
    } catch (err) {
      failed.push(site.id || "all");
      console.error("Job site failed", site.id, err.message, err.detail);
    } finally {
      done++;
      onUpdate(jobs, done, sites.length, failed);
    }
  };
  await Promise.all(Array.from({ length: Math.min(8, sites.length) }, worker));
  if (!jobs.length && failed.length === sites.length) {
    const err = new Error(t("jobsFailed"));
    err.detail = failed.join(", ");
    throw err;
  }
  return { jobs, failed };
}

async function findJobs(opts = {}) {
  const q = $("findQ").value.trim();
  const loc = $("findLoc").value.trim();
  showErr("findErr", "");
  if (q.length < 2) { $("findQ").focus(); return; }
  $("findLoading").hidden = false;
  $("findInfo").hidden = true;
  $("moreJobs").hidden = true;
  $("jobList").replaceChildren();
  $("findBtn").disabled = true;
  lastJobs = [];
  lastFailed = [];
  lastPlace = null;
  lastQuery = { q, loc };
  shownCount = PAGE;
  const ss = findSavedSearch(q, loc);
  const seenBefore = ss && ss.seen && ss.seen.length ? new Set(ss.seen) : null;
  newIds = new Set();
  const progress = $("findLoading").querySelector("p");
  try {
    const data = await fetchJobs(q, loc, (jobs, done, total, failed) => {
      lastJobs = jobs;
      lastFailed = failed;
      if (seenBefore) jobs.forEach((j) => { if (!seenBefore.has(j.id)) newIds.add(j.id); });
      progress.textContent = `${t("searching")} ${done}/${total}`;
      if (jobs.length) {
        $("filterBar").hidden = false;
        renderJobs();
      }
    });
    lastJobs = data.jobs;
    lastFailed = data.failed;
    $("filterBar").hidden = false;
    $("saveSearchBtn").hidden = false;
    if (ss) {
      updateSavedSearch(ss.id, { seen: lastJobs.map((j) => j.id).slice(0, 600), lastRun: Date.now(), newCount: 0 });
      renderSavedSearches();
    }
    renderJobs();
  } catch (err) {
    showErr("findErr", withDetail(err));
  } finally {
    $("findLoading").hidden = true;
    progress.textContent = t("searching");
    $("findBtn").disabled = false;
  }
}
let lastFailed = [];
let lastPlace = null;

const SOURCE_NAMES = { remotive: "Remotive", himalayas: "Himalayas", jobicy: "Jobicy", jooble: "Jooble", remoteok: "Remote OK", arbeitnow: "Arbeitnow", hn: "Hacker News", workingnomads: "Working Nomads", remotefirst: "Remote First Jobs", smartrecruiters: "SmartRecruiters", adzuna: "Adzuna", jsearch: "Google for Jobs", greenhouse: "Greenhouse", lever: "Lever", ashby: "Ashby", workable: "Workable", all: "all sites" };
/** "greenhouse:3" -> "Greenhouse". */
const sourceName = (id) => SOURCE_NAMES[String(id).split(":")[0]] || String(id).split(":")[0];
/** What a card says it came from, e.g. "LinkedIn (Google for Jobs)" or "Stripe careers (Greenhouse)". */
function viaName(job) {
  if (job.source === "jsearch" && job.publisher) return `${job.publisher} · Google for Jobs`;
  return sourceName(job.source);
}
const workLabel = (w) => t(w === "onsite" ? "onsite" : w === "hybrid" ? "hybrid" : "remote");
const typeLabel = (x) => ({ "full-time": t("fullTime"), "part-time": t("partTime"), contract: t("contract"), internship: t("internship") })[x] || "";
const levelLabel = (x) => ({ entry: t("entryShort"), mid: t("mid"), senior: t("senior") })[x] || "";

function jobMetaParts(job) {
  return [job.company, job.worldwide ? t("worldwide") : job.location, workLabel(job.workplace), typeLabel(job.type), levelLabel(job.level), job.salary, job.posted ? ago(job.posted) : ""].filter(Boolean);
}

/** Links that open the same search on big job sites we can't search from here (no open API). */
const ELSEWHERE = [
  ["LinkedIn", (q, l) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}${l ? "&location=" + encodeURIComponent(l) : ""}`],
  ["Indeed", (q, l) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}${l ? "&l=" + encodeURIComponent(l) : ""}`],
  ["Google Jobs", (q, l) => `https://www.google.com/search?q=${encodeURIComponent(`${q} jobs ${l}`.trim())}&ibp=htl;jobs`],
  ["Glassdoor", (q) => `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodeURIComponent(q)}`],
  // Wuzzuf is for Egypt: filter by the city or the country when the place is in Egypt.
  ["Wuzzuf", (q, l, p) => `https://wuzzuf.net/search/jobs/?q=${encodeURIComponent(q)}${p && p.key === "egypt" ? (p.city ? "&filters%5Bcity%5D%5B0%5D=" + encodeURIComponent(p.city) : "&filters%5Bcountry%5D%5B0%5D=Egypt") : ""}`],
  ["Bayt", (q) => `https://www.bayt.com/en/international/jobs/${slugify(q)}-jobs/`],
  ["Naukrigulf", (q, l, p) => `https://www.naukrigulf.com/${slugify(q)}-jobs${p ? "-in-" + slugify(p.city || p.country) : ""}`],
];
function slugify(q) { return String(q).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "jobs"; }
function renderElsewhere() {
  const { q, loc } = lastQuery;
  // A known place goes to other sites in English ("Cairo, Egypt"), even when typed in Arabic.
  const where = lastPlace ? [lastPlace.city, lastPlace.country].filter(Boolean).join(", ") : loc;
  const box = $("elsewhere");
  if (!q) { box.hidden = true; return; }
  const links = ELSEWHERE.map(([name, mk]) => {
    const a = document.createElement("a");
    a.className = "chip-link";
    a.href = mk(q, where, lastPlace); a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = `${name} ↗`;
    return a;
  });
  const lead = document.createElement("span");
  lead.textContent = t("alsoOn");
  box.replaceChildren(lead, ...links);
  box.hidden = false;
}

function renderJobs() {
  const jobs = applyFilters(lastJobs);
  const info = $("findInfo");
  info.hidden = false;
  if (!lastJobs.length) info.textContent = t(lastQuery.loc ? "noJobsHere" : "noJobs");
  else if (!jobs.length) info.textContent = t("noMatchFilters");
  else {
    const sites = new Set(lastJobs.map((j) => j.source)).size;
    const failedNames = [...new Set(lastFailed.map(sourceName))];
    const nHere = lastQuery.loc ? jobs.filter((j) => j.place !== "remote").length : 0;
    const place = "\u2068" + lastQuery.loc + "\u2069";
    const placePart = lastQuery.loc && nHere ? ` (${nHere} ${t("inPlaceN")} ${place}` + (jobs.length > nHere ? `, ${jobs.length - nHere} ${t("remoteOpenN")})` : ")") : "";
    const nonePart = lastQuery.loc && !nHere ? " · " + t("noneInPlace").replaceAll("{p}", place) : "";
    info.textContent = `${jobs.length} ${t("found")}` + placePart + (sites > 1 ? ` · ${t("fromSites")} ${sites} ${t("sitesWord")}` : "") + (jobs.length < lastJobs.length ? ` (${lastJobs.length - jobs.length} ${t("hiddenByFilters")})` : "") + (failedNames.length ? ` · ${t("someFailed")}: ${failedNames.join(", ")}` : "") + nonePart;
  }
  renderElsewhere();
  const savedUrls = new Set(apps.map((a) => a.url).filter(Boolean));
  $("jobList").replaceChildren(...jobs.slice(0, shownCount).map((job) => jobCard(job, savedUrls)));
  $("moreJobs").hidden = jobs.length <= shownCount;
}
$("moreJobs").addEventListener("click", () => { shownCount += PAGE; renderJobs(); });

function jobCard(job, savedUrls) {
  const li = document.createElement("li");
  li.className = "job-card";
  li.tabIndex = 0;
  li.setAttribute("role", "button");
  li.setAttribute("aria-label", `${job.title}, ${job.company}`);
  const top = document.createElement("div");
  top.className = "job-top";
  const info = document.createElement("div");
  info.className = "app-info";
  const b = document.createElement("b");
  b.textContent = job.title;
  if (newIds.has(job.id)) { const n = document.createElement("span"); n.className = "tag-new"; n.textContent = t("new"); b.appendChild(n); }
  const meta = document.createElement("div");
  meta.className = "job-meta";
  jobMetaParts(job).forEach((x) => { const sp = document.createElement("span"); sp.textContent = x; meta.appendChild(sp); });
  info.append(b, meta);
  const chip = document.createElement("span");
  chip.className = "match-chip" + (job.match >= 60 ? " hi" : "");
  chip.textContent = `${job.match}% ${t("match")}`;
  top.append(info, chip);
  const ex = document.createElement("p");
  ex.className = "job-ex";
  ex.textContent = job.excerpt;
  const actions = document.createElement("div");
  actions.className = "job-actions";
  const write = document.createElement("button");
  write.type = "button";
  write.className = "btn primary sm";
  write.textContent = t("writeApp");
  write.addEventListener("click", (e) => { e.stopPropagation(); writeFromJob(job); });
  const save = saveButton(job, savedUrls);
  const apply = applyButton(applyLink(job));
  const via = document.createElement("span");
  via.className = "via";
  const src = document.createElement("a");
  src.href = safeHref(job.url) || applyLink(job);
  src.target = "_blank";
  src.rel = "noopener noreferrer";
  src.textContent = viaName(job);
  src.addEventListener("click", (e) => e.stopPropagation());
  if (job.source === "adzuna") {
    // Adzuna's terms: each advert carries the word Adzuna, at least 116 x 23 px, linking to Adzuna.
    src.href = "https://www.adzuna.co.uk";
    src.className = "adzuna-badge";
    src.textContent = "Jobs by Adzuna";
    via.append(src);
  } else via.append(t("via") + " ", src);
  actions.append(...[write, apply, save, via].filter(Boolean));
  li.append(top, ex, actions);
  li.addEventListener("click", () => openJob(job));
  li.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === li) { e.preventDefault(); openJob(job); } });
  return li;
}

function saveButton(job, savedUrls = new Set(apps.map((a) => a.url).filter(Boolean))) {
  const save = document.createElement("button");
  save.type = "button";
  save.className = "btn ghost sm";
  const already = savedUrls.has(job.apply) || savedUrls.has(job.url);
  save.textContent = already ? t("savedJob") : t("saveJob");
  save.disabled = already;
  save.addEventListener("click", (e) => {
    e.stopPropagation();
    saveJobOnly(job);
    save.textContent = t("savedJob");
    save.disabled = true;
    toast(t("saved"));
  });
  return save;
}

/* Job details */
let openJobRef = null;
function openJob(job) {
  openJobRef = job;
  $("jdTitle").textContent = job.title;
  $("jdCompany").textContent = job.company;
  $("jdMeta").replaceChildren(...jobMetaParts(job).slice(1).map((x) => { const sp = document.createElement("span"); sp.className = "pill-sm"; sp.textContent = x; return sp; }));
  $("jdScore").textContent = `${job.match}%`;
  $("jdBar").style.width = `${job.match}%`;
  const skills = profileForCv()?.skills || [];
  const body = " " + norm([job.title, (job.tags || []).join(" "), job.text].join(" ")) + " ";
  const have = skills.filter((sk) => keywordInCv(sk, body));
  // Skills the job mentions that the CV doesn't: words from the job's tags not in the CV.
  const cvNorm = " " + norm(state.cv?.text || "") + " ";
  const miss = [...new Set((job.tags || []).filter((tg) => tg.length <= 30 && !keywordInCv(tg, cvNorm)))].slice(0, 8);
  $("jdSkills").hidden = !skills.length && !miss.length;
  fill($("jdHave"), have, li);
  fill($("jdMiss"), miss, li);
  const link = applyLink(job);
  $("jdApply").hidden = !link;
  if (link) { $("jdApply").href = link; $("jdApply").title = `${t("applyAt")} ${hostOf(link)}`; }
  $("jdSource").href = safeHref(job.url) || link;
  $("jdSource").textContent = viaName(job);
  $("jdText").textContent = job.text || job.excerpt || "";
  if (needsText(job)) {
    $("jdText").textContent = t("loadingText");
    loadFullText(job).then((ok) => { if (openJobRef === job) $("jdText").textContent = ok ? job.text : t("textFailed"); });
  }
  const old = $("jdSave");
  const fresh = saveButton(job);
  fresh.id = "jdSave";
  old.replaceWith(fresh);
  // Similar jobs: share words in the title with this one.
  const words = new Set(norm(job.title).split(" ").filter((w) => w.length > 2 && !["junior", "senior", "remote", "the", "and"].includes(w)));
  const similar = lastJobs
    .filter((j) => j.id !== job.id)
    .map((j) => ({ j, n: norm(j.title).split(" ").filter((w) => words.has(w)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || b.j.match - a.j.match)
    .slice(0, 5)
    .map((x) => x.j);
  $("jdSimilarWrap").hidden = similar.length === 0;
  $("jdSimilar").replaceChildren(...similar.map((j) => {
    const item = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    const name = document.createElement("span");
    name.textContent = `${j.title} · ${j.company}`;
    const m = document.createElement("small");
    m.textContent = `${j.match}%`;
    btn.append(name, m);
    btn.addEventListener("click", () => { openJob(j); $("jobDialog").scrollTop = 0; });
    item.appendChild(btn);
    return item;
  }));
  const dlg = $("jobDialog");
  if (!dlg.open) { try { dlg.showModal(); } catch { dlg.setAttribute("open", ""); } }
}
$("jdClose").addEventListener("click", () => $("jobDialog").close());
$("jdWrite").addEventListener("click", () => {
  if (!openJobRef) return;
  $("jobDialog").close();
  writeFromJob(openJobRef);
});
$("jobDialog").addEventListener("click", (e) => { if (e.target === $("jobDialog")) $("jobDialog").close(); });

/* Saved searches */
const searchKey = (q, loc) => `${q.toLowerCase().trim()}|${loc.toLowerCase().trim()}`;
const findSavedSearch = (q, loc) => store.get("searches", []).find((x) => x.key === searchKey(q, loc));
function updateSavedSearch(id, patch) {
  const list = store.get("searches", []);
  const s = list.find((x) => x.id === id);
  if (s) Object.assign(s, patch);
  store.set("searches", list);
}

$("saveSearchBtn").addEventListener("click", () => {
  const { q, loc } = lastQuery;
  if (!q) return;
  const list = store.get("searches", []);
  if (!list.some((x) => x.key === searchKey(q, loc))) {
    list.unshift({ id: `s${Date.now().toString(36)}`, key: searchKey(q, loc), q, loc, filters: readFilters(), seen: lastJobs.map((j) => j.id).slice(0, 400), lastRun: Date.now(), newCount: 0 });
    store.set("searches", list.slice(0, 8));
  }
  renderSavedSearches();
  toast(t("searchSaved"));
});

function renderSavedSearches() {
  const list = store.get("searches", []);
  const box = $("savedSearches");
  box.hidden = list.length === 0;
  const label = document.createElement("span");
  label.className = "hint";
  label.dataset.t = "savedSearches";
  label.textContent = t("savedSearches");
  box.replaceChildren(label, ...list.map((s) => {
    const wrap = document.createElement("span");
    wrap.className = "ss";
    const run = document.createElement("button");
    run.type = "button";
    run.textContent = s.loc ? `${s.q} · ${s.loc}` : s.q;
    if (s.newCount) { const n = document.createElement("span"); n.className = "new"; n.textContent = `${s.newCount} ${t("new")}`; run.appendChild(n); }
    run.addEventListener("click", () => {
      $("findQ").value = s.q;
      $("findLoc").value = s.loc || "";
      if (s.filters) { setFilters(s.filters); store.set("filters", readFilters()); }
      findJobs();
    });
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "✕";
    del.setAttribute("aria-label", t("del"));
    del.addEventListener("click", () => { store.set("searches", store.get("searches", []).filter((x) => x.id !== s.id)); renderSavedSearches(); });
    wrap.append(run, del);
    return wrap;
  }));
}

let checkedSaved = false;
/** Once per visit: count new jobs for each saved search (the server caches searches, so this is cheap). */
async function checkSavedSearches() {
  if (checkedSaved || DEMO) return;
  checkedSaved = true;
  for (const s of store.get("searches", []).slice(0, 5)) {
    try {
      const data = await fetchJobs(s.q, s.loc || "");
      const seen = new Set(s.seen || []);
      const fresh = data.jobs.filter((j) => !seen.has(j.id)).length;
      updateSavedSearch(s.id, { newCount: fresh });
      renderSavedSearches();
    } catch { /* try again next visit */ }
  }
}

const jobText = (job) => [[job.title, job.company].filter(Boolean).join(" · "), job.location ? `Location: ${job.location}` : "", job.salary ? `Salary: ${job.salary}` : "", job.text].filter(Boolean).join("\n\n");

function saveJobOnly(job) {
  const id = `j${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  apps.unshift({
    id, at: Date.now(), updatedAt: Date.now(), lang: state.ui, job: jobText(job).slice(0, 8000), url: applyLink(job),
    result: { job_title: job.title, company: job.company, match_score: job.match }, status: "saved", notes: "", extras: {}, jobOnly: true, source: job.source,
  });
  saveApps();
  renderRecent();
}

/** Company-board jobs from Greenhouse and Workable come with only a title; the text loads on demand. */
const needsText = (job) => Boolean(job.detail && !job.text);
async function loadFullText(job) {
  if (!needsText(job)) return true;
  try {
    const p = new URLSearchParams({ kind: job.detail.kind, board: job.detail.board, id: job.detail.id });
    const res = await fetch("/api/job-detail?" + p.toString());
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || !data.text) return false;
    job.text = data.text;
    return true;
  } catch {
    return false;
  }
}

/** Start writing for a job from the search. If it's already saved, the application fills that saved entry. */
async function writeFromJob(job) {
  const link = applyLink(job);
  if (needsText(job)) {
    toast(t("loadingText"));
    const ok = await loadFullText(job);
    if (!ok && link) {
      // Fall back to reading the job page itself, as when someone pastes a link.
      const saved = apps.find((a) => a.jobOnly && a.url === link);
      useJob("", link, saved ? saved.id : null);
      loadJobLink(link);
      return;
    }
  }
  const saved = link ? apps.find((a) => a.jobOnly && a.url === link) : null;
  useJob(jobText(job), link, saved ? saved.id : null);
}

function useJob(text, url, appId) {
  $("jobText").value = state.job = text;
  $("jobUrl").value = url || "";
  linkNote("");
  updateJobCount();
  state.result = null;
  state.currentId = null;
  state.fromAppId = appId;
  go(hasCv() ? 2 : 1);
}

$("finderBtn").addEventListener("click", showFinder);
$("finderAddCv").addEventListener("click", () => go(1));

function demoJobs() {
  const now = Date.now();
  const mk = (o) => ({ tags: [], workplace: "remote", level: "", type: "full-time", salary: "", worldwide: true, location: "Worldwide", url: "https://remotive.com", apply: "https://remotive.com", ...o });
  const jobs = [
    mk({ id: "d1", source: "remotive", title: "Junior Backend Developer (Python)", company: "Brightpath Labs", level: "entry", salary: "$35k – $45k", posted: now - 86400000, match: 88, tags: ["python", "fastapi", "docker"], excerpt: "Build and maintain REST APIs in Python (FastAPI). Work with PostgreSQL, write tests and ship features with a small remote team.", text: SAMPLE_JOB }),
    mk({ id: "d2", source: "himalayas", title: "Python Developer", company: "Nile Data", posted: now - 2 * 86400000, match: 74, url: "https://himalayas.app", apply: "https://himalayas.app", tags: ["Python", "Flask", "Airflow"], excerpt: "Data pipelines and internal APIs with Python, Flask and PostgreSQL. Arabic speakers welcome.", text: "Python Developer · Nile Data\n\nBuild data pipelines and internal APIs with Python, Flask and PostgreSQL. Airflow is a plus. Arabic is a plus." }),
    mk({ id: "d3", source: "jobicy", title: "Backend Developer, Contract", company: "Gamma Studio", type: "contract", posted: now - 3 * 86400000, match: 69, url: "https://jobicy.com", apply: "https://jobicy.com", tags: ["Node.js", "PostgreSQL"], excerpt: "Three-month contract building APIs with Node.js or Python.", text: "Backend Developer contract · Gamma Studio\n\nThree months, APIs with Node.js or Python and PostgreSQL." }),
    mk({ id: "d4", source: "himalayas", title: "Software Engineer, AI Features", company: "Orbit", worldwide: false, location: "Europe, Middle East", salary: "EUR 40,000–50,000 / year", posted: now - 6 * 86400000, match: 61, url: "https://himalayas.app", apply: "https://himalayas.app", tags: ["LLM", "Docker", "AWS"], excerpt: "Integrate LLM APIs into our product, build backend services in Node.js or Python.", text: "Software Engineer, AI Features · Orbit\n\nIntegrate LLM APIs, build backend services in Node.js or Python, Docker, AWS." }),
    mk({ id: "d5", source: "remotive", title: "Senior Python Engineer", company: "Atlas Cloud", level: "senior", posted: now - 12 * 86400000, match: 55, tags: ["python", "kubernetes"], excerpt: "Lead backend services, 5+ years of Python.", text: "Senior Python Engineer · Atlas Cloud\n\nLead backend services, 5+ years of Python, Kubernetes." }),
    mk({ id: "d7", source: "remoteok", title: "Junior Full Stack Developer", company: "Pixel Forge", posted: now - 2 * 86400000, match: 71, url: "https://remoteok.com", apply: "https://remoteok.com", salary: "USD 40,000–60,000 / year", tags: ["react", "node", "python"], excerpt: "React front end and Python APIs for a small product team.", text: "Junior Full Stack Developer · Pixel Forge\n\nReact front end, Python and Node.js APIs." }),
    mk({ id: "d8", source: "arbeitnow", title: "Python Developer (Berlin)", company: "Gamma GmbH", worldwide: false, workplace: "onsite", location: "Berlin", posted: now - 5 * 86400000, match: 66, url: "https://www.arbeitnow.com", apply: "https://www.arbeitnow.com", tags: ["Python", "Django"], excerpt: "On-site Python role with visa sponsorship.", text: "Python Developer · Gamma GmbH\n\nOn-site in Berlin, Python and Django. Visa sponsorship available." }),
    mk({ id: "d9", source: "hn", title: "Junior Backend Engineer", company: "Acme Robotics", posted: now - 8 * 86400000, match: 64, url: "https://news.ycombinator.com", apply: "https://news.ycombinator.com", salary: "$60k-$80k", excerpt: "Acme Robotics | Junior Backend Engineer | Remote (Worldwide) | Python and Postgres.", text: "Acme Robotics | Junior Backend Engineer | Remote (Worldwide) | $60k-$80k\n\nWe use Python and Postgres." }),
    mk({ id: "d10", source: "greenhouse", title: "Backend Engineer, Python", company: "Northwind Pay", worldwide: false, location: "Remote - EMEA", posted: now - 1 * 86400000, match: 76, url: "https://www.greenhouse.com", apply: "https://www.greenhouse.com", tags: [], excerpt: "Payment APIs in Python and PostgreSQL, from anywhere in EMEA.", text: "Backend Engineer, Python · Northwind Pay\n\nBuild payment APIs in Python and PostgreSQL. Remote across Europe, the Middle East and Africa." }),
    mk({ id: "d11", source: "lever", title: "Junior Data Engineer", company: "Atlas Analytics", posted: now - 4 * 86400000, match: 63, url: "https://www.lever.co", apply: "https://www.lever.co", tags: ["Data"], excerpt: "Python and SQL pipelines for a remote data team.", text: "Junior Data Engineer · Atlas Analytics\n\nPython, SQL and Airflow. Remote." }),
    mk({ id: "d12", source: "workable", title: "QA Automation Engineer", company: "Cairo Fintech", worldwide: false, workplace: "onsite", location: "Cairo, Egypt", posted: now - 2 * 86400000, match: 58, url: "https://www.workable.com", apply: "https://www.workable.com", tags: ["QA"], excerpt: "Test automation with Python and Selenium in Cairo.", text: "QA Automation Engineer · Cairo Fintech\n\nSelenium and Python. On-site in Cairo." }),
    mk({ id: "d6", source: "jobicy", title: "Python Intern", company: "Learnly", type: "internship", level: "entry", posted: now - 20 * 86400000, match: 52, url: "https://jobicy.com", apply: "https://jobicy.com", tags: ["Python"], excerpt: "Paid internship for recent graduates.", text: "Python Intern · Learnly\n\nPaid remote internship for recent graduates. Python and Git." }),
  ];
  return { jobs, failed: [] };
}

/* ------------------------------------------------------------------ */
/* Keywords (applicant tracking system check)                          */
/* ------------------------------------------------------------------ */
const norm = (x) => toWestern(x).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^\p{L}\p{N}+#.]+/gu, " ").trim();
const toWestern = (x) => String(x).replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));

function keywordInCv(kw, cvNorm) {
  const k = norm(kw);
  if (!k) return false;
  if (cvNorm.includes(k)) return true;
  // Multi-word phrases: count as found when every word appears.
  const stem = (w) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w);
  if (cvNorm.includes(stem(k))) return true;
  const words = k.split(" ").filter((w) => w.length > 2).map(stem);
  return words.length > 1 && words.every((w) => cvNorm.includes(w));
}

function renderKeywords(r) {
  const kws = [...new Set(r.keywords || [])];
  const cvNorm = " " + norm(state.cv?.text || "") + " ";
  const found = kws.filter((k) => keywordInCv(k, cvNorm));
  const missing = kws.filter((k) => !found.includes(k));
  const pct = kws.length ? Math.round((found.length / kws.length) * 100) : 0;
  $("atsScore").textContent = kws.length ? `${found.length}/${kws.length}` : "–";
  $("atsText").textContent = t("atsOf");
  $("atsBar").style.width = pct + "%";
  fill($("kwFound"), found, li);
  fill($("kwMissing"), missing, li);
  document.querySelector(".ats").hidden = kws.length === 0;
}

/* ------------------------------------------------------------------ */
/* Extras: written on demand                                           */
/* ------------------------------------------------------------------ */
const EXTRA_KINDS = ["followup", "thankyou", "linkedin", "questions", "cv"];
let extraKind = null;

function renderExtras() {
  const a = findApp(state.currentId);
  const done = (a && a.extras) || {};
  $("extras").replaceChildren(...EXTRA_KINDS.map((k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "extra" + (done[k] ? " done" : "") + (k === extraKind ? " on" : "");
    const bt = document.createElement("b"); bt.textContent = t("ex_" + k);
    const sp = document.createElement("span"); sp.textContent = t("ex_" + k + "_d");
    b.append(bt, sp);
    b.addEventListener("click", () => runExtra(k, false));
    return b;
  }));
  $("extraOut").hidden = !extraKind;
  if (extraKind && done[extraKind] && !$("extraText").value) $("extraText").value = done[extraKind];
}

async function runExtra(kind, force) {
  const a = findApp(state.currentId);
  extraKind = kind;
  $("extraTitle").textContent = t("ex_" + kind);
  $("extraOut").hidden = false;
  if (!force && a && a.extras && a.extras[kind]) {
    $("extraText").value = a.extras[kind];
    $("extraState").textContent = "";
    renderExtras();
    return;
  }
  $("extraText").value = "";
  $("extraState").textContent = t("writing");
  renderExtras();
  document.querySelectorAll(".extra, #extraAgain").forEach((b) => { b.disabled = true; });
  try {
    let data;
    if (DEMO) {
      await new Promise((r) => setTimeout(r, 1500));
      data = { text: demoExtra(kind, state.resultLang) };
    } else {
      const res = await fetch("/api/extra", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, jobPost: state.job || a?.job || "", cv: state.cv?.text || "", language: state.resultLang, tone: state.tone }),
      });
      data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.text) throw apiError(res, data, "aiError");
    }
    if (extraKind !== kind) return;
    $("extraText").value = data.text;
    $("extraState").textContent = "";
    if (a) { a.extras = { ...(a.extras || {}), [kind]: data.text }; updateApp(a.id, { extras: a.extras }); }
  } catch (err) {
    $("extraState").textContent = withDetail(err);
  } finally {
    document.querySelectorAll(".extra, #extraAgain").forEach((b) => { b.disabled = false; });
    renderExtras();
  }
}

$("extraAgain").addEventListener("click", () => { if (extraKind) runExtra(extraKind, true); });
$("extraCopy").addEventListener("click", () => copyText($("extraText").value));
$("extraText").addEventListener("change", () => {
  const a = findApp(state.currentId);
  if (a && extraKind) { a.extras = { ...(a.extras || {}), [extraKind]: $("extraText").value }; updateApp(a.id, { extras: a.extras }); }
});
$("extraWord").addEventListener("click", () => wordDoc(`${extraKind || "text"}.doc`, $("extraText").value));
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-extra-go]");
  if (!b) return;
  showTab("more");
  runExtra(b.dataset.extraGo, false);
});

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function switchLabel() {
  const toArabic = state.resultLang !== "ar";
  if (state.ui === "ar") return toArabic ? "اكتبه بالعربية" : "اكتبه بالإنجليزية";
  return toArabic ? "Write it in Arabic" : "Write it in English";
}

/** Builds an Error from a failed API answer, keeping the server's real reason for the details line. */
function apiError(res, data, fallbackKey) {
  const key = data && ERR[data.code];
  const err = new Error(key ? t(key) : (data && data.error) || t(fallbackKey));
  err.detail = [res ? `HTTP ${res.status}` : "", data && data.detail ? data.detail : !data && res ? "no JSON answer" : ""].filter(Boolean).join(" · ");
  console.error("API error", err.message, err.detail);
  return err;
}
const withDetail = (err) =>
  err.detail === undefined
    ? `${t("network")}\n${t("details")}: ${err.message}` // fetch itself failed (offline, blocked)
    : err.detail ? `${err.message}\n${t("details")}: ${err.detail}` : err.message;

/** Two-tap confirm inside the page (works where browser dialogs are blocked). */
function armConfirm(btn, question, action) {
  let armed = false;
  let timer = null;
  let label = btn.textContent;
  btn.addEventListener("click", () => {
    if (!armed) {
      armed = true;
      label = btn.textContent;
      btn.textContent = question;
      btn.classList.add("danger");
      timer = setTimeout(() => { armed = false; btn.textContent = label; btn.classList.remove("danger"); }, 4000);
      return;
    }
    clearTimeout(timer);
    armed = false;
    btn.textContent = label;
    btn.classList.remove("danger");
    action();
  });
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

function demoExtra(kind, lang) {
  const ar = lang === "ar";
  const texts = {
    followup: ar ? "الموضوع: متابعة طلب وظيفة مطور واجهات خلفية مبتدئ\n\nالسلام عليكم،\n\nتقدمت الأسبوع الماضي لوظيفة مطور الواجهات الخلفية المبتدئ، وأردت الاطمئنان على حالة طلبي. ما زلت متحمسة جداً للانضمام إلى فريقكم.\n\nمع التحية،\nلينا محمود" : "Subject: Following up on my Junior Backend Developer application\n\nHello,\n\nI applied for the Junior Backend Developer role last week and wanted to check on the status of my application. I'm still very excited about building APIs with your team.\n\nBest regards,\nLina Mahmoud",
    thankyou: ar ? "الموضوع: شكراً على المقابلة\n\nشكراً لوقتكم اليوم. استمتعت بالحديث عن واجهات FastAPI التي يبنيها فريقكم.\n\nمع التحية،\nلينا محمود" : "Subject: Thank you for today's interview\n\nThank you for your time today. I enjoyed hearing about the APIs your team is building, and it made me even more excited about the role.\n\nBest regards,\nLina Mahmoud",
    linkedin: ar ? "العنوان:\nمطورة واجهات خلفية | Python و FastAPI و PostgreSQL\n\nنبذة:\nخريجة هندسة برمجيات 2026، أبني واجهات برمجية سريعة وموثوقة…" : "Headline:\nBackend Developer | Python, FastAPI, PostgreSQL | AI integrations\n\nAbout:\nI'm a 2026 Software Engineering graduate who builds fast, well-tested APIs…",
    questions: ar ? "س: حدثينا عن مشروع بنيتِه باستخدام FastAPI.\nج: في مشروع محوّل المحاضرات…\n\nس: كيف تختبرين واجهة REST؟\nج: كتبت أكثر من 40 اختبار وحدة…" : "Q: Tell us about a project you built with FastAPI.\nA: In my Lecture Transcriber project I…\n\nQ: How do you test a REST API?\nA: For the Clinic Booking API I wrote 40+ unit tests…",
    cv: ar ? "لينا محمود\nخريجة هندسة برمجيات 2026\n\nالمهارات\n- Python، FastAPI، Flask، PostgreSQL…" : "LINA MAHMOUD\nSoftware Engineering graduate, 2026\n\nSKILLS\n- Python, FastAPI, Flask, PostgreSQL, REST APIs, unit testing…",
  };
  return (ar ? "معاينة: نص نموذجي.\n\n" : "Preview: sample text.\n\n") + texts[kind];
}

function demoResult(lang) {
  if (lang === "ar") {
    return {
      job_title: "مطور واجهات خلفية مبتدئ", company: "Brightpath Labs", match_score: 82,
      summary: "خبرتك في Python و FastAPI و PostgreSQL تناسب الوظيفة جيداً، لكن الإعلان يطلب Docker ولم يظهر في سيرتك.",
      matched_skills: ["Python", "FastAPI", "Flask", "PostgreSQL", "Git", "REST APIs", "اختبارات الوحدات", "دمج واجهات الذكاء الاصطناعي"],
      missing_skills: ["Docker", "النشر السحابي"],
      keywords: ["Python", "FastAPI", "Flask", "PostgreSQL", "REST APIs", "Docker", "Git", "unit tests", "SQL", "cloud"],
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
    keywords: ["Python", "FastAPI", "Flask", "PostgreSQL", "REST APIs", "Docker", "Git", "unit tests", "integration tests", "SQL", "cloud"],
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
/* Privacy, install, offline */
/* Help, FAQ, Contact, Privacy and Terms: one screen with a tab for each page (texts in info.js). */
const INFO_PAGES = ["help", "faq", "about", "contact", "privacy", "terms"];
let infoPage = "help";
function wipeAll() {
  try { Object.keys(localStorage).filter((k) => k.startsWith("jh.")).forEach((k) => localStorage.removeItem(k)); } catch { /* blocked */ }
  apps = [];
  state.cv = null;
  state.result = null;
  state.currentId = null;
  updateCount();
  renderRecent();
  renderCv();
  toast(t("wiped"));
  showLanding();
}
function renderInfo() {
  const info = globalThis.HT_INFO && (globalThis.HT_INFO[state.ui] || globalThis.HT_INFO.en);
  if (!info) return;
  $("infoTabs").replaceChildren(...INFO_PAGES.map((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "info-tab";
    b.dataset.page = p;
    b.textContent = info.tabs[p];
    if (p === infoPage) b.setAttribute("aria-current", "page");
    return b;
  }));
  $("infoBody").innerHTML = info[infoPage]; // our own fixed texts from info.js
  if (infoPage === "privacy") armConfirm($("wipeBtn"), t("confirmWipe"), wipeAll);
  if (infoPage === "contact") {
    $("feedbackForm").addEventListener("submit", sendFeedback);
    $("feedbackForm").addEventListener("change", () => { $("fbSend").textContent = info.send[feedbackVia()]; });
  }
}
function showInfo(page = "help", replace = false) {
  if (state.busy) return;
  infoPage = INFO_PAGES.includes(page) ? page : "help";
  $("landing").hidden = true;
  $("choose").hidden = true;
  $("app").hidden = true;
  $("tracker").hidden = true;
  $("finder").hidden = true;
  $("info").hidden = false;
  renderInfo();
  record({ v: "info", page: infoPage }, replace);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
/** The contact form opens the visitor's own email app or WhatsApp with the message ready; nothing goes through our server. */
function feedbackVia() {
  return document.querySelector('input[name="fbVia"]:checked')?.value === "whatsapp" ? "whatsapp" : "email";
}
function feedbackUrl(via, type, text) {
  const { EMAIL, WHATSAPP } = globalThis.HT_INFO;
  const info = globalThis.HT_INFO[state.ui] || globalThis.HT_INFO.en;
  const topic = info.topic[type] || type;
  if (via === "whatsapp") {
    return `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent(`${info.appName}: ${topic}\n\n${text}`);
  }
  // encodeURIComponent, not URLSearchParams: mail apps don't read "+" as a space.
  return `mailto:${EMAIL}?subject=` + encodeURIComponent(`${info.appName}: ${topic}`) + "&body=" + encodeURIComponent(text);
}
function sendFeedback(e) {
  e.preventDefault();
  const text = $("fbText").value.trim();
  $("fbErr").hidden = text.length >= 3;
  if (text.length < 3) { $("fbText").focus(); return; }
  const via = feedbackVia();
  const url = feedbackUrl(via, $("fbType").value, text);
  if (via === "whatsapp") window.open(url, "_blank", "noopener");
  else window.location.href = url; // a mailto link opens the mail app and leaves this page as it is
}
document.addEventListener("click", (e) => {
  const foot = e.target.closest("[data-info]");
  if (foot) { showInfo(foot.dataset.info, !$("info").hidden); return; } // from another help page: no extra Back step
  const tab = e.target.closest(".info-tab");
  if (tab) showInfo(tab.dataset.page, true);
});


let installEvent = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; $("installBtn").hidden = false; });
$("installBtn").addEventListener("click", async () => {
  if (!installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice.catch(() => null);
  installEvent = null;
  $("installBtn").hidden = true;
});
if (!DEMO && "serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
}

updateCount();

/* ------------------------------------------------------------------ */
/* Start                                                               */
/* ------------------------------------------------------------------ */
setSeg("outLang", state.outLang);
setSeg("tone", state.tone);
applyLang();
// Always open on the home page. A saved CV and applications stay; Get started picks up from them.
showLanding();
