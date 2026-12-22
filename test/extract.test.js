import { test } from "node:test";
import assert from "node:assert/strict";
import { checkJobUrl, extractJob, htmlToText, looksBlocked } from "../src/extract.js";

test("checkJobUrl allows public https/http links only", () => {
  assert.ok(checkJobUrl("https://www.bayt.com/en/job/123"));
  assert.ok(checkJobUrl("http://wuzzuf.net/jobs/p/abc"));
  for (const bad of ["ftp://x.com/a", "https://localhost/a", "http://127.0.0.1/", "http://10.0.0.5/", "http://192.168.1.1/",
    "http://169.254.169.254/latest", "http://[::1]/", "https://user:pw@site.com/", "https://site.com:8080/", "javascript:alert(1)", "not a url", "http://intranet/"]) {
    assert.equal(checkJobUrl(bad), null, bad);
  }
});

test("extractJob reads schema.org JobPosting", () => {
  const desc = "<p>We are hiring a backend developer.</p><ul><li>Python and FastAPI</li><li>PostgreSQL</li></ul><p>Requirements: 0-2 years of experience with REST APIs.</p>";
  const html = `<html><head><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "JobPosting", title: "Backend Developer", hiringOrganization: { name: "Acme" }, description: desc })}</script></head><body>x</body></html>`;
  const job = extractJob(html);
  assert.equal(job.source, "structured");
  assert.equal(job.company, "Acme");
  assert.match(job.text, /Backend Developer · Acme/);
  assert.match(job.text, /- Python and FastAPI/);
});

test("extractJob falls back to page text and skips nav/footer", () => {
  const html = `<html><head><title>Data Analyst</title></head><body><nav>Home Jobs Login</nav><main><h1>Data Analyst</h1><p>${"You will analyse data with SQL and Python. ".repeat(10)}</p></main><footer>Copyright</footer></body></html>`;
  const job = extractJob(html);
  assert.equal(job.source, "page");
  assert.ok(!job.text.includes("Copyright"));
  assert.ok(!job.text.includes("Login"));
});

test("extractJob returns null for empty pages and detects sign-in walls", () => {
  assert.equal(extractJob("<html><body><p>Hi</p></body></html>"), null);
  assert.equal(looksBlocked("Sign in to view this job. Join now."), true);
  assert.equal(looksBlocked("Requirements: Python. Sign in to apply."), false);
  assert.equal(htmlToText("a&amp;b<br>c &#1575;"), "a&b\nc ا");
});
