import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSections, parseAnswer, toWesternDigits, extractText } from "../src/prompt.js";

const AR = `@@JOB_TITLE
مطور واجهات خلفية مبتدئ
@@COMPANY
Brightpath Labs
@@MATCH_SCORE
٧٨
@@SUMMARY
خبرتك في "Python" و FastAPI تناسب الوظيفة.
@@MATCHED_SKILLS
- Python
- FastAPI
@@MISSING_SKILLS
- Docker
@@CV_BULLETS
١. طوّرت واجهات REST باستخدام FastAPI.
٢. كتبت أكثر من 40 اختبار وحدة.
@@COVER_LETTER
السادة فريق التوظيف،

يسعدني التقدم لوظيفة "مطور واجهات خلفية".

مع التحية،
لينا
@@EMAIL_SUBJECT
طلب وظيفة
@@EMAIL_BODY
السلام عليكم،
أرفقت سيرتي.
@@INTERVIEW_TIPS
- راجع Docker
@@END`;

test("parses Arabic section answer with quotes and Arabic digits", () => {
  const r = parseSections(AR);
  assert.equal(r.match_score, 78);
  assert.equal(r.company, "Brightpath Labs");
  assert.deepEqual(r.missing_skills, ["Docker"]);
  assert.deepEqual(r.cv_bullets, ["طوّرت واجهات REST باستخدام FastAPI.", "كتبت أكثر من 40 اختبار وحدة."]);
  assert.match(r.cover_letter, /"مطور واجهات خلفية"/);
  assert.match(r.cover_letter, /\n\nمع التحية/);
  assert.equal(r.email_body, "السلام عليكم،\nأرفقت سيرتي.");
});

test("keeps what arrived when the answer is cut off", () => {
  const cut = AR.slice(0, AR.indexOf("@@EMAIL_SUBJECT") + 20);
  const r = parseSections(cut);
  assert.ok(r.cover_letter.length > 10);
  assert.deepEqual(r.interview_tips, []);
});

test("handles bold or hashed headers", () => {
  const r = parseSections("**@@CV_BULLETS**\n- Built APIs\n## @@COVER_LETTER\nDear team");
  assert.deepEqual(r.cv_bullets, ["Built APIs"]);
  assert.equal(r.cover_letter, "Dear team");
});

test("returns null when nothing useful arrived", () => {
  assert.equal(parseSections("@@JOB_TITLE\nDev\n@@MATCH_SCORE\n50"), null);
  assert.equal(parseAnswer("sorry"), null);
});

test("parseAnswer still accepts JSON", () => {
  const r = parseAnswer('{"cover_letter":"Hi","cv_bullets":["A"],"match_score":"٩٠"}');
  assert.equal(r.match_score, 90);
});

test("digits and reasoning fallback", () => {
  assert.equal(toWesternDigits("٠١٢٣٤٥٦٧٨٩ ۵"), "0123456789 5");
  const text = extractText({ choices: [{ message: { content: "", reasoning_content: "plan...\n@@JOB_TITLE\nDev\n@@COVER_LETTER\nHi" } }] });
  assert.ok(text.startsWith("@@JOB_TITLE"));
});
