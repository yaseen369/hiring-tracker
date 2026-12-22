# 📝 Job Helper · مساعد الوظائف

**Paste a job post and your CV. Get a tailored cover letter, stronger CV bullet points and a skills match, in English or Arabic.**

الصق إعلان الوظيفة وسيرتك الذاتية، واحصل على خطاب تقديم مناسب ونقاط أقوى لسيرتك ومقارنة للمهارات، بالعربية أو الإنجليزية.

🔗 **Live demo:** _add your link here after deploying, e.g. `https://hiring-tracker.<your-subdomain>.workers.dev`_

<!-- Screenshots: save them as docs/screenshot-en.png and docs/screenshot-ar.png, then remove this comment line and the one below.
![Job Helper in English](docs/screenshot-en.png) ![Job Helper in Arabic](docs/screenshot-ar.png)
-->

## Features

**Find**
- **Find jobs:** search remote jobs from [Remotive](https://remotive.com) and [Himalayas](https://himalayas.app) by job title, or let the AI suggest titles from your CV; results are ranked by how well they match your skills, with location, salary and a link to the original post. One tap writes an application for a job or saves it to your tracker. Results are cached (12 h for Remotive, 1 h for Himalayas) to respect each site's limits, and every job links back to its source as their terms ask.

**Write**
- **Three simple steps:** add your CV, add the job, get your application. Returning users skip straight to step 2.
- **CV upload:** PDF, Word (.docx) or text, read in the browser (pdf.js and mammoth), so the file itself is never uploaded
- **Job link or text:** paste a job link and the app reads the post (schema.org JobPosting data first); sites that block reading, like LinkedIn, fall back to pasting the text
- **Cover letter** in English, Arabic or Turkish, in a professional, friendly or confident tone; edit, copy or download as Word
- **5 to 7 CV bullet points** rewritten for the job, using only what is in your CV (no invented experience); tap one to copy it
- **Ready-to-send email** (subject and message) for applying by email

**Check**
- **Match score** with the skills you already show and the ones the job also asks for
- **Keyword check (ATS):** the job's key terms, which ones your CV already has and which are missing
- **Interview tips**

**More, written on demand** (saves the free AI quota)
- Follow-up email, thank-you email after an interview, LinkedIn headline and About text, interview practice questions with answers, and a full CV tailored to the job (download as Word)

**Track**
- **My applications:** every application is saved with its status (saved, applied, interview, offer, rejected), notes and job link, with counts and filters; export to CSV

**Everywhere**
- Bilingual interface (English and Arabic, full right-to-left), mobile-first, light and dark mode
- Installable on phones and desktops (web app manifest and service worker), opens offline
- **Private by design:** nothing is stored on the server; your CV and applications stay in your browser, and one button deletes them all
- **Free to run:** Cloudflare Workers + Workers AI free tier, no API keys, no database

## How it works

```
Browser (HTML/CSS/JS, no framework)
   │  POST /api/generate  { jobPost, cv, language, tone }
   ▼
Cloudflare Worker (src/index.js)
   │  validates input, builds the prompt (src/prompt.js)
   ▼
Workers AI: @cf/google/gemma-4-26b-a4b-it
   │  returns one JSON object
   ▼
Worker parses and cleans the JSON → browser renders the result
```

| Part | Tech |
|---|---|
| Front end | Vanilla JS, CSS (logical properties for RTL), pdf.js and mammoth.js from jsDelivr |
| Back end | Cloudflare Worker (ES modules) with static assets |
| AI model | Google Gemma 4 26B A4B on Cloudflare Workers AI |
| Tests | Node's built-in test runner (`node --test`) |

**Cost:** the Workers free plan includes 10,000 AI "neurons" a day. One application uses roughly 50 to 150 neurons (Arabic and Turkish use more), so roughly 60 to 150 free applications a day; extras are only written when asked for. On the free plan, going over the limit just returns a "try again later" message; you are never charged.

## Project structure

```
hiring-tracker/
├── public/            # front end (served as static files)
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── index.js       # Worker: /api/generate, /api/fetch-job, /api/health
│   ├── prompt.js      # prompt, input checks, answer parsing
│   ├── jobs.js        # job search (Remotive, Himalayas), ranking, caching
│   └── extract.js     # safe job-link reading
├── test/
│   └── prompt.test.js
├── wrangler.jsonc       # real config (uses Workers AI)
└── wrangler.mock.jsonc  # offline config (canned answers, no login)
```

## Run it locally (Windows, macOS or Linux)

You need [Node.js](https://nodejs.org) 20 or newer and [Git](https://git-scm.com).

```bash
git clone https://github.com/yaseen369/hiring-tracker.git
cd hiring-tracker
npm install
npm test            # unit tests
npm run dev:mock    # offline: canned answers, no Cloudflare account needed
npm run dev         # real AI: asks you to log in to Cloudflare the first time
```

Then open <http://localhost:8787>.

## Deploy to Cloudflare (free)

1. Make a free Cloudflare account if you don't have one.
2. In the project folder, run:

   ```bash
   npx wrangler login
   npm run deploy
   ```

3. Wrangler prints your live address, for example `https://hiring-tracker.<your-subdomain>.workers.dev`.

## Troubleshooting

- Open `/api/diag` on your live site (for example `https://hiring-tracker.<your-subdomain>.workers.dev/api/diag`). It asks each AI model for one word and shows which ones work and the exact error for any that fail. The result is cached for 5 minutes.
- Run `npx wrangler tail` in the project folder and use the app: every AI or job-site failure is logged with its real reason.
- Error messages in the app have a small "Details" line with the server's reason.
- The app tries Gemma 4 first (cheapest), then Mistral Small 3.1 and Llama 3.3 70B as backups.

## API

`POST /api/generate`

```json
{
  "jobPost": "full job description",
  "cv": "CV text",
  "name": "optional",
  "language": "en | ar | tr",
  "tone": "professional | friendly | confident"
}
```

Returns `{ "result": { job_title, company, match_score, summary, matched_skills[], missing_skills[], keywords[], cv_bullets[], cover_letter, interview_tips[], email_subject, email_body }, "model": "..." }`.

`POST /api/extra` with the same fields plus `"kind": "followup" | "thankyou" | "linkedin" | "questions" | "cv"` returns `{ kind, text }`.

`GET /api/jobs?q=python+developer&skills=Python,FastAPI&worldwide=1` returns ranked `{ jobs[], failed[], sources[] }`.

`POST /api/cv-profile` with `{ "cv": "…" }` returns `{ titles[], skills[] }`.

`POST /api/fetch-job` with `{ "url": "https://…" }` returns `{ title, company, text }`. Only public http(s) links are fetched (no private or local addresses, 10 s and 2 MB limits).

`GET /api/health` returns `{ "ok": true, "model": "..." }`.

## Ideas for later

- Export the cover letter as a PDF
- Save past applications (Cloudflare D1)
- More output languages (Turkish, French)
- Per-IP rate limiting for a busy public demo

## Author

**Yaseen Abdelrhman** · Software Engineering graduate (2026) · [Portfolio](https://yaseen369.github.io) · [GitHub](https://github.com/yaseen369)

MIT License.
