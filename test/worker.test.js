import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const post = (path, body) => new Request("https://app.test" + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const job = "Junior Backend Developer. We need Python, FastAPI, PostgreSQL and Docker experience. Remote.";
const cv = "Lina Mahmoud. Software Engineering graduate. Python, FastAPI, PostgreSQL, Git. Projects and internship.";
const AR = "@@JOB_TITLE\nمطور\n@@MATCH_SCORE\n٨٠\n@@CV_BULLETS\n- نقطة\n@@COVER_LETTER\nالسادة \"فريق\" التوظيف\n@@END";

test("generate retries once after an unusable answer and returns Arabic result", async () => {
  let calls = 0;
  const env = { AI: { run: async (model, opts) => { calls++; assert.equal(opts.max_completion_tokens, 7000); return { choices: [{ message: { content: calls === 1 ? '{"cover_letter": "broken' : AR }, finish_reason: "stop" }] }; } } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv, language: "ar" }), env);
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(calls, 2);
  assert.equal(data.result.match_score, 80);
  assert.match(data.result.cover_letter, /"فريق"/);
});

test("generate reports busy when the free limit is used up, without retrying", async () => {
  let calls = 0;
  const env = { AI: { run: async () => { calls++; throw new Error("3036: Account limited: you have used up your daily free allocation of 10,000 neurons"); } } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv }), env);
  assert.equal(res.status, 503);
  assert.equal((await res.json()).code, "busy");
  assert.equal(calls, 1);
});

test("generate gives parse_error after two bad answers", async () => {
  const env = { AI: { run: async () => ({ choices: [{ message: { content: "sorry" } }] }) } };
  const res = await worker.fetch(post("/api/generate", { jobPost: job, cv }), env);
  assert.equal((await res.json()).code, "parse_error");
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
