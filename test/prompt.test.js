import { test } from "node:test";
import assert from "node:assert/strict";
import { validateInput, buildMessages, extractText, parseModelOutput } from "../src/prompt.js";

const job = "Junior Backend Developer. We need Python, FastAPI, PostgreSQL and Docker experience.";
const cv = "Lina Mahmoud. Software Engineering graduate. Python, FastAPI, PostgreSQL, Git.";

test("validateInput accepts good input and fills defaults", () => {
  const r = validateInput({ jobPost: job, cv });
  assert.equal(r.ok, true);
  assert.equal(r.value.language, "en");
  assert.equal(r.value.tone, "professional");
});

test("validateInput rejects short or missing fields", () => {
  assert.equal(validateInput({ jobPost: "short", cv }).code, "job_too_short");
  assert.equal(validateInput({ jobPost: job }).code, "cv_too_short");
  assert.equal(validateInput(null).code, "bad_request");
});

test("validateInput rejects oversized input and unknown options", () => {
  assert.equal(validateInput({ jobPost: "x".repeat(9000), cv }).code, "job_too_long");
  const r = validateInput({ jobPost: job, cv, language: "fr", tone: "rude" });
  assert.equal(r.value.language, "en");
  assert.equal(r.value.tone, "professional");
});

test("buildMessages asks for Arabic when language is ar", () => {
  const msgs = buildMessages({ jobPost: job, cv, name: "", language: "ar", tone: "friendly" });
  assert.equal(msgs.length, 2);
  assert.match(msgs[0].content, /Arabic/);
  assert.match(msgs[1].content, /<job_post>/);
});

test("extractText handles OpenAI-style and legacy responses", () => {
  assert.equal(extractText({ choices: [{ message: { content: "hi" } }] }), "hi");
  assert.equal(extractText({ response: "legacy" }), "legacy");
  assert.equal(extractText(null), "");
});

test("parseModelOutput handles fences, think blocks and raw newlines", () => {
  const text = '<think>plan</think>\n```json\n{"job_title":"Dev","match_score":"105","matched_skills":["Python"],"cv_bullets":["- Built APIs"],"cover_letter":"Dear team,\nThanks"}\n```';
  const r = parseModelOutput(text);
  assert.equal(r.job_title, "Dev");
  assert.equal(r.match_score, 100);
  assert.deepEqual(r.cv_bullets, ["Built APIs"]);
  assert.equal(r.cover_letter, "Dear team,\nThanks");
  assert.deepEqual(r.missing_skills, []);
});

test("parseModelOutput returns null for non-JSON", () => {
  assert.equal(parseModelOutput("sorry, I cannot"), null);
});
