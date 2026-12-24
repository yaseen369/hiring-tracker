# 📝 Hiring Tracker · متتبع التوظيف

**Find jobs from nine job sites and about 190 company career pages, ranked against your CV. Then get a tailored cover letter, stronger CV points and a skills match, in English or Arabic.**

ابحث عن وظائف من تسعة مواقع ونحو 190 صفحة توظيف لشركات، مرتبة حسب سيرتك الذاتية، ثم احصل على خطاب تقديم مناسب ونقاط أقوى لسيرتك ومقارنة للمهارات، بالعربية أو الإنجليزية.

🔗 **Live app:** https://hiring-tracker.yaseen369.workers.dev

![Hiring Tracker home page in English](docs/screenshot-en.png)
![A cover letter written in Arabic, right to left](docs/screenshot-ar.png)

## Features

**Find**
- **Find jobs:** search by job title (and optionally a country or city), or let the AI suggest titles from your CV. One search asks:
  - nine open job sites: [Remotive](https://remotive.com), [Himalayas](https://himalayas.app), [Jobicy](https://jobicy.com), [Remote OK](https://remoteok.com), [Arbeitnow](https://www.arbeitnow.com), [Working Nomads](https://www.workingnomads.com), [Remote First Jobs](https://remotefirstjobs.com), the last two [Hacker News "Who is hiring?"](https://news.ycombinator.com/submitted?id=whoishiring) threads, and [SmartRecruiters](https://www.smartrecruiters.com) pages of Delivery Hero (talabat) and Bosch, which hire in Egypt and the Gulf;
  - the career pages of about 190 companies through the open job-board APIs of [Greenhouse](https://developers.greenhouse.io/job-board.html), [Lever](https://github.com/lever/postings-api), [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api) and Workable (the list is in `src/boards.js`; add or remove companies freely);
  - [Jooble](https://jooble.org), [Adzuna](https://www.adzuna.co.uk) and Google for Jobs (through [JSearch](https://www.openwebninja.com/api/jsearch), which includes LinkedIn, Indeed and Glassdoor listings) when you add their free keys (see below).

  A search finds related titles too ("python developer" also finds "Backend Engineer (Python)"). Each site is asked in its own request (8 at a time), results appear as they arrive, duplicates are removed, and a slow or failing site never stops the others. With a place typed in, company jobs show when they're in that place or remote and open to its region. Buttons under the results open the same search on LinkedIn, Indeed, Google Jobs, Glassdoor, Wuzzuf, Bayt and Naukrigulf (links only; those sites have no open API). Every job has an **Apply** button (on the card, in the job details, on your finished application and in the tracker). It opens the employer's own link when the site gives one, otherwise the job's page on that site.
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
│   ├── jobs.js        # job search sites, related-word matching, location, ranking, caching
│   ├── boards.js      # company career pages (Greenhouse, Lever, Ashby, Workable)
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

## Optional: more jobs with free keys

Most open sources list remote jobs. These three add on-site jobs and the big job sites. Each is optional, and the keys are never stored in the code (they are Cloudflare secrets). After adding one, open `/api/diag` to check it.

**Jooble** (many countries, including Egypt and the Gulf)
1. Get a free key at https://jooble.org/api/about
2. In the project folder: `npx wrangler secret put JOOBLE_KEY` and paste the key.
3. Optional, for a country site: `npx wrangler secret put JOOBLE_HOST` with for example `eg.jooble.org`.

**Adzuna** (UK, US, Europe, India and more; not Egypt or the Gulf, so there it adds remote jobs)
1. Register at https://developer.adzuna.com/signup and copy the Application ID and Application Key.
2. `npx wrangler secret put ADZUNA_APP_ID` then `npx wrangler secret put ADZUNA_APP_KEY`.
3. Adzuna's terms: every Adzuna job shows a "Jobs by Adzuna" label linked to Adzuna (the app does this).

**Google for Jobs through JSearch** (LinkedIn, Indeed, Glassdoor, Bayt and more, as Google lists them)
1. Go to https://rapidapi.com, search for "JSearch" (by OpenWeb Ninja), subscribe to the free Basic plan and copy your RapidAPI key (shown as X-RapidAPI-Key).
2. `npx wrangler secret put JSEARCH_KEY`
3. The free plan has a small monthly allowance, so each search is kept for 24 hours and asks for one page.

Left out on purpose: We Work Remotely (its terms don't allow job search services), scraping LinkedIn or Indeed (not allowed; use the buttons or JSearch instead), Careerjet (needs each visitor's IP address), SmartRecruiters (its posting API now needs a key from each company).

## Automatic deploys from GitHub

`.github/workflows/deploy.yml` runs the tests on every push to `main` and, when they pass, deploys to Cloudflare. It needs two repository secrets, set once:

1. In Cloudflare: My Profile > API Tokens > Create Token > use the **Edit Cloudflare Workers** template > Create, and copy the token.
2. Copy your **Account ID** from the Workers & Pages overview page in Cloudflare.
3. In GitHub: the repo's Settings > Secrets and variables > Actions > New repository secret. Add `CLOUDFLARE_API_TOKEN` with the token and `CLOUDFLARE_ACCOUNT_ID` with the ID.

After that, every push goes live by itself. You can follow each run in the repo's Actions tab. Until the secrets exist, the tests still run and the deploy step is skipped.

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

`GET /api/sources` lists the job sites in use, including each part of the company boards (`greenhouse:0`, `lever:1`, …). `GET /api/job-detail?kind=greenhouse&board=stripe&id=123` loads the full text of a company-board job. `GET /api/jobs?q=python+developer&location=Egypt&skills=Python,FastAPI&source=remotive` (leave out `source` to search all at once) returns ranked `{ jobs[], failed[], counts, sources[] }`. Each job has `title, company, location, worldwide, workplace, type, level, salary, posted, url, apply, match, text`.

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
