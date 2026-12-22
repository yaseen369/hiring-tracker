import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const post = (path, body) => new Request("https://app.test" + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const job = "Junior Backend Developer. We need Python, FastAPI, PostgreSQL and Docker experience. Remote.";
const cv = "Lina Mahmoud. Software Engineering graduate. Python, FastAPI, PostgreSQL, Git. Projects and internship.";
const AR = "@@JOB_TITLE\nمطور\n@@MATCH_SCORE\n٨٠\n@@CV_BULLETS\n- نقطة\n@@COVER_LETTER\nالسادة \"فريق\" التوظيف\n@@END";

test("generate retries once after an unusable answer and returns Arabic result", async () => {
  let calls = 0;
  const seen = [];
  const env = { AI: { run: async (model, opts) => {
    calls++;
    seen.push([model, opts]);
    return { choices: [{ message: { content: calls === 1 ? '{"cover_letter": "broken' : AR }, finish_reason: "stop" }] };
  } } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv, language: "ar" }), env);
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(calls, 2);
  assert.equal(data.result.match_score, 80);
  assert.match(data.result.cover_letter, /"فريق"/);
  // First try is Gemma with thinking off, the backup gets max_tokens.
  assert.equal(seen[0][0], "@cf/google/gemma-4-26b-a4b-it");
  assert.equal(seen[0][1].max_completion_tokens, 7000);
  assert.deepEqual(seen[0][1].chat_template_kwargs, { enable_thinking: false });
  assert.equal(seen[1][0], "@cf/mistralai/mistral-small-3.1-24b-instruct");
  assert.equal(seen[1][1].max_tokens, 7000);
  assert.equal(data.model, "@cf/mistralai/mistral-small-3.1-24b-instruct");
});

test("empty Gemma answer (thinking used the budget) falls through to a backup", async () => {
  let calls = 0;
  const env = { AI: { run: async () => { calls++; return calls === 1 ? { choices: [{ message: { content: null }, finish_reason: "length" }] } : { response: AR }; } } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv, language: "ar" }), env);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).result.match_score, 80);
});

test("a model error is reported with its real reason", async () => {
  const env = { AI: { run: async (model) => { throw new Error(`5007: No such model ${model}`); } } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv }), env);
  const data = await res.json();
  assert.equal(res.status, 502);
  assert.equal(data.code, "ai_error");
  assert.match(data.detail, /gemma-4-26b-a4b-it: 5007: No such model/);
  assert.match(data.detail, /llama-3.3-70b-instruct-fp8-fast/);
});

test("diag reports each model", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("{}", { status: 503 });
  const env = { AI: { run: async (model) => { if (model.includes("llama")) throw new Error("boom"); return { choices: [{ message: { content: "OK" }, finish_reason: "stop" }] }; } } };
  const res = await worker.fetch(new Request("https://app.test/api/diag"), env);
  const data = await res.json();
  assert.equal(data.ai_binding, true);
  assert.deepEqual(data.models.map((m) => m.ok), [true, true, false]);
  assert.equal(data.models[2].error, "boom");
  assert.ok(data.job_sites.some((j) => j.ok === false));
  globalThis.fetch = realFetch;
});

test("generate reports busy when the free limit is used up, without retrying", async () => {
  let calls = 0;
  const env = { AI: { run: async () => { calls++; throw new Error("3036: Account limited: you have used up your daily free allocation of 10,000 neurons"); } } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv }), env);
  assert.equal(res.status, 503);
  assert.equal((await res.json()).code, "busy");
  assert.equal(calls, 1);
});

test("generate gives ai_error with details after every model answers badly", async () => {
  let calls = 0;
  const env = { AI: { run: async () => { calls++; return { choices: [{ message: { content: "sorry" }, finish_reason: "stop" }] }; } } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv }), env);
  const data = await res.json();
  assert.equal(data.code, "ai_error");
  assert.match(data.detail, /unusable answer/);
  assert.equal(calls, 3);
});

test("fetch-job reads a page, follows a safe redirect, refuses unsafe ones", async () => {
  const realFetch = globalThis.fetch;
  const ld = JSON.stringify({ "@type": "JobPosting", title: "Backend Dev", hiringOrganization: { name: "Acme" }, description: "<p>" + "Build APIs with Python and PostgreSQL. ".repeat(5) + "</p>" });
  globalThis.fetch = async (url) => {
    if (url === "https://jobs.example.com/1") return new Response(null, { status: 302, headers: { location: "/job/1" } });
    if (url === "https://jobs.example.com/job/1") return new Response(`<html><script type="application/ld+json">${ld}</script></html>`, { headers: { "content-type": "text/html; charset=utf-8" } });
    if (url === "https://jobs.example.com/evil") return new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest" } });
    if (url === "https://www.linkedin.com/jobs/view/1") return new Response("nope", { status: 403 });
    if (url === "https://jobs.example.com/pdf") return new Response("x", { headers: { "content-type": "application/pdf" } });
    throw new Error("unexpected " + url);
  };
  try {
    let r = await worker.fetch(post("/api/fetch-job", { url: "https://jobs.example.com/1" }), {});
    let d = await r.json();
    assert.equal(r.status, 200);
    assert.equal(d.company, "Acme");
    r = await worker.fetch(post("/api/fetch-job", { url: "https://jobs.example.com/evil" }), {});
    assert.equal((await r.json()).code, "link_failed");
    r = await worker.fetch(post("/api/fetch-job", { url: "https://www.linkedin.com/jobs/view/1" }), {});
    assert.equal((await r.json()).code, "link_blocked");
    r = await worker.fetch(post("/api/fetch-job", { url: "https://jobs.example.com/pdf" }), {});
    assert.equal((await r.json()).code, "link_failed");
    r = await worker.fetch(post("/api/fetch-job", { url: "file:///etc/passwd" }), {});
    assert.equal((await r.json()).code, "bad_url");
  } finally {
    globalThis.fetch = realFetch;
  }
});
