// Static site generator. GitHub Actions runs this file on every push and once a week.
// Local test: node scripts/generate.mjs   (output goes to dist/)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as L from "./lib.mjs";
import { TOOLS, STATIC_PAGES } from "./content.mjs";
import { OLD_HEX, OLD_SIGNS, OLD_ANIMALS, OLD_STARS, OLD_PALACES, OLD_TOOLS, OLD_ACTIVITIES } from "./redirects.mjs";
import { loadPosts, markdown, TOOL_PATHS } from "./blog.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist");

// ---------- Settings (site.config.json is optional: defaults are used when it is missing) ----------
const DEFAULTS = {
  name: "Lucky Almanac", tagline: "Lunar Calendar & Astrology", siteUrl: "", contact: "", googleSiteVerification: "", adsenseClient: "",
  stats: { firebaseDatabaseURL: "", firebaseApiKey: "" }, calendar: "CN", preview: null,
  calendarFrom: 2000, calendarTo: 2035, indexDaysFrom: 2024, indexDaysTo: 2030, ageFrom: 1940, ageTo: 2030,
  luckyDaysFrom: "2026-01", luckyDaysTo: "2028-12", newYearFrom: 2024, newYearTo: 2035,
};
let cfg = { ...DEFAULTS };
try { cfg = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8")) }; }
catch (e) { console.warn(`site.config.json ${e.code === "ENOENT" ? "not found" : "could not be read"}: using the default settings.`); }

const SITE = String(process.env.SITE_URL || cfg.siteUrl || "http://localhost:8000").replace(/\/+$/, "");
const BASE = (process.env.BASE_PATH !== undefined ? process.env.BASE_PATH : new URL(SITE).pathname).replace(/\/+$/, "") + "/";
const HOST = new URL(SITE).hostname;
// Preview builds (github.io, pages.dev, "preview": true or the PREVIEW=true variable) are hidden from search engines,
// so only the final domain gets indexed.
const ENV_PREVIEW = String(process.env.PREVIEW || "").toLowerCase();
// Cloudflare Pages tells the build which branch it is building. Anything other than the production branch
// (default "main"; set PRODUCTION_BRANCH to change it) is a preview, even if SITE_URL was copied from production.
const CF_PREVIEW = process.env.CF_PAGES === "1" && !!process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || "main");
const PREVIEW = ENV_PREVIEW === "true" || (ENV_PREVIEW !== "false" && (CF_PREVIEW || cfg.preview === true || (cfg.preview !== false && /\.(github\.io|pages\.dev)$/i.test(HOST))));
const NAME = cfg.name || "Lucky Almanac", TAGLINE = cfg.tagline || DEFAULTS.tagline, CAL = cfg.calendar || "CN";
const Y0 = cfg.calendarFrom, Y1 = cfg.calendarTo, IX0 = cfg.indexDaysFrom, IX1 = cfg.indexDaysTo;
const AGE0 = cfg.ageFrom, AGE1 = cfg.ageTo, NY0 = cfg.newYearFrom, NY1 = cfg.newYearTo;
const [LD0, LD1] = [cfg.luckyDaysFrom || cfg.goodDaysFrom || DEFAULTS.luckyDaysFrom, cfg.luckyDaysTo || cfg.goodDaysTo || DEFAULTS.luckyDaysTo];
const NOW_Y = new Date().getFullYear();
const STATS = cfg.stats && cfg.stats.firebaseDatabaseURL ? { databaseURL: String(cfg.stats.firebaseDatabaseURL).trim(), apiKey: String(cfg.stats.firebaseApiKey || "").trim() } : null;
const ADS = /^ca-pub-\d{10,20}$/.test(String(cfg.adsenseClient || "").trim()) ? String(cfg.adsenseClient).trim() : "";
const CAL_NAME = { CN: "Chinese calendar (UTC+8)", VN: "Vietnamese calendar (UTC+7)", KR: "Korean calendar (UTC+9)" }[CAL] || "Chinese calendar (UTC+8)";
const CAL_TZ = { CN: 8, VN: 7, KR: 9 }[CAL] || 8;

const u = (p = "") => BASE + p;
const abs = (p = "") => SITE + "/" + p;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const slug = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const clip = (s, n = 158) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const tcase = (s) => s.replace(/\b(?!and\b|of\b|&)([a-z])/g, (m) => m.toUpperCase());
// Plain-text fields (titles, descriptions, headings) only need the site name; render() escapes them.
const nm = (t) => String(t || "").replaceAll("{name}", NAME);
const fill = (html) => String(html || "").replaceAll("{name}", esc(NAME)).replaceAll("{base}", BASE).replaceAll("{contact}", cfg.contact ? `<a href="mailto:${esc(cfg.contact)}">${esc(cfg.contact)}</a>` : "contact details will be published here soon")
  .replaceAll("{ads}", ADS ? `<h2>Advertising</h2><p>This site shows ads served by Google AdSense. Google and its partners may use cookies to show ads based on your visits to this and other websites. You can opt out of personalized advertising in <a href="https://adssettings.google.com" rel="nofollow">Google's Ad Settings</a>. Visitors in the European Economic Area, the UK and Switzerland are asked for consent first.</p>` : "");
const { fmtLong, fmtShort, ordinal, lunarMonthName, yearInfo, WEEKDAYS, MONTHS, daysIn: dim } = L;
const hash = (f) => crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, f))).digest("hex").slice(0, 8);
// Required files: say clearly which one is missing instead of failing with a stack trace.
for (const f of ["assets/site.css", "assets/app.js", "assets/cal.js", "scripts/lib.mjs"]) if (!fs.existsSync(path.join(ROOT, f))) { console.error(`Missing required file: ${f}. Run "node scripts/build.mjs" (needs esbuild) or restore it from the full project.`); process.exit(1); }
if (STATS && !fs.existsSync(path.join(ROOT, "assets/stats.js"))) { console.error('Missing assets/stats.js, needed because the visitor counter is enabled in site.config.json ("stats").'); process.exit(1); }
const V_CSS = hash("assets/site.css"), V_JS = hash("assets/app.js"), V_CAL = hash("assets/cal.js"), V_ST = STATS ? hash("assets/stats.js") : "";

// Tools that only need the light calendar bundle.
const CAL_KEYS = new Set(["today", "calendar", "convert", "lucky-days", "zodiac", "profile"]);
const sitemaps = { "calendar-days": [], pages: [], blog: [] };
let pageCount = 0;

// ---------- Page frame ----------
const NAV = [["chinese-calendar/", "Calendar"], ["auspicious-days/", "Auspicious Days"], ["chinese-zodiac/", "Chinese Zodiac"], ["zi-wei-dou-shu/", "Zi Wei"], ["bazi/", "BaZi"], ["i-ching/", "I Ching"], ["tarot/", "Tarot"], ["blog/", "Blog"]];
const FOOT = [
  ["Calendar", [["", "Lunar calendar today"], ["chinese-calendar/", "Monthly calendar"], ["calendar/", "Calendar by year"], ["lunar-date-converter/", "Lunar date converter"], ["auspicious-days/", "Auspicious days finder"], ["lucky-days/", "Lucky days by month"], ["chinese-new-year/", "Chinese New Year dates"]]],
  ["Chinese astrology", [["chinese-zodiac/", "Chinese zodiac"], ["chinese-zodiac-compatibility/", "Zodiac compatibility"], ["zi-wei-dou-shu/", "Zi Wei Dou Shu chart"], ["zi-wei-dou-shu/guide/", "Zi Wei stars & palaces"], ["bazi/", "BaZi calculator"]]],
  ["Divination", [["i-ching/", "I Ching reading"], ["i-ching/hexagrams/", "64 hexagrams"], ["tarot/", "Tarot reading"], ["tarot/cards/", "78 tarot cards"], ["palm-reading/", "Palm reading"], ["face-reading/", "Face reading"]]],
  ["Astrology & more", [["birth-chart/", "Birth chart"], ["zodiac-signs/", "12 zodiac signs"], ["numerology/", "Numerology"], ["blog/", "Articles"], ["about/", "About"], ["methodology/", "How we calculate"], ["contact/", "Contact"], ["privacy/", "Privacy"], ["terms/", "Terms"]]],
];
const BR_H = L.BRANCHES_HAN, BR_E = L.ANIMALS.map((a) => a.name);
const WHEEL = (() => {
  const c = 300; let g = "";
  for (let i = 0; i < 24; i++) g += `<line x1="${c}" y1="${c - 262}" x2="${c}" y2="${c - (i % 2 ? 252 : 244)}" transform="rotate(${i * 15} ${c} ${c})"/>`;
  for (let i = 0; i < 12; i++) g += `<line x1="${c}" y1="${c - 150}" x2="${c}" y2="${c - 205}" transform="rotate(${i * 30 + 15} ${c} ${c})"/>`;
  let t = "";
  for (let i = 0; i < 12; i++) t += `<g transform="rotate(${i * 30} ${c} ${c})"><text x="${c}" y="${c - 222}" class="wh">${BR_H[i]}</text><text x="${c}" y="${c - 170}" class="wv">${BR_E[i]}</text></g>`;
  return `<svg class="wheel-bg" viewBox="0 0 600 600" aria-hidden="true" focusable="false"><g fill="none"><circle cx="${c}" cy="${c}" r="290"/><circle cx="${c}" cy="${c}" r="262"/><circle cx="${c}" cy="${c}" r="205"/><circle cx="${c}" cy="${c}" r="150"/><circle cx="${c}" cy="${c}" r="70"/></g><g class="ticks">${g}</g>${t}<text x="${c}" y="${c + 18}" class="wc">☯</text></svg>`;
})();
// The home page "Today" card is pre-filled at build time (Chinese calendar, China date) so it has its final size
// before the script runs: no layout shift, and search engines see real content. The script then refreshes every
// field for the visitor's own date and calendar region. The site rebuilds several times a day.
function heroPrefill() {
  const CAL_LABEL = { CN: "Chinese lunar calendar (UTC+8)", VN: "Vietnamese lunar calendar (UTC+7)", KR: "Korean lunar calendar (UTC+9)" };
  const off = { CN: 8, VN: 7, KR: 9 }[CAL] ?? 8;
  const s = new Date(Date.now() + off * 3600e3).toISOString().slice(0, 10), [y, m, d] = s.split("-").map(Number);
  if (y < Y0 || y > Y1) return null;
  const D = L.dayDetail(s, CAL), Lu = D.lunar, Y = L.yearInfo(Lu.year);
  const solar = new Intl.DateTimeFormat("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
  let next = "";
  const fests = [];
  for (const ly of [y - 1, y, y + 1]) for (const [k, name] of Object.entries(L.FESTIVALS.lunar)) {
    const [fd, fm] = k.split("/").map(Number);
    try { const r = L.AL.toSolar({ year: ly, month: fm, day: fd, leap: false }, { country: CAL }); if (r.date >= s) fests.push({ name: L.lunarFestivalName(k, CAL), date: r.date }); } catch { /* skip */ }
  }
  fests.sort((a, b) => a.date.localeCompare(b.date));
  if (fests[0]) {
    const f = fests[0], n = Math.round((Date.parse(f.date + "T00:00:00Z") - Date.parse(s + "T00:00:00Z")) / 864e5);
    const fd = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(f.date + "T00:00:00Z"));
    next = n === 0 ? `Today is <b>${esc(f.name)}</b>` : `<b>${n} day${n === 1 ? "" : "s"}</b> to ${esc(f.name)} <span>(${fd})</span>`;
  }
  return {
    s, verdictClass: D.spirit.good ? "good" : "bad",
    moon: L.moonSvg(Lu.day), lday: String(Lu.day), lmonth: esc(`${L.lunarMonthName(Lu)} · Year of the ${Y.title}`),
    verdict: `<b>${D.spirit.good ? "Auspicious day" : "Inauspicious day"}</b> · ${D.spirit.good ? "Yellow Path" : "Black Path"} (${esc(D.spirit.name)})`,
    hours: `<b>Lucky hours:</b> ${D.hours.filter((h) => h.auspicious).map((h) => `${esc(h.animal)} ${h.range.replace("-", "–")}`).join(" · ")}`,
    solar, canchi: esc(`${D.dp.label} day · ${Lu.monthName} month · ${Lu.yearName} year`),
    than: `<span class="tag">${esc(D.officer.name)} officer</span><span class="tag">Clashes with ${esc(D.clash.name)}</span><span class="tag">${esc(D.term.current.name)}</span>`,
    next, link: `calendar/${s.slice(0, 4)}/${s.slice(5, 7)}/${s.slice(8, 10)}/`, cal: `Date follows your device's local time · ${CAL_LABEL[CAL] || CAL_LABEL.CN}`,
  };
}
const HERO_WIDGET = () => {
  const H = heroPrefill() || { verdictClass: "", moon: "", lday: "·", lmonth: "Calculating…", verdict: "", hours: "", solar: "", canchi: "", than: "", next: "", link: "calendar/", cal: "" };
  return `<div class="today" id="tc-hero" aria-live="polite">
<div class="t-top"><div class="moonbox" data-h="moon">${H.moon}</div><div><div class="t-label">Lunar date today</div><div class="t-lday" data-h="lday">${H.lday}</div><div class="t-lmonth" data-h="lmonth">${H.lmonth}</div></div></div>
<div class="t-verdict ${H.verdictClass}" data-h="verdict">${H.verdict}</div>
<div class="t-hours" data-h="hours">${H.hours}</div>
<div class="t-solar" data-h="solar">${H.solar}</div><div class="t-canchi" data-h="canchi">${H.canchi}</div><div class="t-tags" data-h="than">${H.than}</div>
<div class="t-clock"><span class="t-time" data-h="clock"><i class="td">-</i><i class="td">-</i><i class="tc">:</i><i class="td">-</i><i class="td">-</i><small><i class="tc">:</i><i class="td">-</i><i class="td">-</i></small></span><span class="t-hour" data-h="hour">&nbsp;</span></div>
<div class="t-next" data-h="next">${H.next}</div>
<a class="btn gold block" data-h="link" href="${u(H.link)}">See today in detail →</a>
<div class="t-cal" data-h="cal">${H.cal}</div></div>`;
};
const ldJson = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

function render({ p, title, desc, h1, lead = "", body = "", crumbs = [], schema = [], noindex = false, app = null, home = false, ogImage = "", ogType = "website", extraHead = "" }) {
  // Keep titles short for search results: drop the brand suffix when it would push the title past 70 characters.
  const fullTitle = (title + " | " + NAME).length <= 70 || home ? `${title} | ${NAME}` : title;
  const bc = crumbs.length ? [["", "Home"], ...crumbs] : [];
  const ld = [...schema];
  if (bc.length) ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [...bc, [p, h1]].map(([cp, nm], i) => ({ "@type": "ListItem", position: i + 1, name: nm, item: abs(cp) })) });
  if (home) ld.push({ "@context": "https://schema.org", "@type": "WebSite", name: NAME, alternateName: `${NAME} – ${TAGLINE}`, url: abs(""), inLanguage: "en" });
  // Who publishes the site (home, About and Contact pages): helps search engines connect the brand, logo and contact.
  if (home || p === "about/" || p === "contact/") ld.push({ "@context": "https://schema.org", "@type": "Organization", name: NAME, url: abs(""), logo: abs("assets/icon-512.png"),
    ...(cfg.contact ? { email: String(cfg.contact), contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: String(cfg.contact), availableLanguage: ["English"] } } : {}) });
  const robots = PREVIEW || noindex ? "noindex,follow" : "index,follow,max-image-preview:large";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(clip(desc))}">
<link rel="canonical" href="${esc(abs(p))}">
<meta name="robots" content="${robots}">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${esc(NAME)}"><meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(clip(desc))}"><meta property="og:url" content="${esc(abs(p))}">
<meta property="og:image" content="${esc(ogImage || abs("assets/og.png"))}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">${extraHead}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u("assets/favicon.svg")}" type="image/svg+xml"><link rel="apple-touch-icon" href="${u("assets/apple-touch-icon.png")}">
<link rel="manifest" href="${u("manifest.webmanifest")}"><meta name="theme-color" content="#0e1330">
${home && cfg.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(cfg.googleSiteVerification)}">\n` : ""}<link rel="preload" href="${u("assets/fonts/dm-sans.woff")}" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="${u("assets/site.css")}?v=${V_CSS}">
<script>try{var S=localStorage,O="thienco:",N="luckyalmanac:",K=[],i,k;for(i=0;i<S.length;i++){k=S.key(i);if(k&&k.indexOf(O)===0)K.push(k)}for(i=0;i<K.length;i++){k=N+K[i].slice(O.length);if(S.getItem(k)==null)S.setItem(k,S.getItem(K[i]));S.removeItem(K[i])}var t=S.getItem("luckyalmanac:theme");if(t)document.documentElement.dataset.theme=JSON.parse(t)}catch(e){}</script>
${ADS ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS)}" crossorigin="anonymous"></script>\n` : ""}${ld.map(ldJson).join("\n")}
</head><body>
<a class="skip" href="#main-content">Skip to content</a>
<header class="site-h"><div class="wrap hb">
<a class="brand" href="${u()}"><span class="logo" aria-hidden="true">☯</span> ${esc(NAME)}</a>
<nav class="nav" aria-label="Main menu">${NAV.map(([h, t]) => `<a href="${u(h)}">${t}</a>`).join("")}</nav>
<details class="mnav"><summary aria-label="Open menu">☰</summary><div class="mnav-in">${FOOT.map(([g, items]) => `<div><b>${g}</b>${items.map(([h, t]) => `<a href="${u(h)}">${t}</a>`).join("")}</div>`).join("")}</div></details>
<button class="theme-btn" type="button" aria-label="Switch light or dark theme" onclick="var d=document.documentElement,t=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=t;try{localStorage.setItem('luckyalmanac:theme',JSON.stringify(t))}catch(e){}">☾</button>
</div></header>
${STATS ? `<div class="statbar" id="tc-stats" hidden><div class="wrap"><span class="live" aria-hidden="true"></span><b data-s="online">—</b> online now <span class="sep">·</span> Today <b data-s="today">—</b> visits <span class="sep">·</span> Total <b data-s="total">—</b> visits</div></div>` : ""}
<div class="hero${home ? " hero-home" : ""}"><div class="stars" aria-hidden="true"></div>${WHEEL}
<div class="wrap hero-in"><div class="hero-text">
${bc.length ? `<nav class="crumbs" aria-label="Breadcrumb">${bc.map(([cp, nm]) => `<a href="${u(cp)}">${esc(nm)}</a>`).join(" › ")} › <span>${esc(h1)}</span></nav>` : ""}
<h1>${home && h1.includes(": ") ? `${esc(h1.split(": ")[0])}: <span class="h1-tail">${esc(h1.split(": ").slice(1).join(": "))}</span>` : esc(h1)}</h1>
${lead ? `<p class="lead">${lead}</p>` : ""}
</div>${home ? HERO_WIDGET() : ""}</div></div>
<main id="main-content" class="wrap">
${home ? `<h2 class="sec-h">Today in detail</h2>` : ""}
${app ? `<div id="tc-app" class="tc-app" data-app="${esc(app)}"><noscript><p class="card">This tool needs JavaScript.</p></noscript><p class="muted">Loading the tool…</p></div>` : ""}
${body}
</main>
<footer class="site-f"><div class="wrap">
<div class="fgrid">${FOOT.map(([g, items]) => `<div><b>${g}</b>${items.map(([h, t]) => `<a href="${u(h)}">${t}</a>`).join("")}</div>`).join("")}</div>
<p class="small">Calendar, astrology and divination content is for cultural interest and reflection only. It is not medical, financial or legal advice.</p>
<p class="small">© ${NOW_Y} ${esc(NAME)} · <a href="${u("THIRD-PARTY-LICENSES.txt")}">Open-source licenses</a></p>
</div></footer>
<script>(function(){var t=new Date(),y=t.getFullYear();if(y<${Y0}||y>${Y1})return;var M=${JSON.stringify(MONTHS)},p=function(n){return(n<10?"0":"")+n};var c=null;try{c=JSON.parse(localStorage.getItem("luckyalmanac:calendar"))}catch(e){}var ds=y+"-"+p(t.getMonth()+1)+"-"+p(t.getDate());document.querySelectorAll("[data-today-link]").forEach(function(a){a.href=c&&c!==${JSON.stringify(CAL)}?"${u("chinese-calendar/")}?d="+ds:"${u("calendar/")}"+ds.replace(/-/g,"/")+"/";a.textContent=a.getAttribute("data-today-link").replace("{d}",M[t.getMonth()]+" "+t.getDate()+", "+y)});document.querySelectorAll("[data-countdown]").forEach(function(el){var d=Math.ceil((Date.parse(el.getAttribute("data-countdown")+"T00:00:00")-t)/864e5);el.textContent=d>1?d+" days to go":d===1?"Tomorrow!":d===0?"It's today!":"This date has passed."})})();</script>
${STATS ? `<script>window.TC_STATS=${JSON.stringify(STATS).replace(/</g, "\\u003c")};</script>\n<script type="module" src="${u("assets/stats.js")}?v=${V_ST}"></script>` : ""}
${app ? `<script>window.TC={name:${JSON.stringify(NAME)},base:${JSON.stringify(BASE)},page:${JSON.stringify(app)},y0:${Y0},y1:${Y1},cal:${JSON.stringify(CAL)}};</script>\n${CAL_KEYS.has(app) ? `<script src="${u("assets/cal.js")}?v=${V_CAL}" defer></script>` : `<script src="${u("assets/app.js")}?v=${V_JS}" defer></script>`}` : ""}
</body></html>`;
}
function write(p, html, opts = {}) {
  const file = p.endsWith(".html") ? path.join(OUT, p) : path.join(OUT, p, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  pageCount++;
  if (!opts.noindex && !p.endsWith(".html")) sitemaps[opts.map || "pages"].push({ loc: abs(p), lastmod: opts.lastmod || "" });
}
function page(o) { write(o.p, render(o), { noindex: o.noindex, map: o.map, lastmod: o.lastmod }); }

// ---------- Blog ----------
// BLOG_NOW lets you preview the blog as it will look on a later date, e.g. BLOG_NOW=2027-01-01T00:00:00+09:00
const BLOG_TIME = process.env.BLOG_NOW ? new Date(process.env.BLOG_NOW) : new Date();
const BLOG = loadPosts(ROOT, BLOG_TIME);
// When a post last changed: its updatedAt if that is after publishedAt and not in the future, otherwise publishedAt.
// Used for the sitemap <lastmod>, the "Updated" line, article:modified_time and dateModified, so all four always agree.
const postModified = (P) => { const t = P.updatedAt ? Date.parse(P.updatedAt) : NaN; return t > P.time && t <= BLOG_TIME.getTime() ? String(P.updatedAt) : P.publishedAt; };
const newestModified = (list) => list.reduce((best, P) => { const m = postModified(P); return !best || Date.parse(m) > Date.parse(best) ? m : best; }, "");

// ---------- Content helpers ----------
const ACT = Object.fromEntries(L.ACTIVITIES.map((a) => [a.id, a]));
const dayPath = (y, m, d) => `calendar/${y}/${pad(m)}/${pad(d)}/`;
const inCal = (y) => y >= Y0 && y <= Y1;
const dayLink = (y, m, d, text) => (inCal(y) ? `<a href="${u(dayPath(y, m, d))}">${text}</a>` : text);
const isoLink = (s, text) => { const [y, m, d] = s.split("-").map(Number); return dayLink(y, m, d, text ?? fmtLong(s)); };
const pill = (v) => `<span class="pill ${v.c}">${v.t}</span>`;
const ldInRange = (y, m) => { const k = `${y}-${pad(m)}`; return k >= LD0 && k <= LD1; };
const nyLink = (y, text) => (y >= NY0 && y <= NY1 ? `<a href="${u(`chinese-new-year/${y}/`)}">${text}</a>` : text);
const zyLink = (y, text) => (y >= AGE0 && y <= AGE1 ? `<a href="${u(`chinese-zodiac/${y}/`)}">${text}</a>` : text);
const animalLink = (bi) => `<a href="${u(`chinese-zodiac/${L.ANIMALS[bi].slug}/`)}">${L.ANIMALS[bi].name}</a>`;
const lunarShort = (Ln) => `${Ln.month}${Ln.leap ? "L" : ""}/${Ln.day}`;
const range = (h) => h.range.replace("-", "–");
const newYear = (y, c = CAL) => L.newYearOf(y, c);
const elementGist = (el) => L.ELEMENTS[el].meaning.split(". ")[0].toLowerCase() + ".";
const why = (x) => `<ul class="dr-why">${x.why.map((w) => `<li class="${w.n > 0 ? "p" : w.n < 0 ? "n" : ""}">${w.n > 0 ? "+" : w.n < 0 ? "−" : "·"} ${esc(w.t)}</li>`).join("")}</ul>`;

// ---------- Day pages ----------
function dayPage(y, m, d) {
  const s = L.iso(y, m, d), D = L.dayDetail(s, CAL), Ln = D.lunar, O = D.officer, Y = yearInfo(Ln.year);
  const scores = L.ACTIVITIES.map((a) => ({ a, ...L.scoreDay(D, a.id, null) }));
  const good = scores.filter((x) => x.s >= 2).map((x) => x.a.short.toLowerCase()), bad = scores.filter((x) => x.s <= -3).map((x) => x.a.short.toLowerCase());
  const gh = D.hours.filter((h) => h.auspicious), bh = D.hours.filter((h) => !h.auspicious);
  const favors = L.ACTIVITIES.filter((a) => O.good.includes(a.id)).map((a) => a.short), avoid = L.ACTIVITIES.filter((a) => O.bad.includes(a.id)).map((a) => a.short);
  const drags = [!D.spirit.good && "it is a Black Path day", !D.mansion.lucky && "its lunar mansion is unlucky", D.sanNiang && "it is a San Niang Sha day", D.yueJi && "it is a moon taboo day"].filter(Boolean);
  const conflict = scores.filter((x) => O.good.includes(x.a.id) && x.s < 2).map((x) => x.a.short.toLowerCase());
  const prev = L.addDays(s, -1), next = L.addDays(s, 1);
  const [py, pm, pd] = prev.split("-").map(Number), [ny, nm, nd] = next.split("-").map(Number);
  const others = [["VN", "Vietnamese"], ["KR", "Korean"]].filter(([c]) => c !== CAL).map(([c, n]) => [n, L.AL.toLunar(s, { country: c })]).filter(([, o]) => o.day !== Ln.day || o.month !== Ln.month || o.leap !== Ln.leap);
  const nice = fmtLong(s), wd = WEEKDAYS[D.wd];
  const title = `Chinese Calendar ${nice}: Lunar ${lunarShort(Ln)} (${D.dp.label})`;
  const desc = `${wd}, ${nice} is day ${Ln.day} of the ${lunarMonthName(Ln)}, a ${D.spirit.good ? "Yellow Path (auspicious)" : "Black Path (inauspicious)"} day with the ${O.name} officer. Lucky hours, what to do and avoid.`;
  const body = `
<div class="daycard dc-big">
 <div class="dc-verdict ${D.spirit.good ? "good" : "bad"}"><b>${D.spirit.good ? "Auspicious day" : "Inauspicious day"}</b><span>${D.spirit.good ? "Yellow Path (Huang Dao)" : "Black Path (Hei Dao)"} · ${D.spirit.name} <span class="han">${D.spirit.han}</span></span></div>
 <div class="dc-top"><div class="dc-solar"><div class="dc-wd">${wd}</div><div class="dc-num">${d}</div><div class="dc-my">${MONTHS[m - 1]} ${y}</div></div>
 <div class="dc-lunar"><div class="dc-wd">Lunar date</div><div class="dc-num lunar">${Ln.day}</div><div class="dc-my">${cap(lunarMonthName(Ln))}, ${Y.label}</div></div></div>
 ${D.fest.length ? `<div class="dc-le">${D.fest.map(esc).join(" · ")}</div>` : ""}
 <div class="dc-grid"><div><span>Day pillar</span><b>${D.dp.label}</b><em>${D.dp.naYin}</em></div><div><span>Month pillar</span><b>${Ln.monthName}</b></div><div><span>Year</span><b>${Ln.yearName}</b><em>Year of the ${Y.title}</em></div><div><span>Solar term</span><b>${D.term.current.name}</b><em>${esc(D.termMeaning)}</em></div></div>
 <div class="dc-tags"><span class="tag">${O.name} officer <span class="han">${O.han}</span></span><span class="tag ${D.mansion.lucky ? "good" : "bad"}">Mansion: ${D.mansion.name}</span>${D.sanNiang ? `<span class="tag bad">San Niang Sha</span>` : ""}${D.yueJi ? `<span class="tag bad">Moon taboo day</span>` : ""}<span class="tag">Clashes with ${D.clash.name}</span></div>
</div>
<p>${nice} is <b>day ${Ln.day} of the ${lunarMonthName(Ln)}</b> in the Chinese calendar, in the ${Y.label} year (Year of the ${Y.title}). The day pillar is ${D.dp.label} (${D.dp.naYin}). It is a ${D.spirit.good ? "Yellow Path (auspicious)" : "Black Path (inauspicious)"} day ruled by the ${D.spirit.name}, with the ${O.name} (${O.pinyin}) officer: ${O.meaning}. The lunar mansion is ${D.mansion.name} in the ${D.mansion.group}, considered ${D.mansion.lucky ? "lucky" : "unlucky"}.${D.sanNiang ? " It is also a San Niang Sha day, when tradition avoids weddings and big starts." : ""}${D.yueJi ? " It is a moon taboo day (the 5th, 14th or 23rd of the lunar month)." : ""}</p>
<div class="two">
 <section class="card"><h2>Lucky hours</h2><ul class="hlist">${gh.map((h) => `<li><b>${h.animal}</b> ${range(h)} <span class="muted">${h.spiritName}</span></li>`).join("")}</ul>
 <h3>Unlucky hours</h3><p class="small">${bh.map((h) => `${h.animal} (${range(h)})`).join(", ")}</p><p class="small muted">The double hours follow local clock time wherever you are.</p></section>
 <section class="card"><h2>What to do and avoid</h2>
 <p><b>The ${O.name} officer favors:</b> ${favors.length ? favors.join(", ") : "everyday tasks"}.</p><p><b>The ${O.name} officer is unfavorable for:</b> ${avoid.length ? avoid.join(", ") : "nothing major"}.</p>${conflict.length ? `<p class="note">The ${O.name} officer favors ${conflict.join(", ")}, but ${drags.join(" and ")}, so the overall score stays low. See the table below.</p>` : ""}
 <p><b>Clashing sign:</b> people born in the year of the ${animalLink((D.dp.branchIndex + 6) % 12)} should think twice before choosing this day for a major event.</p></section>
</div>
<section class="card"><h2>Is ${nice} a good day?</h2>
<p>${good.length ? `Taking every factor together, the day <b>suits ${good.join(", ")}</b>.` : "Taking every factor together (the day spirit, officer, lunar mansion and taboo days), the day does not stand out for any major event."}${bad.length ? ` The score is low for ${bad.join(", ")}, so those are better avoided.` : ""}</p>
<table class="tbl"><thead><tr><th>Activity</th><th>Verdict</th><th>Points</th></tr></thead><tbody>${scores.map((x) => `<tr><td>${x.a.name}</td><td>${pill(L.verdict(x.s))}</td><td>${x.s > 0 ? "+" : ""}${x.s}</td></tr>`).join("")}</tbody></table>
<p class="small muted">Your own zodiac sign is not included here. Use the <a href="${u("auspicious-days/")}">auspicious days finder</a> to skip days that clash with you.</p></section>
<section class="card"><h2>Solar term and hexagram of the day</h2>
<p>Current solar term: <b>${D.term.current.name}</b>, which began on ${fmtLong(D.term.current.date)} at ${D.term.current.time} (UTC+${D.term.current.timeZone}). Next: <b>${D.term.next.name}</b> on ${fmtLong(D.term.next.date)} at ${D.term.next.time}.</p>
<p>Ruling hexagram (Gua Qi method): <a href="${u(hexPath(D.hex.hexagram.number))}">${D.hex.hexagram.symbol} ${D.hex.hexagram.number}. ${D.hex.hexagram.name}</a> – ${esc(L.HEX_GIST[D.hex.hexagram.number])}</p>
<p class="small muted">Lunar dates follow the ${CAL_NAME}.${others.map(([n, o]) => ` In the ${n} calendar this day is lunar ${lunarShort(o)}.`).join("")}</p></section>
<nav class="pager"><span>${inCal(py) ? `<a href="${u(dayPath(py, pm, pd))}">← ${fmtShort(prev)}</a>` : ""}</span><a href="${u(`calendar/${y}/${pad(m)}/`)}">${MONTHS[m - 1]} ${y}</a><span>${inCal(ny) ? `<a href="${u(dayPath(ny, nm, nd))}">${fmtShort(next)} →</a>` : ""}</span></nav>`;
  page({ p: dayPath(y, m, d), title, desc, h1: `Chinese Calendar for ${nice}`, body, map: "calendar-days", noindex: y < IX0 || y > IX1,
    lead: `${wd}, ${nice} is <b>day ${Ln.day} of the ${lunarMonthName(Ln)}</b>, Year of the ${Y.title}.`,
    crumbs: [["calendar/", "Calendar"], [`calendar/${y}/`, `${y}`], [`calendar/${y}/${pad(m)}/`, MONTHS[m - 1]]] });
}

// ---------- Month pages ----------
function monthPage(y, m) {
  const cells = L.monthGrid(y, m);
  const infos = []; for (let d = 1; d <= dim(y, m); d++) infos.push(L.dayInfo(L.iso(y, m, d), CAL));
  const yellow = infos.filter((I) => I.spirit.good), fest = infos.filter((I) => I.fest.length);
  const moons = infos.filter((I) => I.lunar.day === 1 || I.lunar.day === 15);
  const terms = L.AL.solarTerms(y, { lang: "en", country: CAL }).filter((t) => Number(t.date.slice(5, 7)) === m);
  const pv = m === 1 ? [y - 1, 12] : [y, m - 1], nx = m === 12 ? [y + 1, 1] : [y, m + 1];
  const mn = MONTHS[m - 1];
  const body = `
<div class="calstatic" role="table" aria-label="Calendar for ${mn} ${y}">
 <div class="cs-row cs-head" role="row">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => `<div role="columnheader">${x}</div>`).join("")}</div>
 ${Array.from({ length: cells.length / 7 }, (_, r) => `<div class="cs-row" role="row">${cells.slice(r * 7, r * 7 + 7).map((s) => { if (!s) return `<div class="cs-c empty" role="cell"></div>`; const I = L.dayInfo(s, CAL), f = I.lunar.day === 1;
   return `<a role="cell" class="cs-c ${I.wd === 0 ? "sun" : ""} ${I.spirit.good ? "hd" : ""}" href="${u(dayPath(y, m, I.d))}"><b>${I.d}</b><span class="${f ? "first" : I.lunar.day === 15 ? "full" : ""}">${f ? lunarShort(I.lunar) : I.lunar.day}</span>${I.fest.length ? `<i title="${esc(I.fest.join(", "))}">★</i>` : ""}</a>`; }).join("")}</div>`).join("")}
</div>
<p class="small muted">Gold dot: Yellow Path (auspicious) day. ★: festival. Small number: lunar day; on the 1st it shows month/day (“L” = leap month). ${CAL_NAME}.</p>
<div class="two">
 <section class="card"><h2>Auspicious days in ${mn} ${y}</h2><p>${yellow.map((I) => dayLink(y, m, I.d, `${mn.slice(0, 3)} ${I.d}`)).join(", ")}</p>
 <h3>New moons and full moons</h3><ul>${moons.map((I) => `<li>${dayLink(y, m, I.d, `${WEEKDAYS[I.wd]}, ${mn} ${I.d}`)}: ${I.lunar.day === 1 ? "1st day (new moon)" : "15th day (full moon)"} of the ${lunarMonthName(I.lunar)}</li>`).join("")}</ul></section>
 <section class="card"><h2>Solar terms and festivals</h2><ul>${terms.map((t) => `<li><b>${t.name}</b>: ${mn} ${Number(t.date.slice(8))} at ${t.time} (UTC+${t.timeZone})</li>`).join("") || "<li>None</li>"}</ul>
 <h3>Festivals</h3><ul>${fest.map((I) => `<li>${dayLink(y, m, I.d, `${mn} ${I.d}`)}: ${esc(I.fest.join(", "))}</li>`).join("") || "<li>No major festivals</li>"}</ul></section>
</div>
<section class="card"><h2>Lucky days by activity in ${mn} ${y}</h2><p>${ldInRange(y, m) ? L.ACTIVITIES.map((a) => `<a href="${u(`lucky-days/${a.slug}/${y}-${pad(m)}/`)}">${a.short}</a>`).join(" · ") : `Use the <a href="${u("auspicious-days/")}">auspicious days finder</a> to pick a day by activity and zodiac sign.`}</p></section>
<nav class="pager"><span>${inCal(pv[0]) ? `<a href="${u(`calendar/${pv[0]}/${pad(pv[1])}/`)}">← ${MONTHS[pv[1] - 1]} ${pv[0]}</a>` : ""}</span><a href="${u(`calendar/${y}/`)}">${y} calendar</a><span>${inCal(nx[0]) ? `<a href="${u(`calendar/${nx[0]}/${pad(nx[1])}/`)}">${MONTHS[nx[1] - 1]} ${nx[0]} →</a>` : ""}</span></nav>`;
  page({ p: `calendar/${y}/${pad(m)}/`, title: `Chinese Calendar ${mn} ${y}: Lunar Dates & Lucky Days`, h1: `Chinese Calendar: ${mn} ${y}`,
    desc: `Chinese lunar calendar for ${mn} ${y}: auspicious Yellow Path days, new and full moons, solar terms, festivals and lucky days by activity. Tap a day for details.`,
    lead: `${mn} ${y} runs from lunar ${lunarShort(infos[0].lunar)} to lunar ${lunarShort(infos.at(-1).lunar)} (month/day).`,
    body, crumbs: [["calendar/", "Calendar"], [`calendar/${y}/`, `${y}`]] });
}

// ---------- Year pages ----------
const lunarFestivalsOf = (ly, c = CAL) => Object.entries(L.FESTIVALS.lunar).map(([k]) => { const name = L.lunarFestivalName(k, c); const [d, m] = k.split("/").map(Number); try { return { name, lunar: `${m}/${d}`, date: L.AL.toSolar({ year: ly, month: m, day: d, leap: false }, { country: c }).date }; } catch { return null; } }).filter(Boolean);
function yearPage(y) {
  const F = yearInfo(y), ny = newYear(y), leap = L.leapMonthOf(y, CAL), terms = L.AL.solarTerms(y, { lang: "en", country: CAL });
  const fests = lunarFestivalsOf(y);
  const body = `
<div class="facts"><div><span>Lunar year</span><b>${F.label}</b></div><div><span>Zodiac</span><b>${animalLink(F.bi)}</b></div><div><span>Element</span><b>${F.polarity} ${F.element}</b></div><div><span>Chinese New Year</span><b>${isoLink(ny, fmtShort(ny))}</b></div><div><span>Leap month</span><b>${leap ? `${ordinal(leap)} month` : "None"}</b></div></div>
<h2>${y} calendar by month</h2>
<div class="mgrid">${MONTHS.map((n, i) => `<a href="${u(`calendar/${y}/${pad(i + 1)}/`)}">${n} ${y}</a>`).join("")}</div>
<div class="two">
<section class="card"><h2>Festivals of the lunar year ${y}</h2><table class="tbl"><thead><tr><th>Festival</th><th>Lunar</th><th>Date</th></tr></thead><tbody>${fests.map((h) => `<tr><td>${esc(h.name)}</td><td>${h.lunar}</td><td>${isoLink(h.date, fmtShort(h.date))}</td></tr>`).join("")}</tbody></table>
<p class="small muted">Dates of the ${F.label} lunar year; the last festivals fall early in the next Gregorian year.</p></section>
<section class="card"><h2>The 24 solar terms in ${y}</h2><table class="tbl"><thead><tr><th>Solar term</th><th>Date and time (UTC+${CAL_TZ})</th></tr></thead><tbody>${terms.map((t) => `<tr><td>${t.name}</td><td>${isoLink(t.date, fmtShort(t.date))}, ${t.time}</td></tr>`).join("")}</tbody></table></section>
</div>
<p>People born from ${fmtLong(ny)} until the next Chinese New Year belong to the ${F.label} year, the Year of the ${F.title}. ${zyLink(y, `Read about the ${y} Chinese zodiac`)}${y >= NY0 && y <= NY1 ? ` · ${nyLink(y, `Chinese New Year ${y}`)}` : ""}.</p>
<nav class="pager"><span>${inCal(y - 1) ? `<a href="${u(`calendar/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u("calendar/")}">All years</a><span>${inCal(y + 1) ? `<a href="${u(`calendar/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>`;
  page({ p: `calendar/${y}/`, title: `${y} Chinese Calendar: New Year, Festivals & Solar Terms`, h1: `${y} Chinese Calendar (${F.label})`,
    desc: `Chinese calendar ${y}, Year of the ${F.title}: Chinese New Year on ${fmtLong(ny)}, ${leap ? `a leap ${ordinal(leap)} month` : "no leap month"}, lunar festivals and all 24 solar terms.`,
    lead: `${y} is the <b>${F.label}</b> year, the Year of the ${F.title}. Chinese New Year falls on ${fmtLong(ny)}.`,
    body, crumbs: [["calendar/", "Calendar"]] });
}

// ---------- Lucky days by activity ----------
function luckyPage(act, y, m) {
  const A = ACT[act], days = L.findDays(L.iso(y, m, 1), dim(y, m), act, null, CAL);
  const good = days.filter((x) => x.s >= 2), bad = days.filter((x) => x.s <= -3), mn = MONTHS[m - 1], low = A.short.toLowerCase();
  const pm = m === 1 ? [y - 1, 12] : [y, m - 1], nm = m === 12 ? [y + 1, 1] : [y, m + 1];
  const body = `
<p>${mn} ${y} has <b>${good.length} good day${good.length === 1 ? "" : "s"}</b> for ${low} by the common almanac rules${good.length ? `; the best ${good.length > 1 ? "are" : "is"} ${[...good].sort((a, b) => b.s - a.s).slice(0, 3).sort((a, b) => a.info.d - b.info.d).map((x) => `${mn} ${x.info.d}`).join(", ")}` : ""}.</p>
${good.length ? `<div class="daylist">${good.map((x) => { const I = x.info, v = L.verdict(x.s), hrs = L.AL.auspiciousHours(I.date, { lang: "en" }).hours.filter((h) => h.auspicious).map(range).join(", "); return `<div class="dayrow ${v.c}"><div class="dr-date"><b>${dayLink(y, m, I.d, `${WEEKDAYS[I.wd]}, ${mn} ${I.d}, ${y}`)}</b><span>Lunar ${lunarShort(I.lunar)} · ${I.dp.label} · clashes with ${I.clash.name}</span><span class="small">Lucky hours: ${hrs}</span></div><div class="dr-score">${pill(v)}<small>${x.s > 0 ? "+" : ""}${x.s} pts</small></div>${why(x)}</div>`; }).join("")}</div>` : `<p class="card">No day reaches “Good” this month. Try the month before or after.</p>`}
<section class="card"><h2>Days to avoid</h2><p>${bad.length ? bad.map((x) => dayLink(y, m, x.info.d, `${mn} ${x.info.d}`)).join(", ") : "No strongly unfavorable days."}</p></section>
<section class="card"><h2>How these days were chosen</h2><p>Points are added for Yellow Path days, day officers that favor ${low} and lucky lunar mansions, and taken away for Black Path days, unfavorable officers, unlucky mansions, San Niang Sha and moon taboo days. The list <b>does not include your zodiac sign</b>: use the <a href="${u("auspicious-days/")}">auspicious days finder</a> to skip days that clash with the person the event is for.</p></section>
<nav class="pager"><span>${ldInRange(...pm) ? `<a href="${u(`lucky-days/${A.slug}/${pm[0]}-${pad(pm[1])}/`)}">← ${MONTHS[pm[1] - 1]} ${pm[0]}</a>` : ""}</span><a href="${u(`lucky-days/${A.slug}/`)}">Other months</a><span>${ldInRange(...nm) ? `<a href="${u(`lucky-days/${A.slug}/${nm[0]}-${pad(nm[1])}/`)}">${MONTHS[nm[1] - 1]} ${nm[0]} →</a>` : ""}</span></nav>`;
  page({ p: `lucky-days/${A.slug}/${y}-${pad(m)}/`, title: `Lucky Days for ${tcase(A.short)}: ${mn} ${y} (${good.length} Days)`, h1: `Auspicious Days for ${A.name} in ${mn} ${y}`,
    desc: `The ${good.length} auspicious days for ${low} in ${mn} ${y} by the Chinese almanac, with lunar dates, lucky hours, the reasons for each day and days to avoid.`,
    body, crumbs: [["lucky-days/", "Lucky days"], [`lucky-days/${A.slug}/`, A.short]] });
}
function monthsLD() { const out = []; let [y, m] = LD0.split("-").map(Number); const [y1, m1] = LD1.split("-").map(Number); while (y < y1 || (y === y1 && m <= m1)) { out.push([y, m]); m++; if (m > 12) { m = 1; y++; } } return out; }

// ---------- Chinese zodiac: birth years and animals ----------
function zodiacYearPage(y) {
  const F = yearInfo(y), ny = newYear(y), end = L.addDays(newYear(y + 1), -1), P = yearInfo(y - 1);
  const tr = L.TRINES.find((g) => g.includes(F.bi)).filter((i) => i !== F.bi), cl = (F.bi + 6) % 12;
  const E = L.ELEMENTS[F.element], gen = Object.keys(L.GENERATES).find((k) => L.GENERATES[k] === F.element), ctl = Object.keys(L.CONTROLS).find((k) => L.CONTROLS[k] === F.element);
  const body = `
<div class="facts"><div><span>Zodiac animal</span><b>${animalLink(F.bi)}</b></div><div><span>Element</span><b>${F.polarity} ${F.element}</b></div><div><span>Stem and branch</span><b>${F.label}</b></div><div><span>Na Yin</span><b>${F.naYin}</b></div><div><span>Lunar year</span><b>${fmtShort(ny)} – ${fmtShort(end)}</b></div></div>
<section class="card"><h2>Born in January or February ${y}?</h2><p>The ${y} lunar year began on <b>${fmtLong(ny)}</b> and ended on ${fmtLong(end)}. If you were born between January 1 and ${fmtLong(L.addDays(ny, -1))}, your sign is the ${zyLink(y - 1, `${P.title} (${y - 1})`)} instead. For BaZi, the year changes at Start of Spring, around February 4.</p></section>
<div class="two">
<section class="card"><h2>Personality of the ${F.title}</h2><p>${esc(F.animal.trait)}</p><p><b>Strengths:</b> ${F.animal.strengths}. <b>Watch out for:</b> ${F.animal.watch}.</p><p>The ${F.element.toLowerCase()} element of ${y} adds ${elementGist(F.element)}</p></section>
<section class="card"><h2>Compatibility</h2><ul><li><b>Best matches (trine):</b> ${tr.map(animalLink).join(", ")}</li><li><b>Secret friend (six harmony):</b> ${animalLink(L.SIX_HARMONY[F.bi])}</li><li><b>Clash:</b> ${animalLink(cl)}</li><li><b>Harm:</b> ${animalLink(L.SIX_HARM[F.bi])}</li></ul><p class="small">Compare two birth years with the <a href="${u("chinese-zodiac-compatibility/")}">compatibility calculator</a>.</p></section>
</div>
<section class="card"><h2>Lucky colors for the ${F.element} ${F.animal.name}</h2><ul><li><b>Your element's colors:</b> ${E.colors}</li><li><b>Supporting colors (${gen} feeds ${F.element}):</b> ${L.ELEMENTS[gen].colors}</li><li><b>Colors to use sparingly (${ctl} controls ${F.element}):</b> ${L.ELEMENTS[ctl].colors}</li></ul>
<p class="small muted">Based on the five elements cycle. The Na Yin element of the year (${F.naYinElement}) is used in some traditions instead.</p></section>
<section class="card"><h2>How old is someone born in ${y}?</h2><p>In ${NOW_Y}, a person born in ${y} turns ${NOW_Y - y} (Western age) and is ${NOW_Y - y + 1} by the traditional Chinese count, which starts at one at birth. Want more detail? Try a <a href="${u("zi-wei-dou-shu/")}">Zi Wei Dou Shu chart</a> or a <a href="${u("bazi/")}">BaZi chart</a> from your exact birth time.</p></section>
<nav class="pager"><span>${y > AGE0 ? `<a href="${u(`chinese-zodiac/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u("chinese-zodiac/")}">All years</a><span>${y < AGE1 ? `<a href="${u(`chinese-zodiac/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>`;
  page({ p: `chinese-zodiac/${y}/`, title: `${y} Chinese Zodiac: Year of the ${F.title} (${F.label})`, h1: `${y} Chinese Zodiac: Year of the ${F.title}`,
    desc: `People born in ${y} (from ${fmtShort(ny)}) are ${F.polarity} ${F.element} ${F.animal.name}s, ${F.label}. Personality, compatibility, lucky colors and the exact New Year date.`,
    lead: `If you were born between ${fmtLong(ny)} and ${fmtLong(end)}, your Chinese zodiac sign is the <b>${F.title}</b>.`,
    body, crumbs: [["chinese-zodiac/", "Chinese zodiac"]] });
}
function animalPage(bi) {
  const A = L.ANIMALS[bi], tr = L.TRINES.find((g) => g.includes(bi)).filter((i) => i !== bi), cl = (bi + 6) % 12;
  const years = []; for (let y = AGE0; y <= AGE1; y++) if (((y - 4) % 12 + 12) % 12 === bi) years.push(yearInfo(y));
  const nextY = years.find((F) => F.y > NOW_Y)?.y;
  const body = `<section class="card"><p>${esc(A.trait)}</p><ul><li><b>Strengths:</b> ${A.strengths}</li><li><b>Watch out for:</b> ${A.watch}</li><li><b>Fixed element:</b> ${A.element} · ${A.yang ? "Yang" : "Yin"} · earthly branch ${L.BRANCHES[bi]} (${L.BRANCHES_HAN[bi]})</li><li><b>Hour of the ${A.name}:</b> ${A.hours}</li></ul></section>
<section class="card"><h2>${A.name} compatibility</h2><ul><li><b>Best matches (trine):</b> ${tr.map(animalLink).join(", ")}</li><li><b>Secret friend (six harmony):</b> ${animalLink(L.SIX_HARMONY[bi])}</li><li><b>Clash:</b> ${animalLink(cl)}</li><li><b>Harm:</b> ${animalLink(L.SIX_HARM[bi])}</li></ul></section>
<section class="card"><h2>Years of the ${A.name}</h2><table class="tbl"><thead><tr><th>Birth year</th><th>Year</th><th>Lunar year begins</th></tr></thead><tbody>${years.map((F) => `<tr><td><a href="${u(`chinese-zodiac/${F.y}/`)}">${F.y}</a></td><td>${F.title} (${F.label})</td><td>${fmtShort(newYear(F.y))}</td></tr>`).join("")}</tbody></table>
<p class="small muted">The zodiac year starts on Chinese New Year: people born before that date belong to the previous sign.${nextY ? ` The next Year of the ${A.name} begins in ${nextY}.` : ""}</p></section>`;
  page({ p: `chinese-zodiac/${A.slug}/`, title: `Year of the ${A.name}: Personality, Compatibility & Years`, h1: `Year of the ${A.name}`,
    desc: `Chinese zodiac ${A.name}: personality, strengths and weaknesses, best and worst matches, and every Year of the ${A.name} from ${years[0].y} to ${years.at(-1).y}.`, body, crumbs: [["chinese-zodiac/", "Chinese zodiac"]] });
}

// ---------- Chinese New Year ----------
function newYearPage(y) {
  const F = yearInfo(y), ny = newYear(y), end = L.addDays(newYear(y + 1), -1), lantern = L.AL.toSolar({ year: y, month: 1, day: 15, leap: false }, { country: CAL }).date;
  const others = [["VN", "Vietnamese Tet"], ["KR", "Korean Seollal"]].map(([c, n]) => [n, newYear(y, c)]).filter(([, d]) => d !== ny);
  const ts = L.taiSui(F.bi), lucky = [...L.TRINES.find((g) => g.includes(F.bi)).filter((i) => i !== F.bi), L.SIX_HARMONY[F.bi]];
  const fests = lunarFestivalsOf(y);
  const prev60 = y - 60, next60 = y + 60;
  const body = `
<div class="facts"><div><span>Date</span><b>${WEEKDAYS[L.weekday(ny)]}, ${fmtShort(ny)}</b></div><div><span>Zodiac</span><b>${animalLink(F.bi)}</b></div><div><span>Element</span><b>${F.polarity} ${F.element}</b></div><div><span>Stem and branch</span><b>${F.label}</b></div><div><span>Lantern Festival</span><b>${isoLink(lantern, fmtShort(lantern))}</b></div></div>
<p class="countdown"><span data-countdown="${ny}">${fmtLong(ny)}</span></p>
<p>Chinese New Year ${y} falls on <b>${WEEKDAYS[L.weekday(ny)]}, ${fmtLong(ny)}</b>, beginning the Year of the ${F.title}. The lunar year runs until ${fmtLong(end)}, and the celebrations traditionally last 15 days, ending with the Lantern Festival on ${fmtLong(lantern)}.${others.map(([n, d]) => ` ${n} falls on ${fmtLong(d)}.`).join("")}</p>
<div class="two">
<section class="card"><h2>Who offends Tai Sui in ${y}?</h2><p class="small">Tai Sui is the "Grand Duke" of the year. Signs in conflict with the year's branch are said to need extra care.</p><div class="taisui">${ts.map((t) => `<div><b>${animalLink(t.bi)}</b><span class="k">${t.kinds.join(" · ")}</span><span class="small">${t.notes[0]}</span></div>`).join("")}</div></section>
<section class="card"><h2>Lucky signs in ${y}</h2><p>Signs in harmony with the ${F.animal.name}: ${lucky.map(animalLink).join(", ")}. They are traditionally expected to find support and smooth progress this year.</p>
<h3>The ${F.title} in brief</h3><p>${esc(F.animal.trait)} The ${F.element.toLowerCase()} element of the year adds ${elementGist(F.element)}</p></section>
</div>
<section class="card"><h2>Festival dates in the ${y} lunar year</h2><table class="tbl"><thead><tr><th>Festival</th><th>Lunar date</th><th>Date</th></tr></thead><tbody>${fests.map((h) => `<tr><td>${esc(h.name)}</td><td>${h.lunar}</td><td>${isoLink(h.date, `${WEEKDAYS[L.weekday(h.date)].slice(0, 3)}, ${fmtShort(h.date)}`)}</td></tr>`).join("")}</tbody></table></section>
<section class="card"><h2>How the year gets its name</h2><p>Each year combines one of the 10 heavenly stems with one of the 12 earthly branches, making a 60-year cycle. ${y} is ${F.label}: the stem ${F.label.split(" ")[0]} carries ${F.polarity.toLowerCase()} ${F.element.toLowerCase()} and the branch ${F.label.split(" ")[1]} is the ${F.animal.name}. The same combination last came in ${prev60} and returns in ${next60}.</p>
<h3>Traditions</h3><ul><li>Clean the house before New Year's Eve to sweep away bad luck, and avoid sweeping on New Year's Day.</li><li>Gather for a reunion dinner on New Year's Eve.</li><li>Give red envelopes with crisp new notes to children and unmarried relatives.</li><li>Wear red and decorate with spring couplets and the character 福 (fortune).</li></ul></section>
<p>See the full ${F.label} year in the <a href="${u(`calendar/${y}/`)}">${y} Chinese calendar</a>${y >= AGE0 && y <= AGE1 ? ` or read about people <a href="${u(`chinese-zodiac/${y}/`)}">born in ${y}</a>` : ""}.</p>
<nav class="pager"><span>${y > NY0 ? `<a href="${u(`chinese-new-year/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u("chinese-new-year/")}">All dates</a><span>${y < NY1 ? `<a href="${u(`chinese-new-year/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>`;
  page({ p: `chinese-new-year/${y}/`, title: `Chinese New Year ${y}: ${fmtShort(ny)}, Year of the ${F.title}`, h1: `Chinese New Year ${y}: Year of the ${F.title}`,
    desc: `Chinese New Year ${y} is on ${WEEKDAYS[L.weekday(ny)]}, ${fmtLong(ny)}: the Year of the ${F.title}. Lantern Festival date, Tai Sui signs, lucky signs and festival dates.`,
    lead: `Chinese New Year ${y} falls on <b>${fmtLong(ny)}</b>, starting the Year of the ${F.title} (${F.label}).`,
    body, crumbs: [["chinese-new-year/", "Chinese New Year"]],
    schema: [{ "@context": "https://schema.org", "@type": "Event", name: `Chinese New Year ${y}`, startDate: ny, endDate: lantern, eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled", description: `Start of the Year of the ${F.title}.`, location: { "@type": "VirtualLocation", url: abs(`chinese-new-year/${y}/`) } }] });
}

// ---------- I Ching ----------
const HEX = Array.from({ length: 64 }, (_, i) => L.IC.hexagram(i + 1, { lang: "en" }));
function hexPath(n) { return `i-ching/hexagrams/${n}-${slug(HEX[n - 1].name)}/`; }
function hexSvg(lines, w = 96) {
  const h = 12, g = 7, H = 6 * h + 5 * g; let s = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" class="hexsvg" aria-hidden="true">`;
  for (let i = 0; i < 6; i++) { const y = H - (i + 1) * h - i * g; s += lines[i] ? `<rect x="0" y="${y}" width="${w}" height="${h}" rx="2"/>` : `<rect x="0" y="${y}" width="${w * 0.42}" height="${h}" rx="2"/><rect x="${w * 0.58}" y="${y}" width="${w * 0.42}" height="${h}" rx="2"/>`; }
  return s + "</svg>";
}
function hexPage(n) {
  const H = HEX[n - 1], T = L.hexagramText(n), mu = L.IC.mutual(n, { lang: "en" }), op = L.IC.opposite(n, { lang: "en" }), re = L.IC.reverse(n, { lang: "en" });
  const body = `
<div class="hexhead">${hexSvg(H.lines)}<div><div class="hexbig">${H.symbol}</div><p><b>${H.nameHan}</b> · ${esc(H.pinyin)}</p><p>${H.upper.symbol} ${H.upper.image} (${H.upper.name}) above, ${H.lower.symbol} ${H.lower.image} (${H.lower.name}) below.</p><p class="small muted">Palace of ${H.palace.name} (${H.palace.element}); world line ${H.world}, response line ${H.response}.</p></div></div>
<section class="card"><h2>The gist</h2><p>${esc(L.HEX_GIST[n])}</p></section>
<section class="card"><h2>The Judgment</h2><p class="han">${esc(T.judgment.zh)}</p><p class="legge">${esc(T.judgment.en)}</p></section>
<section class="card"><h2>The six lines</h2>${T.lines.map((l) => `<div class="star"><b>${l.line === 7 ? "All lines changing" : `Line ${l.line}`}</b> <span class="muted">${esc(l.label)}</span><p class="han">${esc(l.zh)}</p><p class="legge">${esc(l.en)}</p></div>`).join("")}</section>
<section class="card"><h2>Related hexagrams</h2><ul><li>Nuclear hexagram (the hidden core): <a href="${u(hexPath(mu.number))}">${mu.symbol} ${mu.number}. ${mu.name}</a></li><li>Opposite (every line reversed): <a href="${u(hexPath(op.number))}">${op.symbol} ${op.number}. ${op.name}</a></li><li>Inverse (turned upside down): <a href="${u(hexPath(re.number))}">${re.symbol} ${re.number}. ${re.name}</a></li></ul>
<p><a class="btn" href="${u("i-ching/")}">Cast a hexagram</a></p></section>
<p class="small muted">Classical Chinese text and the English translation by James Legge (1882), both in the public domain. Text segmentation: Nhat Nguyet classical-parallel dataset (CC BY 4.0). The gist is ${esc(NAME)}'s own summary.</p>
<nav class="pager"><span>${n > 1 ? `<a href="${u(hexPath(n - 1))}">← Hexagram ${n - 1}</a>` : ""}</span><a href="${u("i-ching/hexagrams/")}">All 64</a><span>${n < 64 ? `<a href="${u(hexPath(n + 1))}">Hexagram ${n + 1} →</a>` : ""}</span></nav>`;
  page({ p: hexPath(n), title: `I Ching Hexagram ${n}: ${H.name} (${H.nameHan} ${H.pinyin})`, h1: `Hexagram ${n}: ${H.name}`,
    desc: `I Ching hexagram ${n}, ${H.name} (${H.nameHan}): ${L.HEX_GIST[n]} With the Judgment, the six lines and the Legge translation.`,
    body, crumbs: [["i-ching/hexagrams/", "64 hexagrams"]] });
}

// ---------- Tarot ----------
const cardPath = (c) => `tarot/cards/${slug(c.name)}/`;
function cardFace(c) { return `<div class="tcard ${c.suit ? c.suit.id : "major"}"><div class="tc-in"><div class="tc-num">${c.num}</div><div class="tc-sym">${c.suit ? c.suit.sym : "✦"}</div><div class="tc-name">${esc(c.name)}</div></div></div>`; }
function cardPage(c, i) {
  const extra = c.suit ? `<p>This card belongs to the suit of <b>${c.suit.name}</b>, element ${c.suit.element}, which speaks of ${c.suit.about}. Its rank brings ${L.RANK_MEANING[c.rank]}.</p>` : `<p>This is card ${c.num} of the 22 Major Arcana, one stage of the “Fool's journey” from card 0 to card XXI. The Major Arcana speak of big lessons and turning points.</p>`;
  const prev = L.TAROT[i - 1], next = L.TAROT[i + 1];
  const body = `
<div class="tarothead">${cardFace(c)}<div>${extra}<p class="small muted">${esc(c.group)}</p></div></div>
<div class="two"><section class="card"><h2>Upright meaning</h2><p>${esc(cap(c.up))}.</p></section><section class="card"><h2>Reversed meaning</h2><p>${esc(cap(c.rev))}.</p></section></div>
<p><a class="btn" href="${u("tarot/")}">Draw a tarot card</a></p>
<p class="small muted">Rider–Waite–Smith system (A. E. Waite and Pamela Colman Smith, 1909). Keywords are ${esc(NAME)}'s own summary.</p>
<nav class="pager"><span>${prev ? `<a href="${u(cardPath(prev))}">← ${esc(prev.name)}</a>` : ""}</span><a href="${u("tarot/cards/")}">All 78 cards</a><span>${next ? `<a href="${u(cardPath(next))}">${esc(next.name)} →</a>` : ""}</span></nav>`;
  page({ p: cardPath(c), title: `${c.name} Tarot Card Meaning: Upright & Reversed`, h1: `${c.name} Tarot Card`,
    desc: `${c.name} tarot card meaning. Upright: ${c.up}. Reversed: ${c.rev}.`, body, crumbs: [["tarot/cards/", "78 tarot cards"]] });
}

// ---------- Zi Wei reference ----------
const PAL = Object.values(L.PALACES), STARS = Object.values(L.MAJOR_STARS);
function starPage(S) {
  const body = `<section class="card"><p><b>Element:</b> ${S.element} · <b>Chinese:</b> <span class="han">${S.han}</span></p><p>${esc(S.text)}</p></section>
<section class="card"><h2>Brightness</h2><ul>${Object.values(L.BRIGHTNESS).map((v) => `<li>${esc(v)}</li>`).join("")}</ul><p class="small">The same star shows its best side in an exalted or prosperous position and its weaker side when weak. Read it together with the minor stars, the Four Transformations and the palaces that face it.</p></section>
<section class="card"><h2>The ${S.name} in each palace</h2><p>The star colors whichever area of life its palace stands for: ${PAL.map((P) => `<a href="${u(`zi-wei-dou-shu/palaces/${P.slug}/`)}">${P.name.replace(" Palace", "")}</a>`).join(", ")}.</p><p><a class="btn" href="${u("zi-wei-dou-shu/")}">Find the ${S.name} in your chart</a></p></section>`;
  page({ p: `zi-wei-dou-shu/stars/${S.slug}/`, title: `${S.name} Star (${S.han}) in Zi Wei Dou Shu: Meaning`, h1: `The ${S.name} Star (${S.han})`,
    desc: `The ${S.name} (${S.han}), a ${S.element} major star in Zi Wei Dou Shu: ${S.text}`, body, crumbs: [["zi-wei-dou-shu/guide/", "Zi Wei guide"]] });
}
function palacePage(P) {
  const body = `<section class="card"><p>${esc(P.text)}</p></section>
<section class="card"><h2>How to read the ${P.name}</h2><p>Look at the major stars in the palace and their brightness, then the auspicious and malefic minor stars, the Four Transformations and the Xun Kong and Jie Kong voids. Then add the opposite palace and the two palaces in its triangle. A palace with no major star borrows the stars of the opposite palace.</p>
<p>The 14 major stars: ${STARS.map((S) => `<a href="${u(`zi-wei-dou-shu/stars/${S.slug}/`)}">${S.name}</a>`).join(", ")}.</p><p><a class="btn" href="${u("zi-wei-dou-shu/")}">See your ${P.name}</a></p></section>`;
  page({ p: `zi-wei-dou-shu/palaces/${P.slug}/`, title: `The ${P.name} in Zi Wei Dou Shu: Meaning & How to Read It`, h1: `The ${P.name}`,
    desc: `The ${P.name} of a Zi Wei Dou Shu chart: ${P.text}`, body, crumbs: [["zi-wei-dou-shu/guide/", "Zi Wei guide"]] });
}

// ---------- Western signs and numerology ----------
const ELEMENT_FRIEND = { Fire: ["Fire", "Air"], Air: ["Air", "Fire"], Earth: ["Earth", "Water"], Water: ["Water", "Earth"] };
function signPage(s) {
  const friends = L.SIGNS.filter((x) => x !== s && ELEMENT_FRIEND[s.element].includes(x.element));
  const body = `<div class="facts"><div><span>Dates</span><b>${s.from} – ${s.to}</b></div><div><span>Element</span><b>${s.element}</b></div><div><span>Ruling planet</span><b>${s.ruler}</b></div><div><span>Symbol</span><b class="signsym">${s.sym}</b></div></div>
<section class="card"><h2>${s.name} personality</h2><p>${esc(s.text)}</p></section>
<section class="card"><h2>${s.name} compatibility</h2><p>By element, ${s.name} (${s.element}) tends to get along with: ${friends.map((x) => `<a href="${u(`zodiac-signs/${x.slug}/`)}">${x.name}</a>`).join(", ")}.</p>
<p class="small">Born on the first or last day of the range? Your exact birth time decides the Sun sign. <a href="${u("birth-chart/")}">Calculate your birth chart</a> to see your Moon and rising sign too.</p></section>`;
  page({ p: `zodiac-signs/${s.slug}/`, title: `${s.name} Zodiac Sign: Dates, Personality & Compatibility`, h1: `${s.name} (${s.from} – ${s.to})`,
    desc: `${s.name} (${s.from} – ${s.to}), a ${s.element} sign ruled by ${s.ruler}: ${s.text} Compatibility by element.`, body, crumbs: [["zodiac-signs/", "Zodiac signs"]] });
}
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
function numPage(n) {
  const S = L.NUMBERS[n];
  const body = `<section class="card"><h2>${esc(S.title)}</h2><p>${esc(S.text)}</p>${n <= 9 ? `<p><b>Personal Year ${n}:</b> ${esc(L.PERSONAL_YEAR[n])}</p>` : `<p>${n} is a master number: it is not reduced further for the Life Path. For personal years, months and days it reduces to ${String(n).split("").reduce((a, b) => a + +b, 0)}.</p>`}</section>
<section class="card"><h2>How to find your Life Path number</h2><p>Add every digit of your birth date and keep reducing to one digit, keeping 11, 22 and 33. Example, September 19, 1990: 1+9+0+9+1+9+9+0 = 38, then 3+8 = 11.</p><p><a class="btn" href="${u("numerology/")}">Calculate your numbers</a></p>
<p>Other numbers: ${NUMS.filter((x) => x !== n).map((x) => `<a href="${u(`numerology/number-${x}/`)}">${x}</a>`).join(", ")}.</p></section>`;
  page({ p: `numerology/number-${n}/`, title: `Numerology Number ${n} Meaning: ${S.title.replace(/^Master Number \d+ – /, "")}`, h1: `Numerology Number ${n}`,
    desc: `The meaning of number ${n} in Pythagorean numerology: ${S.text}`, body, crumbs: [["numerology/", "Numerology"]] });
}

// ---------- Index pages ----------
function indexPages() {
  page({ p: "calendar/", title: `Chinese Calendar by Year (${Y0}–${Y1})`, h1: "Chinese Calendar by Year",
    desc: `Browse the Chinese lunar calendar from ${Y0} to ${Y1}: New Year dates, leap months, festivals, solar terms, every month and every day.`,
    lead: `Pick a year to see its 12 months. <a data-today-link="Today: {d} →" href="${u()}">Today →</a>`,
    body: `<div class="mgrid">${Array.from({ length: Y1 - Y0 + 1 }, (_, i) => { const F = yearInfo(Y0 + i); return `<a href="${u(`calendar/${F.y}/`)}">${F.y}<small>${F.title}</small></a>`; }).join("")}</div>` });
  page({ p: "lucky-days/", title: "Lucky Days by Activity: Wedding, Moving, Business Opening", h1: "Lucky Days by Activity",
    desc: "Month-by-month lists of auspicious days for weddings, business openings, moving house, groundbreaking, travel, contracts and funerals by the Chinese almanac.",
    body: `<div class="mgrid wide">${L.ACTIVITIES.map((a) => `<a href="${u(`lucky-days/${a.slug}/`)}">${a.name}</a>`).join("")}</div><p>To include your zodiac sign, use the <a href="${u("auspicious-days/")}">auspicious days finder</a>.</p>` });
  for (const a of L.ACTIVITIES) {
    const byYear = {}; for (const [y, m] of monthsLD()) (byYear[y] ||= []).push(m);
    page({ p: `lucky-days/${a.slug}/`, title: `Auspicious Days for ${tcase(a.short)} by Month`, h1: `Auspicious Days for ${a.name}`,
      desc: `Choose a month to see the auspicious days for ${a.short.toLowerCase()} by the Chinese almanac, with lunar dates, lucky hours and the reasons for each day.`,
      body: Object.entries(byYear).map(([y, ms]) => `<h2>${y}</h2><div class="mgrid">${ms.map((m) => `<a href="${u(`lucky-days/${a.slug}/${y}-${pad(m)}/`)}">${MONTHS[m - 1]} ${y}</a>`).join("")}</div>`).join(""), crumbs: [["lucky-days/", "Lucky days"]] });
  }
  page({ p: "chinese-zodiac/", title: "Chinese Zodiac: 12 Animals, Years & Compatibility", h1: "Chinese Zodiac",
    desc: `The 12 Chinese zodiac animals: personality, compatibility and every birth year from ${AGE0} to ${AGE1} with its element and New Year date.`,
    body: `<div class="zgrid">${L.ANIMALS.map((a, i) => `<a class="zc" href="${u(`chinese-zodiac/${a.slug}/`)}"><b>${a.name}</b><span>${L.BRANCHES[i]} · ${a.element}</span><small>${esc(a.trait)}</small></a>`).join("")}</div>
<h2>Find your sign by birth year</h2><div class="mgrid">${Array.from({ length: AGE1 - AGE0 + 1 }, (_, i) => { const F = yearInfo(AGE0 + i); return `<a href="${u(`chinese-zodiac/${F.y}/`)}">${F.y}<small>${F.title}</small></a>`; }).join("")}</div>
<p>Check two signs together with the <a href="${u("chinese-zodiac-compatibility/")}">compatibility calculator</a>.</p>${relatedFor("chinese-zodiac/")}` });
  page({ p: "chinese-new-year/", title: `Chinese New Year Dates ${Y0}–${Y1} & Zodiac Animals`, h1: "Chinese New Year Dates",
    desc: `Dates of Chinese New Year from ${Y0} to ${Y1} with the zodiac animal and element of each year, plus Vietnamese Tet and Korean Seollal where they differ.`,
    lead: "Chinese New Year usually falls on the second new moon after the winter solstice (the third when a leap month comes in between, as in 2034), always between January 21 and February 20.",
    body: `<table class="tbl"><thead><tr><th>Year</th><th>Chinese New Year</th><th>Zodiac</th><th>Notes</th></tr></thead><tbody>${Array.from({ length: Y1 - Y0 + 1 }, (_, i) => { const y = Y0 + i, F = yearInfo(y), d = newYear(y), vn = newYear(y, "VN"), kr = newYear(y, "KR"); const notes = [vn !== d && `Tet: ${fmtShort(vn)}`, kr !== d && `Seollal: ${fmtShort(kr)}`].filter(Boolean).join("; "); return `<tr><td>${nyLink(y, String(y))}</td><td>${WEEKDAYS[L.weekday(d)].slice(0, 3)}, ${isoLink(d, fmtShort(d))}</td><td>${F.title}</td><td class="small">${notes}</td></tr>`; }).join("")}</tbody></table>${relatedFor("chinese-new-year/")}` });
  page({ p: "i-ching/hexagrams/", title: "The 64 Hexagrams of the I Ching: Meanings", h1: "The 64 Hexagrams of the I Ching",
    desc: "All 64 hexagrams of the I Ching in the King Wen order, with the gist of each, the classical Judgment, the six lines and the James Legge translation.",
    body: `<div class="hexgrid static">${HEX.map((H) => `<a href="${u(hexPath(H.number))}"><span>${H.symbol}</span><small>${H.number}. ${esc(H.name)}</small></a>`).join("")}</div><p><a class="btn" href="${u("i-ching/")}">Cast a hexagram</a></p>` });
  page({ p: "tarot/cards/", title: "Tarot Card Meanings: All 78 Cards, Upright & Reversed", h1: "Tarot Card Meanings",
    desc: "Meanings of all 78 tarot cards: the 22 Major Arcana and the 56 Minor Arcana (Wands, Cups, Swords, Pentacles), upright and reversed, Rider–Waite–Smith.",
    body: `<div class="tdeck">${L.TAROT.map((c) => `<a class="tdk" href="${u(cardPath(c))}">${cardFace(c)}</a>`).join("")}</div>` });
  page({ p: "zi-wei-dou-shu/guide/", title: "Zi Wei Dou Shu Guide: 14 Major Stars & 12 Palaces", h1: "Zi Wei Dou Shu: Stars & Palaces",
    desc: "A guide to Zi Wei Dou Shu (Purple Star Astrology): the meaning of the 14 major stars, the 12 palaces, star brightness and the Four Transformations.",
    body: `<h2>The 14 major stars</h2><div class="mgrid wide">${STARS.map((S) => `<a href="${u(`zi-wei-dou-shu/stars/${S.slug}/`)}">${S.name}<small>${S.han} · ${S.element}</small></a>`).join("")}</div>
<h2>The 12 palaces</h2><div class="mgrid wide">${PAL.map((P) => `<a href="${u(`zi-wei-dou-shu/palaces/${P.slug}/`)}">${P.name}</a>`).join("")}</div>
<h2>The Four Transformations</h2><ul>${Object.values(L.TRANSFORMATIONS).map((v) => `<li>${esc(v)}</li>`).join("")}</ul><p><a class="btn" href="${u("zi-wei-dou-shu/")}">Cast your Zi Wei chart</a></p>`, crumbs: [["zi-wei-dou-shu/", "Zi Wei Dou Shu"]] });
  page({ p: "zodiac-signs/", title: "The 12 Zodiac Signs: Dates & Personality", h1: "The 12 Zodiac Signs",
    desc: "Dates, elements, ruling planets and personality traits of the 12 Western zodiac signs, from Aries to Pisces.",
    body: `<div class="zgrid">${L.SIGNS.map((s) => `<a class="zc" href="${u(`zodiac-signs/${s.slug}/`)}"><b>${s.sym} ${s.name}</b><span>${s.from} – ${s.to}</span><small>${s.element} · ${esc(s.text)}</small></a>`).join("")}</div>` });
}

// ---------- Blog pages ----------
const PER_PAGE = 12;
const postPath = (P) => `blog/${P.slug}/`;
const postDate = (P) => fmtLong(P.publishedAt.slice(0, 10));
const imgFile = (f) => `blog/images/${String(f).replace(/^\/?(blog\/)?images\//, "")}`;
const imgUrl = (f) => u(imgFile(f));
const siteLink = (href) => (href.startsWith("/") && !href.startsWith("//") ? u(href.slice(1)) : href);
const TOOL_NAME = Object.fromEntries(TOOLS.map((t) => [t.path, nm(t.h1)]));
function postCard(P, eager = false) {
  return `<a class="post-card${P.image ? "" : " noimg"}" href="${u(postPath(P))}">${P.image ? `<img src="${imgUrl(P.image)}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1200" height="630">` : ""}<span class="pc-body"><time datetime="${esc(P.publishedAt)}">${postDate(P)}</time><b>${esc(P.title)}</b><span>${esc(P.description)}</span></span></a>`;
}
function latestArticles() {
  if (!BLOG.published.length) return "";
  return `<section class="latest" aria-labelledby="latest-h"><h2 id="latest-h">Latest Articles</h2><div class="posts">${BLOG.published.slice(0, 4).map((P) => postCard(P)).join("")}</div><p><a class="btn ghost" href="${u("blog/")}">View all articles</a></p></section>`;
}
// Related articles: published posts whose "tool" points to this page (drafts and scheduled posts never appear).
function relatedFor(path) {
  const rel = BLOG.published.filter((P) => P.tool && TOOL_PATHS[P.tool] === path).slice(0, 3);
  return rel.length ? `<section class="latest related" aria-labelledby="rel-h"><h2 id="rel-h">Related articles</h2><div class="posts">${rel.map((P) => postCard(P)).join("")}</div></section>` : "";
}
function blogPages() {
  const all = BLOG.published, pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  for (let n = 1; n <= pages; n++) {
    const list = all.slice((n - 1) * PER_PAGE, n * PER_PAGE), p = n === 1 ? "blog/" : `blog/page/${n}/`;
    page({ p, map: "blog", lastmod: newestModified(list), title: n === 1 ? "Articles: Lunar Calendar, Lucky Days & Chinese Astrology" : `Articles – Page ${n}`, h1: n === 1 ? "Articles" : `Articles – Page ${n}`,
      desc: "Guides to the lunar calendar, auspicious days and hours, Chinese New Year, the zodiac, Zi Wei Dou Shu, BaZi and the I Ching, in plain English.",
      lead: n === 1 ? "Plain-English guides to the lunar calendar and Chinese astrology, with links to the tools that put them into practice." : "",
      body: (list.length ? `<div class="posts">${list.map((P, i) => postCard(P, i === 0)).join("")}</div>` : `<p class="card">No articles yet.</p>`) +
        (pages > 1 ? `<nav class="pager"><span>${n > 1 ? `<a href="${u(n === 2 ? "blog/" : `blog/page/${n - 1}/`)}">← Newer</a>` : ""}</span><span>Page ${n} of ${pages}</span><span>${n < pages ? `<a href="${u(`blog/page/${n + 1}/`)}">Older →</a>` : ""}</span></nav>` : ""),
      crumbs: n === 1 ? [] : [["blog/", "Articles"]] });
  }
  all.forEach((P, i) => {
    const html = markdown(P.body, { link: siteLink, img: imgUrl }), tp = P.tool ? TOOL_PATHS[P.tool] : null;
    const newer = all[i - 1], older = all[i + 1], more = all.filter((x) => x !== P).slice(0, 3);
    const mins = Math.max(1, Math.round(P.words / 220)), mod = postModified(P), updated = mod !== P.publishedAt;
    const body = `<article class="card prose post">
<p class="post-meta"><time datetime="${esc(P.publishedAt)}">${postDate(P)}</time> · ${mins} min read${updated ? ` · Updated <time datetime="${esc(mod)}">${fmtLong(mod.slice(0, 10))}</time>` : ""}</p>
${P.image ? `<figure class="post-cover"><img src="${imgUrl(P.image)}" alt="${esc(P.imageAlt)}" width="1200" height="630" fetchpriority="high" decoding="async"></figure>` : ""}
${html}
<p class="post-method">Dates, lucky days and hours in this article come from the same almanac calculations used across ${esc(NAME)}. <a href="${u("methodology/")}">How we calculate</a></p>
${tp != null ? `<aside class="post-cta"><b>Try it yourself</b><a class="btn gold" href="${u(tp)}">Open ${esc(TOOL_NAME[tp] || "the tool")} →</a></aside>` : ""}
</article>
${more.length ? `<section class="latest"><h2>More articles</h2><div class="posts">${more.map((P) => postCard(P)).join("")}</div></section>` : ""}
<nav class="pager"><span>${older ? `<a href="${u(postPath(older))}">← ${esc(older.title)}</a>` : ""}</span><a href="${u("blog/")}">All articles</a><span>${newer ? `<a href="${u(postPath(newer))}">${esc(newer.title)} →</a>` : ""}</span></nav>`;
    page({ p: postPath(P), map: "blog", lastmod: mod, title: P.title, h1: P.title, desc: P.description, body, crumbs: [["blog/", "Articles"]], ogType: "article",
      ogImage: P.image ? abs(imgFile(P.image)) : "",
      extraHead: `<meta property="article:published_time" content="${esc(P.publishedAt)}">${updated ? `<meta property="article:modified_time" content="${esc(mod)}">` : ""}`,
      schema: [{ "@context": "https://schema.org", "@type": "BlogPosting", headline: P.title, description: P.description, datePublished: P.publishedAt, dateModified: mod, inLanguage: "en",
        mainEntityOfPage: abs(postPath(P)), image: P.image ? abs(imgFile(P.image)) : abs("assets/og.png"),
        author: { "@type": "Organization", name: NAME, url: abs("") }, publisher: { "@type": "Organization", name: NAME, logo: { "@type": "ImageObject", url: abs("assets/icon-512.png") } } }] });
  });
}

// ---------- Tool and static pages ----------
function toolPages() {
  for (const t of TOOLS) {
    const schema = t.noindex ? [] : [{ "@context": "https://schema.org", "@type": "WebApplication", name: nm(t.h1), url: abs(t.path), applicationCategory: "LifestyleApplication", operatingSystem: "Any", inLanguage: "en", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }];
    let body = t.article ? `<article class="card prose">${fill(t.article)}</article>` : "";
    if (t.key === "today") body = homeExtras() + body;
    else if (!t.noindex) body += relatedFor(t.path);
    page({ p: t.path, title: nm(t.title), desc: nm(t.desc), h1: nm(t.h1), lead: fill(t.lead), body, app: t.key, noindex: t.noindex, home: t.key === "today", schema,
      // The home page lists the newest articles, so it changes whenever a post is published or updated.
      lastmod: t.key === "today" ? newestModified(BLOG.published.slice(0, 4)) : "" });
  }
  for (const [p, s] of Object.entries(STATIC_PAGES)) page({ p, title: nm(s.title), h1: nm(s.h1), desc: nm(s.desc), body: `<article class="card prose">${fill(s.body)}</article>` });
}
function homeExtras() {
  const groups = [
    ["Calendar & lucky days", [["chinese-calendar/", "Chinese calendar", "Lunar dates month by month"], ["lunar-date-converter/", "Date converter", "Lunar ⇄ Gregorian, 1901–2099"], ["auspicious-days/", "Auspicious days", "By activity and zodiac sign"], ["chinese-new-year/", "Chinese New Year", "Dates, animals and Tai Sui"]]],
    ["Chinese astrology", [["zi-wei-dou-shu/", "Zi Wei Dou Shu", "Purple Star astrology: your chart in 12 palaces"], ["bazi/", "BaZi", "Four Pillars of Destiny: your birth in 8 characters"], ["chinese-zodiac/", "Chinese zodiac", "Your animal by birth year"], ["chinese-zodiac-compatibility/", "Compatibility", "Compare two signs"]]],
    ["Divination & astrology", [["i-ching/", "I Ching", "The Book of Changes: toss coins, read a hexagram"], ["tarot/", "Tarot", "1, 3 or 5 cards"], ["birth-chart/", "Birth chart", "Sun, Moon, rising, houses"], ["numerology/", "Numerology", "Life Path and more"]]],
  ];
  const ICON = { "chinese-calendar/": "曆", "lunar-date-converter/": "⇄", "auspicious-days/": "吉", "chinese-new-year/": "春", "zi-wei-dou-shu/": "紫", "bazi/": "柱", "chinese-zodiac/": "生", "chinese-zodiac-compatibility/": "合", "i-ching/": "☯", "tarot/": "✦", "birth-chart/": "☾", "numerology/": "№" };
  const nextNY = [NOW_Y, NOW_Y + 1].find((y) => newYear(y) >= `${NOW_Y}-${pad(new Date().getMonth() + 1)}-${pad(new Date().getDate())}`) ?? NOW_Y + 1;
  const shortcuts = `<section class="shortcuts" aria-label="Shortcuts"><div class="quick"><a href="${u("lunar-date-converter/")}" class="qbtn"><i>⇄</i>Convert a lunar date</a><a href="${u("chinese-calendar/")}" class="qbtn"><i>曆</i>Look up another date</a><a href="${u("auspicious-days/")}" class="qbtn"><i>吉</i>Lucky days by activity</a><a href="${u("zi-wei-dou-shu/")}" class="qbtn"><i>紫</i>Zi Wei Dou Shu chart</a></div></section>`;
  return `${latestArticles()}${shortcuts}<section class="home-links">${groups.map(([g, items]) => `<h2>${g}</h2><div class="feat">${items.map(([h, t, d]) => `<a href="${u(h)}"><span class="fi" aria-hidden="true">${ICON[h] || "✶"}</span><b>${t}</b><span>${d}</span></a>`).join("")}</div>`).join("")}
<h2>Quick links</h2><p><a data-today-link="Chinese calendar for {d}" href="${u("calendar/")}">Today's calendar page</a> · ${[NOW_Y, NOW_Y + 1].filter(inCal).map((y) => `<a href="${u(`calendar/${y}/`)}">${y} Chinese calendar</a>`).join(" · ")} · ${nyLink(nextNY, `Chinese New Year ${nextNY}`)} · <a href="${u("i-ching/hexagrams/")}">64 hexagrams</a> · <a href="${u("tarot/cards/")}">78 tarot cards</a></p></section>`;
}
function page404() {
  const js = `<script>(function(){var B=${JSON.stringify(BASE)},R=${JSON.stringify(REDIRECTS).replace(/</g, "\\u003c")},p=location.pathname;if(p.indexOf(B)!==0)return;p=p.slice(B.length);if(p&&p.slice(-1)!=="/"&&p.indexOf(".")<0)p+="/";for(var i=0;i<R.length;i++){var f=R[i][0],t=R[i][1];if(f.slice(-1)==="*"){var s=f.slice(0,-1);if(p.indexOf(s)===0){location.replace(B+t.replace(":splat",p.slice(s.length)));return}}else if(p===f){location.replace(B+t);return}}})();</script>`;
  write("404.html", render({ p: "404.html", title: "Page Not Found", h1: "Page not found", desc: "The page you are looking for does not exist or has moved. Go back to the home page or open the Chinese calendar.", noindex: true,
    body: `${js}<p>This page does not exist or has moved.</p><p><a class="btn" href="${u()}">Home</a> <a class="btn ghost" href="${u("calendar/")}">Chinese calendar</a></p>` }), { noindex: true });
}

// ---------- Old addresses from the site's first (Vietnamese) version, kept as 301 redirects ----------
function redirectRules() {
  const r = [];
  OLD_HEX.forEach((o, i) => r.push([`kinh-dich/${o}/`, hexPath(i + 1)]));
  L.TAROT.forEach((c) => r.push([`tarot/${slug(c.name)}/`, cardPath(c)]));
  STARS.forEach((S, i) => r.push([`tu-vi/sao/${OLD_STARS[i]}/`, `zi-wei-dou-shu/stars/${S.slug}/`]));
  PAL.forEach((P, i) => r.push([`tu-vi/cung/${OLD_PALACES[i]}/`, `zi-wei-dou-shu/palaces/${P.slug}/`]));
  OLD_SIGNS.forEach((o, i) => r.push([`cung-hoang-dao/${o}/`, `zodiac-signs/${L.SIGNS[i].slug}/`]));
  OLD_ANIMALS.forEach((o, i) => r.push([`con-giap/${o}/`, `chinese-zodiac/${L.ANIMALS[i].slug}/`]));
  NUMS.forEach((n) => r.push([`than-so-hoc/so-${n}/`, `numerology/number-${n}/`]));
  for (const [o, n] of Object.entries(OLD_TOOLS)) r.push([o, n]);
  for (const [o, n] of Object.entries(OLD_ACTIVITIES)) r.push([`ngay-tot/${o}/*`, n ? `lucky-days/${n}/:splat` : "lucky-days/"]);
  r.push(["lich-am/*", "calendar/:splat"], ["tuoi/*", "chinese-zodiac/:splat"]);
  return r;
}
const REDIRECTS = [];

function siteFiles() {
  // Cloudflare Pages: permanent (301) redirects. GitHub Pages ignores this file; the 404 page redirects there instead.
  fs.writeFileSync(path.join(OUT, "_redirects"), REDIRECTS.map(([a, b]) => `${BASE}${a} ${BASE}${b} 301`).join("\n") + "\n");
  // Cloudflare Pages: every deployment also answers on <project>.pages.dev and <hash>.<project>.pages.dev.
  // Those copies are kept out of search results; the real domain is unaffected (pattern from Cloudflare's docs).
  fs.writeFileSync(path.join(OUT, "_headers"), [
    "# Keep pages.dev deployment and preview addresses out of search results.",
    "https://:project.pages.dev/*", "  X-Robots-Tag: noindex", "",
    "https://:version.:project.pages.dev/*", "  X-Robots-Tag: noindex", "",
  ].join("\n"));
  const xml = (urls) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((x) => `<url><loc>${esc(x.loc)}</loc>${x.lastmod ? `<lastmod>${esc(x.lastmod)}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`;
  // A sitemap file's own <lastmod> is the newest <lastmod> inside it (left out when none of its pages has one).
  const fileMod = {};
  const newest = (urls) => urls.reduce((b, x) => (x.lastmod && (!b || Date.parse(x.lastmod) > Date.parse(b)) ? x.lastmod : b), "");
  const names = [];
  // Preview builds are hidden from search engines, so they get no sitemap.
  if (!PREVIEW) for (const [k, urls] of Object.entries(sitemaps)) { for (let i = 0; i * 40000 < urls.length; i++) { const n = `sitemap-${k}${i ? "-" + (i + 1) : ""}.xml`; const part = urls.slice(i * 40000, (i + 1) * 40000); fs.writeFileSync(path.join(OUT, n), xml(part)); fileMod[n] = newest(part); names.push(n); } }
  if (!PREVIEW) fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${names.map((n) => `<sitemap><loc>${esc(abs(n))}</loc>${fileMod[n] ? `<lastmod>${esc(fileMod[n])}</lastmod>` : ""}</sitemap>`).join("\n")}\n</sitemapindex>\n`);
  fs.writeFileSync(path.join(OUT, "robots.txt"), PREVIEW ? `# Preview build: pages carry "noindex" so only the final domain gets indexed.\nUser-agent: *\nAllow: /\n` : `User-agent: *\nAllow: /\n\nSitemap: ${abs("sitemap.xml")}\n`);
  fs.writeFileSync(path.join(OUT, "manifest.webmanifest"), JSON.stringify({ name: `${NAME} – ${TAGLINE}`, short_name: NAME, lang: "en", start_url: u(), scope: u(), display: "standalone", background_color: "#f7f2e8", theme_color: "#0e1330", icons: [{ src: u("assets/icon-192.png"), sizes: "192x192", type: "image/png" }, { src: u("assets/icon-512.png"), sizes: "512x512", type: "image/png" }] }, null, 2));
  if (ADS) fs.writeFileSync(path.join(OUT, "ads.txt"), `google.com, ${ADS.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`);
  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
}

// ---------- Run ----------
const t0 = Date.now();
if (BLOG.warnings.length) console.warn("Blog warnings:\n  " + BLOG.warnings.join("\n  "));
if (BLOG.errors.length) { console.error("Blog errors (fix these files, then push again):\n  " + BLOG.errors.join("\n  ")); process.exit(1); }
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "THIRD-PARTY-LICENSES.md"), path.join(OUT, "THIRD-PARTY-LICENSES.txt"));
// Copy only the pictures used by published posts, so draft covers never go online.
for (const f of new Set(BLOG.published.flatMap((p) => p.images))) { const to = path.join(OUT, "blog", "images", f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, "content", "images", f), to); }
REDIRECTS.push(...redirectRules());
toolPages();
indexPages();
page404();
for (let y = Y0; y <= Y1; y++) { yearPage(y); for (let m = 1; m <= 12; m++) { monthPage(y, m); for (let d = 1; d <= dim(y, m); d++) dayPage(y, m, d); } }
for (const a of L.ACTIVITIES) for (const [y, m] of monthsLD()) luckyPage(a.id, y, m);
for (let y = AGE0; y <= AGE1; y++) zodiacYearPage(y);
L.ANIMALS.forEach((_, i) => animalPage(i));
for (let y = NY0; y <= NY1; y++) newYearPage(y);
for (let n = 1; n <= 64; n++) hexPage(n);
L.TAROT.forEach(cardPage);
STARS.forEach(starPage);
PAL.forEach(palacePage);
L.SIGNS.forEach(signPage);
NUMS.forEach(numPage);
blogPages();
siteFiles();
let files = 0; (function count(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? count(path.join(d, e.name)) : files++; })(OUT);
console.log(`Blog: ${BLOG.published.length} published, ${BLOG.drafts} draft(s), ${BLOG.scheduled.length} scheduled${BLOG.scheduled[0] ? ` (next: ${BLOG.scheduled[0].file} at ${BLOG.scheduled[0].publishedAt})` : ""}.`);
console.log(`Built ${pageCount} pages (${files} files) in ${((Date.now() - t0) / 1000).toFixed(1)} s · ${SITE} · base ${BASE}${PREVIEW ? " · PREVIEW (noindex)" : ""}`);
if (files > 20000) console.warn(`WARNING: ${files} files is over the 20,000-file limit of Cloudflare Pages (free plan).`);
else if (files > 18500) console.warn(`Note: ${files} files, close to the 20,000-file limit of Cloudflare Pages (free plan).`);
