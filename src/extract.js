// Reading a job post from a link. Kept free of Worker-only APIs so it can be unit tested.

export const FETCH_LIMITS = {
  timeoutMs: 10_000,
  maxBytes: 2_000_000,
  maxText: 8000,
};

/**
 * Only public http(s) addresses on the default ports. No IP literals for
 * private, loopback or link-local ranges, no localhost, no credentials in the URL.
 * Returns a URL object or null.
 */
export function checkJobUrl(input) {
  let url;
  try {
    url = new URL(String(input || "").trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "80" && url.port !== "443") return null;
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host.includes(".") && !host.includes(":")) return null; // "localhost", single labels
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp)$/.test(host)) return null;
  if (isPrivateIp(host)) return null;
  return url;
}

function isPrivateIp(host) {
  const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  if (host.includes(":")) {
    // Any IPv6 literal: block loopback, link-local, unique-local and mapped addresses; allow nothing else either,
    // since job sites are always reached by name.
    return true;
  }
  return false;
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", bull: "•" };

export function decodeEntities(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** Turns an HTML fragment into readable plain text with line breaks. */
export function htmlToText(html) {
  return decodeEntities(
    String(html)
      .replace(/<(script|style|noscript|svg|template|iframe)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<li[^>]*>/gi, "\n- ")
      .replace(/<(br|\/p|\/div|\/h[1-6]|\/li|\/ul|\/ol|\/tr|\/section|\/article|p|div|h[1-6]|ul|ol|tr|section|article)[^>]*>/gi, "\n")
      .replace(/<\/?(b|i|em|strong|span|a|code|u|small|sup|sub|mark)(\s[^>]*)?>/gi, "")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function findJobPosting(node) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const hit = findJobPosting(n);
      if (hit) return hit;
    }
    return null;
  }
  const type = node["@type"];
  if (type === "JobPosting" || (Array.isArray(type) && type.includes("JobPosting"))) return node;
  if (node["@graph"]) return findJobPosting(node["@graph"]);
  return null;
}

function metaContent(html, name) {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0];
  return tag ? decodeEntities(tag.match(/content=["']([^"']*)["']/i)?.[1] || "") : "";
}

/**
 * Pulls the job post out of a page. Prefers schema.org JobPosting data
 * (used by most job boards), then the main page text.
 * Returns { title, company, text, source } or null.
 */
export function extractJob(html) {
  if (!html) return null;

  // 1. Structured data
  const blocks = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) || [];
  for (const block of blocks) {
    const json = block.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "").trim();
    let data;
    try {
      data = JSON.parse(json);
    } catch {
      continue;
    }
    const job = findJobPosting(data);
    if (job && job.description) {
      const title = decodeEntities(String(job.title || "")).trim();
      const company = decodeEntities(String(job.hiringOrganization?.name || "")).trim();
      const body = htmlToText(decodeEntities(String(job.description)));
      const head = [title, company].filter(Boolean).join(" · ");
      const text = [head, body].filter(Boolean).join("\n\n");
      if (body.length >= 80) return { title, company, text: text.slice(0, FETCH_LIMITS.maxText), source: "structured" };
    }
  }

  // 2. Page text: prefer <main> or <article>, else <body>
  const title = decodeEntities(metaContent(html, "og:title") || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
  const region =
    html.match(/<main[\s\S]*?<\/main>/i)?.[0] ||
    html.match(/<article[\s\S]*?<\/article>/i)?.[0] ||
    html.match(/<body[\s\S]*?<\/body>/i)?.[0] ||
    html;
  const cleaned = region.replace(/<(nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, " ");
  const body = htmlToText(cleaned);
  const description = metaContent(html, "og:description") || metaContent(html, "description");
  const text = [title, body.length >= 200 ? body : [description, body].filter(Boolean).join("\n\n")].filter(Boolean).join("\n\n");
  if (body.length < 200 && description.length < 200) return null;
  return { title, company: "", text: text.slice(0, FETCH_LIMITS.maxText), source: "page" };
}

/** Heuristic: does the text look like a sign-in wall or bot check rather than a job post? */
export function looksBlocked(text) {
  const t = text.toLowerCase();
  const signs = ["sign in to", "log in to", "join now", "verify you are human", "are you a robot", "captcha", "access denied", "enable javascript", "cloudflare ray id"];
  const jobWords = ["responsibilit", "requirement", "qualification", "experience", "skills", "المتطلبات", "المهام", "الخبرة", "المؤهلات"];
  return signs.some((s) => t.includes(s)) && !jobWords.some((w) => t.includes(w));
}
