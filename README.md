# 📝 Job Helper · مساعد الوظائف

**Paste a job post and your CV. Get a tailored cover letter, stronger CV bullet points and a skills match, in English or Arabic.**

الصق إعلان الوظيفة وسيرتك الذاتية، واحصل على خطاب تقديم مناسب ونقاط أقوى لسيرتك ومقارنة للمهارات، بالعربية أو الإنجليزية.

🔗 **Live demo:** _add your link here after deploying, e.g. `https://hiring-tracker.<your-subdomain>.workers.dev`_

<!-- Screenshots: save them as docs/screenshot-en.png and docs/screenshot-ar.png, then remove this comment line and the one below.
![Job Helper in English](docs/screenshot-en.png) ![Job Helper in Arabic](docs/screenshot-ar.png)
-->

## Features

**Find**
- **Find jobs:** search by job title (and optionally a country or city), or let the AI suggest titles from your CV. One search asks six open job sites at once: [Remotive](https://remotive.com), [Himalayas](https://himalayas.app), [Jobicy](https://jobicy.com), [Remote OK](https://remoteok.com), [Arbeitnow](https://www.arbeitnow.com) (many on-site jobs in Europe) and the monthly [Hacker News "Who is hiring?"](https://news.ycombinator.com/submitted?id=whoishiring) thread, plus [Jooble](https://jooble.org) if you add a free key (see below). Each site is asked in its own request, results appear as they arrive, duplicates are removed, and a slow or failing site never stops the others. Every job has an **Apply** button (on the card, in the job details, on your finished application and in the tracker). It opens the employer's own link when the site gives one, otherwise the job's page on that site.
- **Left out on purpose:** We Work Remotely (its API terms don't allow job search services), LinkedIn and Indeed (no open API and scraping isn't allowed), Careerjet (it needs each visitor's IP address).
- **Filters:** date posted, workplace (remote, hybrid, on-site), job type, experience level, worldwide only, shows salary, and sort by best match or newest. Filters run in the browser, so they're instant.
- **Job details:** the full description, how well it matches your CV skills, an Apply link to the original post, and similar jobs.
- **Saved searches** with a badge for jobs that are new since you last looked.
- One tap writes an application for a job or saves it to your tracker. Every job links back to its source, as each site's terms ask, and searches are cached (1 to 12 hours) to respect their limits.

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
│   ├── jobs.js        # job search (7 sources), filters data, ranking, caching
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

## Optional: on-site jobs with Jooble

Most of the sources list remote jobs. To also get on-site jobs in countries like Egypt or Saudi Arabia, you can add a free Jooble key:

1. Sign up for the REST API at [jooble.org/api/about](https://jooble.org/api/about) (pick your country's site) and read their terms. The key comes by email. The free plan allows 100 searches a day, and the app caches each search for 6 hours.
2. In the project folder, run `npx wrangler secret put JOOBLE_KEY` and paste the key.
3. If your key is for a country site (for example `eg.jooble.org`), also run `npx wrangler secret put JOOBLE_HOST` and type that host name.
4. Open `/api/diag` to check that Jooble works. The key is never stored in the code.

## Troubleshooting

- Open `/api/diag` on your live site (for example `https://hiring-tracker.<your-subdomain>.workers.dev/api/diag`). It asks each AI model for one word and runs one search on each job site, then shows which ones work and the exact error for any that fail. The result is cached for 5 minutes.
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

`GET /api/sources` lists the job sites in use. `GET /api/jobs?q=python+developer&location=Egypt&skills=Python,FastAPI&source=remotive` (leave out `source` to search all at once) returns ranked `{ jobs[], failed[], counts, sources[] }`. Each job has `title, company, location, worldwide, workplace, type, level, salary, posted, url, apply, match, text`.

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
