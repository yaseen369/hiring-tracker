// Company career pages ("job boards") from applicant tracking systems that publish an
// open, key-free API meant for showing a company's jobs on other sites:
//   Greenhouse  https://boards-api.greenhouse.io/v1/boards/{board}/jobs        (title/location list; full text per job)
//   Lever       https://api.lever.co/v0/postings/{company}?mode=json           (list with text)
//   Ashby       https://api.ashbyhq.com/posting-api/job-board/{board}          (list with text)
//   Workable    https://apply.workable.com/api/v1/widget/accounts/{account}     (list; full text with details=true)
//
// Each board's list is fetched at most once every 12 hours and kept in the Workers cache in a
// small form, whatever people search for. The companies are split into small parts so one
// request never makes too many calls (the free plan allows 50 per request) or uses too much CPU.
// A company that moved to another system just answers "not found" and is skipped.

import { htmlToText, decodeEntities } from "./extract.js";

/** [board name in the system, company name to show]. Add or remove companies freely. */
export const COMPANIES = {
  greenhouse: [
    ["airbnb", "Airbnb"], ["stripe", "Stripe"], ["gitlab", "GitLab"], ["cloudflare", "Cloudflare"], ["datadog", "Datadog"],
    ["figma", "Figma"], ["discord", "Discord"], ["reddit", "Reddit"], ["robinhood", "Robinhood"], ["coinbase", "Coinbase"],
    ["dropbox", "Dropbox"], ["twilio", "Twilio"], ["elastic", "Elastic"], ["mongodb", "MongoDB"], ["databricks", "Databricks"],
    ["airtable", "Airtable"], ["asana", "Asana"], ["duolingo", "Duolingo"], ["instacart", "Instacart"], ["lyft", "Lyft"],
    ["pinterest", "Pinterest"], ["affirm", "Affirm"], ["brex", "Brex"], ["chime", "Chime"], ["gusto", "Gusto"],
    ["canonical", "Canonical"], ["grafanalabs", "Grafana Labs"], ["mozilla", "Mozilla"], ["wikimedia", "Wikimedia Foundation"], ["okta", "Okta"],
    ["samsara", "Samsara"], ["anthropic", "Anthropic"], ["scaleai", "Scale AI"], ["remotecom", "Remote"], ["toast", "Toast"],
    ["squarespace", "Squarespace"], ["roblox", "Roblox"], ["twitch", "Twitch"], ["newrelic", "New Relic"], ["pagerduty", "PagerDuty"],
    ["cockroachlabs", "Cockroach Labs"], ["netlify", "Netlify"], ["vercel", "Vercel"], ["postman", "Postman"], ["intercom", "Intercom"],
    ["contentful", "Contentful"], ["webflow", "Webflow"], ["checkr", "Checkr"], ["carta", "Carta"], ["flexport", "Flexport"],
    ["waymo", "Waymo"], ["gemini", "Gemini"], ["chainalysis", "Chainalysis"], ["dbtlabsinc", "dbt Labs"], ["fivetran", "Fivetran"],
    ["doximity", "Doximity"], ["justworks", "Justworks"], ["betterment", "Betterment"], ["lattice", "Lattice"], ["benchling", "Benchling"],
    ["nextdoor", "Nextdoor"], ["strava", "Strava"], ["sofi", "SoFi"], ["marqeta", "Marqeta"], ["mixpanel", "Mixpanel"],
    ["amplitude", "Amplitude"], ["launchdarkly", "LaunchDarkly"], ["fastly", "Fastly"], ["vimeo", "Vimeo"], ["doordashusa", "DoorDash"],
    ["hotjar", "Hotjar"], ["sentry", "Sentry"], ["hashicorp", "HashiCorp"], ["careem", "Careem"], ["anduril", "Anduril"],
    ["andurilindustries", "Anduril Industries"], ["spacex", "SpaceX"], ["unity3d", "Unity"], ["epicgames", "Epic Games"], ["riotgames", "Riot Games"],
    ["block", "Block"], ["squareup", "Square"], ["wealthfront", "Wealthfront"], ["nubank", "Nubank"], ["monzo", "Monzo"],
    ["gocardless", "GoCardless"], ["checkoutcom", "Checkout.com"], ["deliveroo", "Deliveroo"], ["n26", "N26"], ["sumup", "SumUp"],
    ["celonis", "Celonis"], ["personio", "Personio"], ["hellofresh", "HelloFresh"], ["getyourguide", "GetYourGuide"], ["contentsquare", "Contentsquare"],
    ["booking", "Booking.com"], ["toptal", "Toptal"], ["zapier", "Zapier"], ["automattic", "Automattic"], ["doist", "Doist"],
  ],
  lever: [
    ["palantir", "Palantir"], ["spotify", "Spotify"], ["plaid", "Plaid"], ["wealthsimple", "Wealthsimple"], ["veeva", "Veeva Systems"],
    ["mistral", "Mistral AI"], ["highspot", "Highspot"], ["brainly", "Brainly"], ["canva", "Canva"], ["kraken", "Kraken"],
    ["binance", "Binance"], ["eventbrite", "Eventbrite"], ["matchgroup", "Match Group"], ["attentive", "Attentive"], ["zoox", "Zoox"],
    ["shieldai", "Shield AI"], ["instabug", "Instabug"], ["toptal", "Toptal"], ["netflix", "Netflix"], ["atlassian", "Atlassian"],
    ["jumpcloud", "JumpCloud"], ["outreach", "Outreach"], ["sprinklr", "Sprinklr"], ["dnb", "Dun & Bradstreet"], ["paytm", "Paytm"],
    ["swvl", "Swvl"], ["tabby", "Tabby"], ["anghami", "Anghami"], ["kitopi", "Kitopi"], ["noon", "noon"],
  ],
  ashby: [
    ["notion", "Notion"], ["ramp", "Ramp"], ["linear", "Linear"], ["openai", "OpenAI"], ["posthog", "PostHog"],
    ["vanta", "Vanta"], ["supabase", "Supabase"], ["replit", "Replit"], ["cursor", "Cursor"], ["perplexity", "Perplexity"],
    ["elevenlabs", "ElevenLabs"], ["cohere", "Cohere"], ["runway", "Runway"], ["modal", "Modal"], ["clay", "Clay"],
    ["zapier", "Zapier"], ["retool", "Retool"], ["hex", "Hex"], ["sanity", "Sanity"], ["resend", "Resend"],
    ["duckduckgo", "DuckDuckGo"], ["1password", "1Password"], ["gitbook", "GitBook"], ["harvey", "Harvey"], ["pinecone", "Pinecone"],
    ["langchain", "LangChain"], ["airbyte", "Airbyte"], ["deel", "Deel"], ["buffer", "Buffer"], ["mercury", "Mercury"],
  ],
  workable: [
    ["huggingface", "Hugging Face"], ["paymob", "Paymob"], ["breadfast", "Breadfast"], ["instabug", "Instabug"], ["swvl", "Swvl"],
    ["trella", "Trella"], ["vezeeta", "Vezeeta"], ["yodawy", "Yodawy"], ["khazna", "Khazna"], ["thndr", "Thndr"],
    ["valu", "valU"], ["sylndr", "Sylndr"], ["maxab", "MaxAB"], ["cartona", "Cartona"], ["rabbit", "Rabbit"],
    ["halan", "Halan"], ["fawry", "Fawry"], ["kaizengaming", "Kaizen Gaming"], ["toptal", "Toptal"], ["taxfix", "Taxfix"],
    ["blueground", "Blueground"], ["workable", "Workable"], ["skroutz", "Skroutz"], ["agileactors", "Agile Actors"], ["persado", "Persado"],
  ],
};

/** How many companies one request handles, per system (Lever and Ashby lists carry full texts, so fewer). */
export const PART_SIZE = { greenhouse: 10, lever: 4, ashby: 4, workable: 6 };
export const BOARD_KINDS = Object.keys(COMPANIES);
export const BOARD_TTL = 12 * 3600;
const TEXT_KEEP = 1500;

export function partsOf(kind) {
  return Math.ceil((COMPANIES[kind] || []).length / PART_SIZE[kind]);
}

/** All parts as page-level "sites": { id: "greenhouse:0", kind, part }. */
export function boardSites() {
  return BOARD_KINDS.flatMap((kind) => Array.from({ length: partsOf(kind) }, (_, part) => ({ id: `${kind}:${part}`, kind, part })));
}

export function parseBoardId(id) {
  const m = /^(greenhouse|lever|ashby|workable):(\d{1,3})$/.exec(String(id || ""));
  if (!m) return null;
  const part = Number(m[2]);
  return part < partsOf(m[1]) ? { kind: m[1], part } : null;
}

/* ---------- Turning each system's answer into our job shape ---------- */

const isRemote = (s) => /remote|anywhere|worldwide|distributed|work from home/i.test(String(s || ""));
const typeFrom = (s) => {
  const h = String(s || "").toLowerCase();
  if (/intern/.test(h)) return "internship";
  if (/part[\s_-]?time/.test(h)) return "part-time";
  if (/contract|freelance|temporary/.test(h)) return "contract";
  if (/full[\s_-]?time|permanent/.test(h)) return "full-time";
  return "";
};
const workplaceFrom = (...hints) => {
  const h = hints.join(" ").toLowerCase();
  if (/hybrid/.test(h)) return "hybrid";
  if (/remote|anywhere|worldwide|home[\s-]?based|work from home|distributed/.test(h)) return "remote";
  return "onsite";
};

export function fromGreenhouse([board, company], j) {
  const loc = String(j.location?.name || "").trim();
  return {
    id: `greenhouse-${board}-${j.id}`,
    source: "greenhouse",
    title: decodeEntities(String(j.title || "")).trim(),
    company,
    location: loc || "—",
    worldwide: /anywhere|worldwide|global/i.test(loc),
    workplace: workplaceFrom(loc, j.title),
    type: typeFrom(j.title),
    posted: Date.parse(j.first_published || j.updated_at) || null,
    url: String(j.absolute_url || ""),
    apply: String(j.absolute_url || ""),
    tags: [],
    text: "",
    detail: { kind: "greenhouse", board, id: String(j.id) },
  };
}

export function fromLever([slug, company], p) {
  const c = p.categories || {};
  const loc = String(c.location || (Array.isArray(c.allLocations) ? c.allLocations.join(", ") : "") || "").trim();
  const text = [p.descriptionPlain || p.openingPlain || "", ...(Array.isArray(p.lists) ? p.lists.map((l) => `${l.text}\n${htmlToText(l.content || "")}`) : []), p.additionalPlain || ""].join("\n").trim();
  return {
    id: `lever-${slug}-${p.id}`,
    source: "lever",
    title: String(p.text || "").trim(),
    company,
    location: loc || "—",
    worldwide: /anywhere|worldwide|global/i.test(loc),
    workplace: workplaceFrom(p.workplaceType || "", loc),
    type: typeFrom(c.commitment),
    posted: Number(p.createdAt) || null,
    url: String(p.hostedUrl || ""),
    apply: String(p.applyUrl || p.hostedUrl || ""),
    tags: [c.team, c.department].filter(Boolean).map(String),
    text: text.slice(0, TEXT_KEEP),
  };
}

export function fromAshby([board, company], j) {
  const loc = [j.location, ...(Array.isArray(j.secondaryLocations) ? j.secondaryLocations.map((s) => s.location) : [])].filter(Boolean).join(", ");
  return {
    id: `ashby-${board}-${j.id || j.jobUrl}`,
    source: "ashby",
    title: String(j.title || "").trim(),
    company,
    location: loc || (j.isRemote ? "Remote" : "—"),
    worldwide: /anywhere|worldwide|global/i.test(loc),
    workplace: j.workplaceType === "Hybrid" ? "hybrid" : j.workplaceType === "Remote" || (j.isRemote && j.workplaceType !== "OnSite") ? "remote" : "onsite",
    type: typeFrom(j.employmentType),
    salary: String(j.compensation?.compensationTierSummary || "").slice(0, 80),
    posted: Date.parse(j.publishedAt) || null,
    url: String(j.jobUrl || ""),
    apply: String(j.applyUrl || j.jobUrl || ""),
    tags: [j.department, j.team].filter(Boolean).map(String),
    text: String(j.descriptionPlain || htmlToText(j.descriptionHtml || "")).slice(0, TEXT_KEEP),
  };
}

export function fromWorkable([account, company], j) {
  const locs = Array.isArray(j.locations) && j.locations.length ? j.locations : [j];
  const loc = locs.map((l) => [l.city, l.country || l.country_name].filter(Boolean).join(", ")).filter(Boolean).join(" · ");
  const remote = Boolean(j.telecommuting) || locs.some((l) => l.telecommuting || /remote/i.test(l.workplace_type || ""));
  return {
    id: `workable-${account}-${j.shortcode}`,
    source: "workable",
    title: String(j.title || "").trim(),
    company: String(j.company || company),
    location: loc || (remote ? "Remote" : "—"),
    worldwide: false,
    workplace: /hybrid/i.test(locs.map((l) => l.workplace_type || "").join(" ")) ? "hybrid" : remote ? "remote" : "onsite",
    type: typeFrom(j.employment_type),
    posted: Date.parse(j.published_on || j.created_at) || null,
    url: String(j.url || j.shortlink || `https://apply.workable.com/${account}/j/${j.shortcode}/`),
    apply: String(j.application_url || j.url || j.shortlink || `https://apply.workable.com/${account}/j/${j.shortcode}/`),
    tags: [j.department].filter(Boolean).map(String),
    text: htmlToText(j.description || "").slice(0, TEXT_KEEP),
    detail: j.description ? undefined : { kind: "workable", board: account, id: String(j.shortcode) },
  };
}

/* ---------- Fetching ---------- */

const UA = "HiringTracker/1.0 (+https://github.com/yaseen369/hiring-tracker)";

async function getJson(url) {
  const res = await fetch(url, { headers: { accept: "application/json", "user-agent": UA }, signal: AbortSignal.timeout(9000) });
  if (!res.ok) throw new Error(`${new URL(url).hostname} answered ${res.status}`);
  return res.json();
}

export const BOARD_URL = {
  greenhouse: (b) => `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(b)}/jobs`,
  lever: (b) => `https://api.lever.co/v0/postings/${encodeURIComponent(b)}?mode=json&limit=150`,
  ashby: (b) => `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(b)}?includeCompensation=true`,
  workable: (b) => `https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(b)}`,
};

/** One company's open jobs. */
export async function loadBoard(kind, entry) {
  const data = await getJson(BOARD_URL[kind](entry[0]));
  if (kind === "greenhouse") return (data.jobs || []).map((j) => fromGreenhouse(entry, j));
  if (kind === "lever") return (Array.isArray(data) ? data : []).map((p) => fromLever(entry, p));
  if (kind === "ashby") return (data.jobs || []).filter((j) => j.isListed !== false).map((j) => fromAshby(entry, j));
  if (kind === "workable") return (data.jobs || []).map((j) => fromWorkable([entry[0], data.name || entry[1]], j));
  return [];
}

/** Every job of one part's companies, plus which companies didn't answer. */
export async function loadPart(kind, part) {
  const list = COMPANIES[kind].slice(part * PART_SIZE[kind], (part + 1) * PART_SIZE[kind]);
  // Workable answers "too many requests" when asked about several accounts at once, so ask it one at a time.
  const settled = kind === "workable"
    ? await list.reduce(async (acc, entry) => [...(await acc), await loadBoard(kind, entry).then((value) => ({ status: "fulfilled", value }), (reason) => ({ status: "rejected", reason }))], Promise.resolve([]))
    : await Promise.allSettled(list.map((entry) => loadBoard(kind, entry)));
  const jobs = [];
  const missing = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") jobs.push(...r.value);
    else missing.push(list[i][1]);
  });
  if (missing.length === list.length) throw new Error(`no company answered (${missing.slice(0, 3).join(", ")}…)`);
  return { jobs: jobs.filter((j) => j.title && j.url), missing };
}

/** The full text of a job whose list didn't include it (Greenhouse, Workable). */
export async function boardDetail(kind, board, id) {
  if (!/^[\w.-]{1,80}$/.test(board) || !/^[\w-]{1,40}$/.test(id)) throw new Error("bad job");
  if (kind === "greenhouse") {
    const j = await getJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs/${encodeURIComponent(id)}`);
    return { text: htmlToText(decodeEntities(String(j.content || ""))), company: j.company_name || "" };
  }
  if (kind === "workable") {
    const data = await getJson(`https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(board)}?details=true`);
    const j = (data.jobs || []).find((x) => String(x.shortcode) === id);
    if (!j) throw new Error("job not found");
    return { text: htmlToText(String(j.description || "")), company: data.name || "" };
  }
  throw new Error("no details for this site");
}
