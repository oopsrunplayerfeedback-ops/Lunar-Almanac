// Static site generator. GitHub Actions runs this file on every push and once a week.
// Local test: node scripts/generate.mjs   (output goes to dist/)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as L from "./lib.mjs";
import { TOOLS, STATIC_PAGES } from "./content.mjs";
import { OLD_HEX, OLD_SIGNS, OLD_ANIMALS, OLD_STARS, OLD_PALACES, OLD_TOOLS, OLD_ACTIVITIES } from "./redirects.mjs";
import { loadPosts, markdown, liveText, TOOL_PATHS } from "./blog.mjs";
import { pairSlug, pairPath, relations, pairText, plural, factLine } from "./compat.mjs";
import { PAIR_NOTES } from "./compat-notes/index.mjs";
import { buildGuides, WHAT_YEAR_PATH, ASTRO_PATH } from "./guides.mjs";
import { buildReference, festHubByKey, horoPath, HORO_Y, pillarPathByLabel, termPath, hourPathByAnimal, FOOT_CALENDAR, FOOT_ASTRO } from "./reference.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist");

// ---------- Settings (site.config.json is optional: defaults are used when it is missing) ----------
const DEFAULTS = {
  name: "Lucky Almanac", tagline: "Lunar Calendar & Astrology", siteUrl: "", contact: "", googleSiteVerification: "", adsenseClient: "",
  visitorCounter: false, calendar: "CN", preview: null,
  calendarFrom: 2000, calendarTo: 2035, indexDaysFrom: 2024, indexDaysTo: 2030, ageFrom: 1940, ageTo: 2030,
  luckyDaysFrom: "2026-01", luckyDaysTo: "2028-12", newYearFrom: 2024, newYearTo: 2035, moonFrom: 2025, moonTo: 2030,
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
// Visitor counter ("online now" and "today"): needs the Cloudflare Pages Function in functions/api/visit.js and a D1 database (README).
const VC = cfg.visitorCounter === true && !PREVIEW;
// The counter keeps counting from day one but only appears once a day reaches this many visitors
// (site.config.json "visitorCounterShowFrom"; 0 shows it always).
const VC_MIN = Number.isFinite(cfg.visitorCounterShowFrom) ? Math.max(0, cfg.visitorCounterShowFrom) : 200;
const MOON0 = cfg.moonFrom, MOON1 = cfg.moonTo;
// Seasonal tools name the coming year from October on (people search "2027" in late 2026).
const TARGET_Y = new Date().getMonth() >= 9 ? NOW_Y + 1 : NOW_Y;
const ADS = /^ca-pub-\d{10,20}$/.test(String(cfg.adsenseClient || "").trim()) ? String(cfg.adsenseClient).trim() : "";
// Microsoft Clarity project id (site.config.json "clarityId"). Left out of preview builds so test visits are not recorded.
// Its script is fetched 1.5 s after the page has loaded, so it does not compete with the page itself (calls made before that are queued).
const CLARITY = /^[a-z0-9]{6,20}$/.test(String(cfg.clarityId || "").trim()) ? String(cfg.clarityId).trim() : "";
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
const nm = (t) => String(t || "").replaceAll("{name}", NAME).replaceAll("{year}", String(TARGET_Y));
// The email link is wrapped in email_off comments so Cloudflare's email obfuscation leaves it as a plain mailto: link.
// Otherwise the link points to /cdn-cgi/l/email-protection, which Pages answers with 404 when the decoding script
// does not run. The address is already public as plain text in the Organization JSON-LD.
const fill = (html) => String(html || "").replaceAll("{name}", esc(NAME)).replaceAll("{year}", String(TARGET_Y)).replaceAll("{base}", BASE).replaceAll("{contact}", cfg.contact ? `<!--email_off--><a href="mailto:${esc(cfg.contact)}">${esc(cfg.contact)}</a><!--/email_off-->` : "contact details will be published here soon")
  .replaceAll("{clarity}", CLARITY ? `<h2>Usage analytics</h2><p>We use Microsoft Clarity to see how visitors use the site, for example which pages are read, where people click and how far they scroll, so we can fix problems and improve it. Clarity uses cookies and similar technology to collect this usage data; on our calculators and charts, everything on the page is masked, so the birth dates, names and readings you enter or see there are not collected. The data is processed by Microsoft; see the <a href="https://privacy.microsoft.com/privacystatement" rel="nofollow">Microsoft Privacy Statement</a>.</p>` : "")
  .replaceAll("{ads}", ADS ? `<h2>Advertising</h2><p>This site shows ads served by Google AdSense. Google and its partners may use cookies to show ads based on your visits to this and other websites. You can opt out of personalized advertising in <a href="https://adssettings.google.com" rel="nofollow">Google's Ad Settings</a>. Visitors in the European Economic Area, the UK and Switzerland are asked for consent first.</p>` : "");
const { fmtLong, fmtShort, ordinal, lunarMonthName, yearInfo, WEEKDAYS, MONTHS, daysIn: dim } = L;
const hash = (f) => crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, f))).digest("hex").slice(0, 8);
// Required files: say clearly which one is missing instead of failing with a stack trace.
for (const f of ["assets/site.css", "assets/app.js", "assets/cal.js", "scripts/lib.mjs"]) if (!fs.existsSync(path.join(ROOT, f))) { console.error(`Missing required file: ${f}. Run "node scripts/build.mjs" (needs esbuild) or restore it from the full project.`); process.exit(1); }
// Both fonts are preloaded: the serif one draws the page title (usually the largest text on screen), DM Sans the body.
// The ?v= hash matches the one scripts/build.mjs writes into site.css, so the preload is reused.
const FONT_PRELOAD = ["almanac-serif", "dm-sans"].map((n) => `<link rel="preload" href="${u(`assets/fonts/${n}.woff2`)}?v=${hash(`assets/fonts/${n}.woff2`)}" as="font" type="font/woff2" crossorigin>`).join("");
const V_CSS = hash("assets/site.css"), V_JS = hash("assets/app.js"), V_CAL = hash("assets/cal.js");
// Per-page bundles built by scripts/build.mjs (assets/p/<page>.js); a page without one loads the full app.js.
const PAGE_JS = Object.fromEntries((fs.existsSync(path.join(ROOT, "assets/p")) ? fs.readdirSync(path.join(ROOT, "assets/p")) : []).filter((f) => f.endsWith(".js")).map((f) => [f.slice(0, -3), hash(`assets/p/${f}`)]));
const appScript = (app) => CAL_KEYS.has(app) ? `${u("assets/cal.js")}?v=${V_CAL}` : PAGE_JS[app] ? `${u(`assets/p/${app}.js`)}?v=${PAGE_JS[app]}` : `${u("assets/app.js")}?v=${V_JS}`;

// Tools that only need the light calendar bundle.
const CAL_KEYS = new Set(["today", "calendar", "convert", "lucky-days", "zodiac", "profile", "lunar-age", "gender"]);
const sitemaps = { "calendar-days": [], pages: [], blog: [] };
let pageCount = 0;

// ---------- Page frame ----------
const NAV = [["chinese-calendar/", "Calendar"], ["auspicious-days/", "Auspicious Days"], ["chinese-zodiac/", "Chinese Zodiac"], ["zi-wei-dou-shu/", "Zi Wei"], ["bazi/", "BaZi"], ["i-ching/", "I Ching"], ["tarot/", "Tarot"], ["blog/", "Blog"]];
const FOOT = [
  ["Calendar", [["", "Lunar calendar today"], ["chinese-calendar/", "Monthly calendar"], ["calendar/", "Calendar by year"], ["lunar-date-converter/", "Lunar date converter"], ["auspicious-days/", "Auspicious days finder"], ["lucky-days/", "Lucky days by month"], ["chinese-new-year/", "Chinese New Year dates"], [WHAT_YEAR_PATH, "What year is it in China?"], ["moon-calendar/", "Full moon calendar"], ...FOOT_CALENDAR, ["lunar-age-calculator/", "Lunar age calculator"], ["chinese-calendar-widget/", "Free calendar widget"]]],
  ["Chinese astrology", [[ASTRO_PATH, "Chinese astrology guide"], ["chinese-zodiac/", "Chinese zodiac"], ["chinese-zodiac-compatibility/", "Zodiac compatibility"], ["zi-wei-dou-shu/", "Zi Wei Dou Shu chart"], ["zi-wei-dou-shu/guide/", "Zi Wei stars & palaces"], ["bazi/", "BaZi calculator"], ["chinese-gender-calendar/", "Chinese gender calendar"], ...FOOT_ASTRO]],
  ["Divination", [["i-ching/", "I Ching reading"], ["i-ching/hexagrams/", "64 hexagrams"], ["tarot/", "Tarot reading"], ["tarot/cards/", "78 tarot cards"], ["palm-reading/", "Palm reading"], ["face-reading/", "Face reading"]]],
  ["Astrology & more", [["birth-chart/", "Birth chart"], ["zodiac-signs/", "12 zodiac signs"], ["numerology/", "Numerology"], ["blog/", "Articles"], ["about/", "About"], ["methodology/", "How we calculate"], ["editorial-policy/", "Editorial policy"], ["contact/", "Contact"], ["privacy/", "Privacy"], ["terms/", "Terms"]]],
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
    solar, canchi: esc(`${D.dp.label} day · ${D.mp.label} month · ${Lu.yearName} year`),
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
<div class="t-calsw" role="group" aria-label="Lunar calendar">${HERO_CALS.map(([k, n]) => `<button type="button" data-cal="${k}" aria-pressed="${k === CAL}">${n}</button>`).join("")}</div>
<a class="btn gold block" data-h="link" href="${u(H.link)}">See today in detail →</a>
<div class="t-cal" data-h="cal">${H.cal}</div></div>`;
};
// Home page: the calendar switch sits in the Today card and the three most used tools right next to it, so neither
// needs a long scroll on a phone. The buttons work once cal.js has loaded (it marks the visitor's saved calendar).
const HERO_CALS = [["CN", "China"], ["VN", "Vietnam"], ["KR", "Korea"]];
const HERO_QUICK = () => `<nav class="hero-quick" aria-label="Popular tools">${[["auspicious-days/", "吉", "Lucky days by activity"], ["lunar-date-converter/", "⇄", "Convert a lunar date"], ["chinese-calendar/", "曆", "Look up another date"]].map(([h, i, t]) => `<a href="${u(h)}"><i aria-hidden="true">${i}</i>${t}</a>`).join("")}</nav>`;
const ldJson = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
// Visitor counter: a small fixed button (no layout shift) that appears once the counter answers; tapping it opens
// a short explanation. Each browser keeps one random ID in localStorage; the server stores no name, IP address or
// birth data. A ping goes out every 2 minutes while the tab is visible ("online" = active in the last 5 minutes).
// Several tabs share one answer for a minute (localStorage), requests time out after 8 seconds, and the button
// hides itself when the numbers are more than 6 minutes old, so it never shows stale figures.
const VISITORS = `<template id="tc-vc-tpl"><button class="vc" id="tc-visitors" type="button" hidden aria-expanded="false" aria-controls="tc-visitors-more"><span class="live" aria-hidden="true"></span><span><b data-v="online">0</b> online</span><span class="vc-sep" aria-hidden="true">·</span><span><b data-v="today">0</b> today</span></button>
<div class="vc-panel" id="tc-visitors-more" role="region" aria-label="Visitor counter" hidden><p><b data-v="online">0</b> people active in the last 5 minutes</p><p><b data-v="today">0</b> visitors today (the day runs from midnight UTC)</p><p><b data-v="total">0</b> visits in total (each browser counts once a day)</p><p class="small"><a href="${u("privacy/")}#visitor-counter">How the counter works</a></p></div></template>
<script>(function(){var tp=document.getElementById("tc-vc-tpl"),b=null,pn=null;if(!tp||!tp.content||!window.fetch||navigator.webdriver)return;var S=localStorage,id,K="luckyalmanac:vid",C="luckyalmanac:vstat";try{id=S.getItem(K);if(!/^[0-9a-f]{32}$/.test(id||"")){id=Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)),function(x){return(x<16?"0":"")+x.toString(16)}).join("");S.setItem(K,id)}}catch(e){return}
var f=function(n){return Number(n).toLocaleString("en-US")},busy=!1,last=0;
function mount(){if(b)return;tp.parentNode.insertBefore(tp.content.cloneNode(!0),tp);b=document.getElementById("tc-visitors");pn=document.getElementById("tc-visitors-more");
b.onclick=function(){var o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",o?"true":"false");pn.hidden=!o}}
function show(d,t){if(!d||typeof d.online!=="number")return;if(d.today<${VC_MIN}){if(b){b.hidden=!0;pn.hidden=!0}return}mount();last=t;document.querySelectorAll("[data-v]").forEach(function(e){e.textContent=f(d[e.getAttribute("data-v")])});b.setAttribute("aria-label",f(d.online)+" online, "+f(d.today)+" visitors today. Show details");b.hidden=!1}
function stale(){if(b&&last&&Date.now()-last>36e4){b.hidden=!0;pn.hidden=!0;b.setAttribute("aria-expanded","false")}}
function ping(){if(busy||document.visibilityState==="hidden")return;var c=null;try{c=JSON.parse(S.getItem(C))}catch(e){}if(c&&Date.now()-c.t<6e4){show(c.d,c.t);return}busy=!0;var ac=window.AbortController?new AbortController:null,tm=setTimeout(function(){ac&&ac.abort()},8e3);
fetch(${JSON.stringify(u("api/visit"))},{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:id}),credentials:"omit",signal:ac?ac.signal:void 0}).then(function(r){return r.ok?r.json():null}).then(function(d){clearTimeout(tm);busy=!1;if(d&&typeof d.online==="number"){var t=Date.now();try{S.setItem(C,JSON.stringify({t:t,d:d}))}catch(e){}show(d,t)}else stale()}).catch(function(){clearTimeout(tm);busy=!1;stale()})}
setTimeout(ping,1200);setInterval(function(){ping();stale()},12e4);document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")ping()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&pn&&!pn.hidden){pn.hidden=!0;b.setAttribute("aria-expanded","false");b.focus()}})})();</script>`;
// Which main-menu entry a page belongs to, so the menu can show where you are.
const NAV_SECTIONS = [["calendar/", "chinese-calendar/"], ["lucky-days/", "auspicious-days/"], ["chinese-zodiac-compatibility/", "chinese-zodiac/"], ["chinese-horoscope/", "chinese-zodiac/"], ["festivals/", "chinese-calendar/"], ["solar-terms/", "chinese-calendar/"], ["chinese-hours/", "chinese-calendar/"]];
function navSection(p) {
  for (const [h] of NAV) if (p === h || (h && p.startsWith(h))) return h;
  for (const [pre, h] of NAV_SECTIONS) if (p.startsWith(pre)) return h;
  return null;
}
const navAttr = (h, p, sec) => (h === p ? ' aria-current="page" class="on"' : h === sec ? ' class="on"' : "");
// The mobile menu puts today's calendar and the articles first, so they are one tap away.
const MNAV_TOP = [["", "☯", "Lunar calendar today"], ["blog/", "✎", "Articles"]];
function render({ p, title, desc, h1, lead = "", body = "", crumbs = [], crumbName = "", schema = [], noindex = false, app = null, home = false, ogImage = "", ogType = "website", extraHead = "", article = false }) {
  // Keep titles short for search results: drop the brand suffix when it would push the title past 70 characters.
  const fullTitle = (title + " | " + NAME).length <= 70 || home ? `${title} | ${NAME}` : title;
  // Every page except the home page and the 404 page gets a breadcrumb trail, at least "Home › Page".
  const bc = home || p.endsWith(".html") ? [] : [["", "Home"], ...crumbs], here = crumbName || h1, sec = navSection(p);
  const ld = [...schema];
  // Guide pages (year overviews, horoscopes) describe themselves as an Article by the site. No dates are given:
  // these pages are rebuilt from the calendar rules, so a "modified" date would only be the build date.
  if (article && !noindex) ld.unshift({ "@context": "https://schema.org", "@type": "Article", headline: nm(h1), description: nm(desc), inLanguage: "en", mainEntityOfPage: abs(p), image: abs("assets/og.png"),
    author: { "@type": "Organization", name: NAME, url: abs("") }, publisher: { "@type": "Organization", name: NAME, logo: { "@type": "ImageObject", url: abs("assets/icon-512.png") } } });
  if (bc.length) ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [...bc, [p, here]].map(([cp, nm], i) => ({ "@type": "ListItem", position: i + 1, name: nm, item: abs(cp) })) });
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
${home && cfg.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(cfg.googleSiteVerification)}">\n` : ""}${FONT_PRELOAD}
<link rel="stylesheet" href="${u("assets/site.css")}?v=${V_CSS}">
<script>try{var S=localStorage,O="thienco:",N="luckyalmanac:",K=[],i,k;for(i=0;i<S.length;i++){k=S.key(i);if(k&&k.indexOf(O)===0)K.push(k)}for(i=0;i<K.length;i++){k=N+K[i].slice(O.length);if(S.getItem(k)==null)S.setItem(k,S.getItem(K[i]));S.removeItem(K[i])}var t=S.getItem("luckyalmanac:theme");if(t)document.documentElement.dataset.theme=JSON.parse(t)}catch(e){}</script>
${CLARITY && !PREVIEW ? `<script>(function(c,l,a,r,i){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};function g(){var t=l.createElement(r),y=l.getElementsByTagName(r)[0];t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y.parentNode.insertBefore(t,y)}function w(){setTimeout(g,1500)}l.readyState==="complete"?w():c.addEventListener("load",w)})(window,document,"clarity","script","${CLARITY}");</script>\n` : ""}${ADS ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS)}" crossorigin="anonymous"></script>\n` : ""}${ld.map(ldJson).join("\n")}
</head><body>
<a class="skip" href="#page-title">Skip to content</a>
<header class="site-h"><div class="wrap hb">
<a class="brand" href="${u()}"><span class="logo" aria-hidden="true">☯</span> ${esc(NAME)}</a>
<nav class="nav" aria-label="Main menu">${NAV.map(([h, t]) => `<a href="${u(h)}"${navAttr(h, p, sec)}>${t}</a>`).join("")}</nav>
<details class="mnav"><summary aria-label="Open menu">☰</summary><div class="mnav-in"><div class="mnav-top">${MNAV_TOP.map(([h, i, t]) => `<a href="${u(h)}"${navAttr(h, p, h && p.startsWith(h) ? h : null)}><span aria-hidden="true">${i}</span> ${t}</a>`).join("")}</div>${FOOT.map(([g, items]) => `<div><b>${g}</b>${items.filter(([h]) => !MNAV_TOP.some(([x]) => x === h)).map(([h, t]) => `<a href="${u(h)}"${h === p ? ' aria-current="page" class="on"' : ""}>${t}</a>`).join("")}</div>`).join("")}</div></details>
<button class="theme-btn" type="button" aria-label="Switch light or dark theme" onclick="var d=document.documentElement,t=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=t;try{localStorage.setItem('luckyalmanac:theme',JSON.stringify(t))}catch(e){}">☾</button>
</div></header>
<section class="hero${home ? " hero-home" : ""}" aria-labelledby="page-title"><div class="stars" aria-hidden="true"></div>${WHEEL}
<div class="wrap hero-in"><div class="hero-text">
${bc.length ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${bc.map(([cp, nm]) => `<li><a href="${u(cp)}">${esc(nm)}</a></li>`).join("")}<li aria-current="page">${esc(here)}</li></ol></nav>` : ""}
<h1 id="page-title" tabindex="-1">${home && h1.includes(": ") ? `${esc(h1.split(": ")[0])}: <span class="h1-tail">${esc(h1.split(": ").slice(1).join(": "))}</span>` : esc(h1)}</h1>
${lead ? `<p class="lead">${lead}</p>` : ""}
</div>${home ? HERO_WIDGET() + HERO_QUICK() : ""}</div></section>
<main id="main-content" class="wrap"${app && CLARITY ? ` data-clarity-mask="true"` : ""}>
${home ? `<h2 class="sec-h">Today in detail</h2>` : ""}
${app ? `<div id="tc-app" class="tc-app" data-app="${esc(app)}"><noscript><p class="card">This tool needs JavaScript.</p></noscript><p class="muted">Loading the tool…</p></div>` : ""}
${body}
</main>
<footer class="site-f"><div class="wrap">
<div class="fgrid">${FOOT.map(([g, items]) => `<div><b>${g}</b>${items.map(([h, t]) => `<a href="${u(h)}">${t}</a>`).join("")}</div>`).join("")}</div>
<p class="small">Calendar, astrology and divination content is for cultural interest and reflection only. It is not medical, financial or legal advice.</p>
<p class="small">© ${NOW_Y} ${esc(NAME)} · <a href="${u("THIRD-PARTY-LICENSES.txt")}">Open-source licenses</a></p>
</div></footer>
<script>(function(){var t=new Date(),y=t.getFullYear();if(y<${Y0}||y>${Y1})return;var M=${JSON.stringify(MONTHS)},p=function(n){return(n<10?"0":"")+n};var c=null;try{c=JSON.parse(localStorage.getItem("luckyalmanac:calendar"))}catch(e){}var ds=y+"-"+p(t.getMonth()+1)+"-"+p(t.getDate());document.querySelectorAll("[data-today-link]").forEach(function(a){a.href=c&&c!==${JSON.stringify(CAL)}?"${u("chinese-calendar/")}?d="+ds:"${u("calendar/")}"+ds.replace(/-/g,"/")+"/";a.textContent=a.getAttribute("data-today-link").replace("{d}",M[t.getMonth()]+" "+t.getDate()+", "+y)});var today=Date.UTC(y,t.getMonth(),t.getDate());document.querySelectorAll("[data-countdown]").forEach(function(el){var q=el.getAttribute("data-countdown").split("-"),d=Math.round((Date.UTC(+q[0],q[1]-1,+q[2])-today)/864e5);el.textContent=d>1?d+" days to go":d===1?"Tomorrow!":d===0?"It's today!":"This date has passed."})})();</script>
${VC ? VISITORS : ""}
${app ? `<script>window.TC={name:${JSON.stringify(NAME)},base:${JSON.stringify(BASE)},page:${JSON.stringify(app)},y0:${Y0},y1:${Y1},cal:${JSON.stringify(CAL)}};</script>\n<script src="${appScript(app)}" defer></script>` : ""}
</body></html>`;
}
function write(p, html, opts = {}) {
  const file = p.endsWith(".html") ? path.join(OUT, p) : path.join(OUT, p, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  pageCount++;
  if (!opts.noindex && !p.endsWith(".html")) sitemaps[opts.map || "pages"].push({ loc: abs(p), lastmod: opts.lastmod || "" });
}
const PAGE_DESC = new Map(); // page path → meta description, reused by llms.txt
function page(o) { if (!o.noindex) PAGE_DESC.set(o.p, nm(o.desc)); write(o.p, render(o), { noindex: o.noindex, map: o.map, lastmod: o.lastmod }); }

// ---------- Blog ----------
// BLOG_NOW lets you preview the blog as it will look on a later date, e.g. BLOG_NOW=2027-01-01T00:00:00+09:00
const BLOG_TIME = process.env.BLOG_NOW ? new Date(process.env.BLOG_NOW) : new Date();
const BLOG = loadPosts(ROOT, BLOG_TIME);
// A published post shows only the links and "see …" sentences whose articles are live too (see liveText in blog.mjs).
const LIVE_SLUGS = new Set(BLOG.published.map((P) => P.slug));
for (const P of BLOG.published) { P.body = liveText(P.body, (s) => LIVE_SLUGS.has(s)); P.words = P.body.split(/\s+/).filter(Boolean).length; }
// When a post last changed: its updatedAt if that is after publishedAt and not in the future, otherwise publishedAt.
// Used for the sitemap <lastmod>, the "Updated" line, article:modified_time and dateModified, so all four always agree.
const postModified = (P) => { const t = P.updatedAt ? Date.parse(P.updatedAt) : NaN; return t > P.time && t <= BLOG_TIME.getTime() ? String(P.updatedAt) : P.publishedAt; };
const newestModified = (list) => list.reduce((best, P) => { const m = postModified(P); return !best || Date.parse(m) > Date.parse(best) ? m : best; }, "");

// ---------- Content helpers ----------
const ACT = Object.fromEntries(L.ACTIVITIES.map((a) => [a.id, a]));
const dayPath = (y, m, d) => `calendar/${y}/${pad(m)}/${pad(d)}/`;
// Today in China (UTC+8) at build time; pages fill in the visitor's own date with JavaScript.
const BUILD_DAY = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const inCal = (y) => y >= Y0 && y <= Y1;
const dayLink = (y, m, d, text) => (inCal(y) ? `<a href="${u(dayPath(y, m, d))}">${text}</a>` : text);
const isoLink = (s, text) => { const [y, m, d] = s.split("-").map(Number); return dayLink(y, m, d, text ?? fmtLong(s)); };
// Links to the reference pages (pillars, solar terms, hours); plain text when there is no page.
const refLink = (p, text) => (p ? `<a href="${u(p)}">${text}</a>` : text);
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
 <div class="dc-grid"><div><span>Day pillar</span><b>${refLink(pillarPathByLabel(D.dp.label), D.dp.label)}</b><em>${D.dp.naYin}</em></div><div><span>Month pillar</span><b>${refLink(pillarPathByLabel(D.mp.label), D.mp.label)}</b></div><div><span>Year</span><b>${refLink(pillarPathByLabel(Ln.yearName), Ln.yearName)}</b><em>Year of the ${Y.title}</em></div><div><span>Current solar term</span><b>${refLink(termPath(D.term.current.name), D.term.current.name)}</b><em>${L.termSince(D.term.current, s)}. ${esc(D.termMeaning)}</em></div></div>
 <div class="dc-tags"><span class="tag">${O.name} officer <span class="han">${O.han}</span></span><span class="tag ${D.mansion.lucky ? "good" : "bad"}">Mansion: ${D.mansion.name}</span>${D.sanNiang ? `<span class="tag bad">San Niang Sha</span>` : ""}${D.yueJi ? `<span class="tag bad">Moon taboo day</span>` : ""}<span class="tag">Clashes with ${D.clash.name}</span></div>
</div>
<nav class="jump" aria-label="On this page"><a href="#lucky-hours">Lucky hours</a><a href="#do-avoid">Do &amp; avoid</a><a href="#good-for">Good for…</a><a href="#solar-term">Solar term</a></nav>
<p>${nice} is <b>day ${Ln.day} of the ${lunarMonthName(Ln)}</b> in the Chinese calendar, in the ${Y.label} year (Year of the ${Y.title}). The day pillar is ${D.dp.label} (${D.dp.naYin}). It is a ${D.spirit.good ? "Yellow Path (auspicious)" : "Black Path (inauspicious)"} day ruled by the ${D.spirit.name}, with the ${O.name} (${O.pinyin}) officer: ${O.meaning}. The lunar mansion is ${D.mansion.name} in the ${D.mansion.group}, considered ${D.mansion.lucky ? "lucky" : "unlucky"}.${D.sanNiang ? " It is also a San Niang Sha day, when tradition avoids weddings and big starts." : ""}${D.yueJi ? " It is a moon taboo day (the 5th, 14th or 23rd of the lunar month)." : ""}</p>
<div class="two eq">
 <section class="card" id="lucky-hours"><h2>Lucky hours</h2><ul class="hlist">${gh.map((h) => `<li><b>${refLink(hourPathByAnimal(h.animal), h.animal)}</b> ${range(h)} <span class="muted">${h.spiritName}</span></li>`).join("")}</ul>
 <h3>Unlucky hours</h3><p class="small">${bh.map((h) => `${h.animal} (${range(h)})`).join(", ")}</p><p class="small muted">The double hours follow local clock time wherever you are.</p></section>
 <section class="card" id="do-avoid"><h2>What to do and avoid</h2>
 <p><b>The ${O.name} officer favors:</b> ${favors.length ? favors.join(", ") : "everyday tasks"}.</p><p><b>The ${O.name} officer is unfavorable for:</b> ${avoid.length ? avoid.join(", ") : "nothing major"}.</p>${conflict.length ? `<p class="note">The ${O.name} officer favors ${conflict.join(", ")}, but ${drags.join(" and ")}, so the overall score stays low. See the table below.</p>` : ""}
 <p><b>Clashing sign:</b> people born in the year of the ${animalLink((D.dp.branchIndex + 6) % 12)} should think twice before choosing this day for a major event.</p></section>
</div>
<section class="card" id="good-for"><h2>Is ${nice} a good day?</h2>
<p>${good.length ? `Taking every factor together, the day <b>suits ${good.join(", ")}</b>.` : "Taking every factor together (the day spirit, officer, lunar mansion and taboo days), the day does not stand out for any major event."}${bad.length ? ` The score is low for ${bad.join(", ")}, so those are better avoided.` : ""}</p>
<table class="tbl"><thead><tr><th>Activity</th><th>Verdict</th><th>Points</th></tr></thead><tbody>${scores.map((x) => `<tr><td>${x.a.name}</td><td>${pill(L.verdict(x.s))}</td><td>${x.s > 0 ? "+" : ""}${x.s}</td></tr>`).join("")}</tbody></table>
<p class="small muted">Your own zodiac sign is not included here. Use the <a href="${u("auspicious-days/")}">auspicious days finder</a> to skip days that clash with you.</p></section>
<section class="card" id="solar-term"><h2>Solar term and hexagram of the day</h2>
<p>Current solar term: <b>${refLink(termPath(D.term.current.name), D.term.current.name)}</b>, which began on ${fmtLong(D.term.current.date)} at ${D.term.current.time} (UTC+${D.term.current.timeZone}). Next: <b>${refLink(termPath(D.term.next.name), D.term.next.name)}</b> on ${fmtLong(D.term.next.date)} at ${D.term.next.time}.</p>
<p>Ruling hexagram (Gua Qi method): <a href="${u(hexPath(D.hex.hexagram.number))}">${D.hex.hexagram.symbol} ${D.hex.hexagram.number}. ${D.hex.hexagram.name}</a> – ${esc(L.HEX_GIST[D.hex.hexagram.number])}</p>
<p class="small muted">Lunar dates follow the ${CAL_NAME}.${others.map(([n, o]) => ` In the ${n} calendar this day is lunar ${o.leap ? "leap " : ""}${o.month}/${o.day}.`).join("")}</p></section>
<nav class="pager" aria-label="Previous and next"><span>${inCal(py) ? `<a href="${u(dayPath(py, pm, pd))}">← ${fmtShort(prev)}</a>` : ""}</span><a href="${u(`calendar/${y}/${pad(m)}/`)}">${MONTHS[m - 1]} ${y}</a><span>${inCal(ny) ? `<a href="${u(dayPath(ny, nm, nd))}">${fmtShort(next)} →</a>` : ""}</span></nav>`;
  page({ p: dayPath(y, m, d), title, desc, h1: `Chinese Calendar for ${nice}`, body, map: "calendar-days", noindex: y < IX0 || y > IX1,
    lead: `${wd}, ${nice} is <b>day ${Ln.day} of the ${lunarMonthName(Ln)}</b>, Year of the ${Y.title}.`,
    crumbs: [["calendar/", "Calendar"], [`calendar/${y}/`, `${y}`], [`calendar/${y}/${pad(m)}/`, MONTHS[m - 1]]] });
}

// ---------- Month pages ----------
// Astronomical new and full moons, dated in the calendar's own time zone (UTC+8 for the Chinese calendar).
const MOON_Y = new Map();
const moonPhasesOf = (y) => { if (!MOON_Y.has(y)) MOON_Y.set(y, L.moonYear(y).phases.filter((p) => p.q === 0 || p.q === 2)); return MOON_Y.get(y); };
function moonsInMonth(y, m) {
  const seen = new Set(), out = [];
  for (const p of [...moonPhasesOf(y - 1), ...moonPhasesOf(y), ...moonPhasesOf(y + 1)]) {
    const t = new Date(p.date.getTime() + CAL_TZ * 3600e3).toISOString(), key = p.date.getTime();
    if (+t.slice(0, 4) !== y || +t.slice(5, 7) !== m || seen.has(key)) continue;
    seen.add(key); out.push({ q: p.q, iso: t.slice(0, 10), time: t.slice(11, 16) });
  }
  return out.sort((a, b) => (a.iso + a.time < b.iso + b.time ? -1 : 1));
}
function monthPage(y, m) {
  const cells = L.monthGrid(y, m);
  const infos = []; for (let d = 1; d <= dim(y, m); d++) infos.push(L.dayInfo(L.iso(y, m, d), CAL));
  const yellow = infos.filter((I) => I.spirit.good), fest = infos.filter((I) => I.fest.length);
  const moons = infos.filter((I) => I.lunar.day === 1 || I.lunar.day === 15);
  const terms = L.AL.solarTerms(y, { lang: "en", country: CAL }).filter((t) => Number(t.date.slice(5, 7)) === m);
  const pv = m === 1 ? [y - 1, 12] : [y, m - 1], nx = m === 12 ? [y + 1, 1] : [y, m + 1];
  const mn = MONTHS[m - 1];
  const body = `
<div class="calstatic">
 <div class="cs-row cs-head" aria-hidden="true">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => `<div>${x}</div>`).join("")}</div>
 ${Array.from({ length: cells.length / 7 }, (_, r) => `<div class="cs-row">${cells.slice(r * 7, r * 7 + 7).map((s) => { if (!s) return `<div class="cs-c empty"></div>`; const I = L.dayInfo(s, CAL), f = I.lunar.day === 1;
   const label = `${WEEKDAYS[I.wd]}, ${mn} ${I.d}: lunar ${I.lunar.leap ? "leap " : ""}${I.lunar.month}/${I.lunar.day}${I.spirit.good ? ", Yellow Path day" : ""}${I.fest.length ? `, ${I.fest.join(", ")}` : ""}`;
   return `<a class="cs-c ${I.wd === 0 ? "sun" : ""} ${I.spirit.good ? "hd" : ""}" href="${u(dayPath(y, m, I.d))}" aria-label="${esc(label)}"><b>${I.d}</b><span class="${f ? "first" : I.lunar.day === 15 ? "full" : ""}">${f ? lunarShort(I.lunar) : I.lunar.day}</span>${I.fest.length ? `<i title="${esc(I.fest.join(", "))}">★</i>` : ""}</a>`; }).join("")}</div>`).join("")}
</div>
<p class="small muted">Gold dot: Yellow Path (auspicious) day. ★: festival. Small number: lunar day; on the 1st it shows month/day (“L” = leap month). ${CAL_NAME}.</p>
<div class="two">
 <section class="card"><h2>Auspicious days in ${mn} ${y}</h2><p>${yellow.map((I) => dayLink(y, m, I.d, `${mn.slice(0, 3)} ${I.d}`)).join(", ")}</p>
 <h3>Lunar month starts and 15th days</h3><ul>${moons.map((I) => `<li>${dayLink(y, m, I.d, `${WEEKDAYS[I.wd]}, ${mn} ${I.d}`)}: ${I.lunar.day === 1 ? "1st" : "15th"} day of the ${lunarMonthName(I.lunar)}</li>`).join("")}</ul>
 <h3>New and full moons (UTC+${CAL_TZ})</h3><ul>${moonsInMonth(y, m).map((p) => { const d = +p.iso.slice(8), Ld = L.dayInfo(p.iso, CAL).lunar; return `<li>${p.q === 2 ? "Full moon" : "New moon"}: ${dayLink(y, m, d, `${WEEKDAYS[L.weekday(p.iso)]}, ${mn} ${d}`)} at ${p.time} <span class="muted">(lunar day ${Ld.day})</span></li>`; }).join("")}</ul>
 <p class="small muted">The 1st day of a lunar month is the day of the new moon. The full moon usually falls on the 15th or 16th day, sometimes the 14th or 17th. Times are calculated for UTC+${CAL_TZ}; the <a href="${u("moon-calendar/")}">moon calendar</a> gives them in your own time zone.</p></section>
 <section class="card"><h2>Solar terms and festivals</h2><ul>${terms.map((t) => `<li><b>${t.name}</b>: ${mn} ${Number(t.date.slice(8))} at ${t.time} (UTC+${t.timeZone})</li>`).join("") || "<li>None</li>"}</ul>
 <h3>Festivals</h3><ul>${fest.map((I) => `<li>${dayLink(y, m, I.d, `${mn} ${I.d}`)}: ${esc(I.fest.join(", "))}</li>`).join("") || "<li>No major festivals</li>"}</ul></section>
</div>
<section class="card"><h2>Lucky days by activity in ${mn} ${y}</h2><p>${ldInRange(y, m) ? L.ACTIVITIES.map((a) => `<a href="${u(`lucky-days/${a.slug}/${y}-${pad(m)}/`)}">${a.short}</a>`).join(" · ") : `Use the <a href="${u("auspicious-days/")}">auspicious days finder</a> to pick a day by activity and zodiac sign.`}</p></section>
<nav class="pager" aria-label="Previous and next"><span>${inCal(pv[0]) ? `<a href="${u(`calendar/${pv[0]}/${pad(pv[1])}/`)}">← ${MONTHS[pv[1] - 1]} ${pv[0]}</a>` : ""}</span><a href="${u(`calendar/${y}/`)}">${y} calendar</a><span>${inCal(nx[0]) ? `<a href="${u(`calendar/${nx[0]}/${pad(nx[1])}/`)}">${MONTHS[nx[1] - 1]} ${nx[0]} →</a>` : ""}</span></nav>`;
  page({ p: `calendar/${y}/${pad(m)}/`, title: `Chinese Calendar ${mn} ${y}: Lunar Dates & Lucky Days`, h1: `Chinese Calendar: ${mn} ${y}`,
    desc: `Chinese lunar calendar for ${mn} ${y}: auspicious Yellow Path days, new and full moons, solar terms, festivals and lucky days by activity. Tap a day for details.`,
    lead: `${mn} ${y} runs from lunar ${lunarShort(infos[0].lunar)} to lunar ${lunarShort(infos.at(-1).lunar)} (month/day).`,
    body, crumbs: [["calendar/", "Calendar"], [`calendar/${y}/`, `${y}`]] });
}

// ---------- Year pages ----------
const lunarFestivalsOf = (ly, c = CAL) => Object.entries(L.FESTIVALS.lunar).map(([k]) => { const name = L.lunarFestivalName(k, c); const [d, m] = k.split("/").map(Number); try { return { name, lunar: `${m}/${d}`, href: festHubByKey(k), date: L.AL.toSolar({ year: ly, month: m, day: d, leap: false }, { country: c }).date }; } catch { return null; } }).filter(Boolean);
function yearPage(y) {
  const F = yearInfo(y), ny = newYear(y), leap = L.leapMonthOf(y, CAL), terms = L.AL.solarTerms(y, { lang: "en", country: CAL });
  const fests = lunarFestivalsOf(y);
  const body = `
<div class="facts"><div><span>Lunar year</span><b>${F.label}</b></div><div><span>Zodiac</span><b>${animalLink(F.bi)}</b></div><div><span>Element</span><b>${F.polarity} ${F.element}</b></div><div><span>Chinese New Year</span><b>${isoLink(ny, fmtShort(ny))}</b></div><div><span>Leap month</span><b>${leap ? `${ordinal(leap)} month` : "None"}</b></div></div>
<h2>${y} calendar by month</h2>
<div class="mgrid">${MONTHS.map((n, i) => `<a href="${u(`calendar/${y}/${pad(i + 1)}/`)}">${n} ${y}</a>`).join("")}</div>
<div class="two">
<section class="card"><h2>Festivals of the lunar year ${y}</h2><table class="tbl"><thead><tr><th>Festival</th><th>Lunar</th><th>Date</th></tr></thead><tbody>${fests.map((h) => `<tr><td>${refLink(h.href, esc(h.name))}</td><td>${h.lunar}</td><td>${isoLink(h.date, fmtShort(h.date))}</td></tr>`).join("")}</tbody></table>
<p class="small muted">Dates of the ${F.label} lunar year; the last festivals fall early in the next Gregorian year.</p></section>
<section class="card"><h2>The 24 solar terms in ${y}</h2><table class="tbl"><thead><tr><th>Solar term</th><th>Date and time (UTC+${CAL_TZ})</th></tr></thead><tbody>${terms.map((t) => `<tr><td>${t.name}</td><td>${isoLink(t.date, fmtShort(t.date))}, ${t.time}</td></tr>`).join("")}</tbody></table></section>
</div>
<p>People born from ${fmtLong(ny)} until the next Chinese New Year belong to the ${F.label} year, the Year of the ${F.title}. ${zyLink(y, `Read about the ${y} Chinese zodiac`)}${y >= NY0 && y <= NY1 ? ` · ${nyLink(y, `Chinese New Year ${y}`)}` : ""}.</p>
<nav class="pager" aria-label="Previous and next"><span>${inCal(y - 1) ? `<a href="${u(`calendar/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u("calendar/")}">All years</a><span>${inCal(y + 1) ? `<a href="${u(`calendar/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>`;
  page({ p: `calendar/${y}/`, title: `${y} Chinese Calendar: New Year, Festivals & Solar Terms`, h1: `${y} Chinese Calendar (${F.label})`,
    desc: `Chinese calendar ${y}, Year of the ${F.title}: Chinese New Year on ${fmtLong(ny)}, ${leap ? `a leap ${ordinal(leap)} month` : "no leap month"}, lunar festivals and all 24 solar terms.`,
    lead: `${y} is the <b>${F.label}</b> year, the Year of the ${F.title}. Chinese New Year falls on ${fmtLong(ny)}.`,
    body, crumbs: [["calendar/", "Calendar"]] });
}

// ---------- Lucky days by activity ----------
// "Add to calendar": a Google Calendar link and a one-day .ics (data: link) per day, plus one .ics file per month.
// The .ics files live in calendar-files/ so _headers can serve them as text/calendar (Apple Calendar opens them).
const ICS_STAMP = new Date(Date.UTC(NOW_Y, new Date().getMonth(), new Date().getDate()));
const luckyEvent = (A, I, hrs) => ({ date: I.date, uid: `${I.date}-${A.id}-${CAL}@${HOST}`, url: inCal(I.y) ? abs(dayPath(I.y, I.m, I.d)) : abs(`lucky-days/${A.slug}/`),
  title: `Auspicious day: ${A.short} (Chinese almanac)`,
  details: `A good day for ${A.name.toLowerCase()} by the Chinese almanac (${I.spirit.good ? "Yellow Path" : "Black Path"} day, lunar ${lunarShort(I.lunar)} in the ${CAL_NAME}, ${I.dp.label} day, clashes with ${I.clash.name}).${hrs ? ` Lucky hours: ${hrs}.` : ""}` });
const addCal = (ev, A) => { const what = `${WEEKDAYS[L.weekday(ev.date)]}, ${fmtLong(ev.date)} (${A.short.toLowerCase()})`;
  return `<span class="addcal"><a href="${esc(L.googleCalendarUrl(ev))}" target="_blank" rel="noopener nofollow" aria-label="Add ${esc(what)} to Google Calendar">Add to Google Calendar</a> · <a href="${esc(L.icsDataUrl(ev, { stamp: ICS_STAMP }))}" download="lucky-day-${ev.date}.ics" rel="nofollow" aria-label="Download ${esc(what)} as an .ics file for Apple Calendar or Outlook">Download .ics</a></span>`; };
const ICS_LOG = []; // checked after the build: each file must hold exactly the days listed on its page
function icsMonthFile(A, y, m, events) {
  const f = `calendar-files/lucky-days-${A.slug}-${y}-${pad(m)}.ics`;
  ICS_LOG.push({ f, dates: events.map((e) => e.date) });
  fs.mkdirSync(path.join(OUT, "calendar-files"), { recursive: true });
  fs.writeFileSync(path.join(OUT, f), L.icsCalendar(events, { name: `${NAME}: ${A.short} days, ${MONTHS[m - 1]} ${y}`, stamp: ICS_STAMP }));
  return f;
}
// The summary names the top score and every day that reaches it, so it never ranks tied days above each other.
function topLine(good, mn) {
  if (!good.length) return "";
  const top = Math.max(...good.map((x) => x.s)), best = good.filter((x) => x.s === top), pts = `${top > 0 ? "+" : ""}${top}`;
  const list = best.map((x) => `${mn} ${x.info.d}`), and = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0];
  if (good.length === 1) return ` It scores ${pts}.`;
  if (best.length === good.length) return ` All ${good.length} recommended dates scored ${pts}.`;
  return best.length === 1 ? ` Highest-scoring day: ${and} (${pts}).` : ` Highest-scoring days: ${and} (${pts} each).`;
}
function luckyPage(act, y, m) {
  const A = ACT[act], days = L.findDays(L.iso(y, m, 1), dim(y, m), act, null, CAL);
  const good = days.filter((x) => x.s >= 2), bad = days.filter((x) => x.s <= -3), mn = MONTHS[m - 1], low = A.short.toLowerCase();
  const pm = m === 1 ? [y - 1, 12] : [y, m - 1], nm = m === 12 ? [y + 1, 1] : [y, m + 1];
  const body = `
<p>${mn} ${y} has <b>${good.length} good day${good.length === 1 ? "" : "s"}</b> for ${low} by the common almanac rules.${topLine(good, mn)}</p>
${good.length ? `<div class="daylist">${good.map((x) => { const I = x.info, v = L.verdict(x.s), hrs = L.AL.auspiciousHours(I.date, { lang: "en" }).hours.filter((h) => h.auspicious).map(range).join(", "); return `<div class="dayrow ${v.c}"><div class="dr-date"><b>${dayLink(y, m, I.d, `${WEEKDAYS[I.wd]}, ${mn} ${I.d}, ${y}`)}</b><span>Lunar ${lunarShort(I.lunar)} · ${I.dp.label} · clashes with ${I.clash.name}</span><span class="small">Lucky hours: ${hrs}</span>${addCal(luckyEvent(A, I, hrs), A)}</div><div class="dr-score">${pill(v)}<small>${x.s > 0 ? "+" : ""}${x.s} pts</small></div>${why(x)}</div>`; }).join("")}</div>
<p class="addall"><a class="btn ghost" href="${u(icsMonthFile(A, y, m, good.map((x) => luckyEvent(A, x.info, L.AL.auspiciousHours(x.info.date, { lang: "en" }).hours.filter((h) => h.auspicious).map(range).join(", ")))))}" rel="nofollow">Download all ${good.length} days (.ics)</a> <span class="small muted">One file for Apple Calendar or Outlook; Google Calendar can import it under Settings → Import. Dates follow the ${CAL_NAME}.</span></p>` : `<p class="card">No day reaches “Good” this month. Try the month before or after.</p>`}
<section class="card"><h2>Days to avoid</h2><p>${bad.length ? bad.map((x) => dayLink(y, m, x.info.d, `${mn} ${x.info.d}`)).join(", ") : "No strongly unfavorable days."}</p></section>
<section class="card"><h2>How these days were chosen</h2><p>Points are added for Yellow Path days, day officers that favor ${low} and lucky lunar mansions, and taken away for Black Path days, unfavorable officers, unlucky mansions, San Niang Sha and moon taboo days. The list <b>does not include your zodiac sign</b>: use the <a href="${u("auspicious-days/")}">auspicious days finder</a> to skip days that clash with the person the event is for.</p></section>
<nav class="pager" aria-label="Previous and next"><span>${ldInRange(...pm) ? `<a href="${u(`lucky-days/${A.slug}/${pm[0]}-${pad(pm[1])}/`)}">← ${MONTHS[pm[1] - 1]} ${pm[0]}</a>` : ""}</span><a href="${u(`lucky-days/${A.slug}/${ldYears().includes(y) ? `${y}/` : ""}`)}">${ldYears().includes(y) ? `All of ${y}` : "Other months"}</a><span>${ldInRange(...nm) ? `<a href="${u(`lucky-days/${A.slug}/${nm[0]}-${pad(nm[1])}/`)}">${MONTHS[nm[1] - 1]} ${nm[0]} →</a>` : ""}</span></nav>`;
  page({ p: `lucky-days/${A.slug}/${y}-${pad(m)}/`, title: `Lucky Days for ${tcase(A.short)}: ${mn} ${y} (${good.length} Days)`, h1: `Auspicious Days for ${A.name} in ${mn} ${y}`,
    desc: `The ${good.length} auspicious days for ${low} in ${mn} ${y} by the Chinese almanac, with lunar dates, lucky hours, the reasons for each day and days to avoid.`,
    body, crumbs: [["lucky-days/", "Lucky days"], [`lucky-days/${A.slug}/`, A.short]] });
}
// ---------- Lucky days by activity: one page per year ----------
const YEAR_TITLES = {
  wedding: (y) => [`Best Wedding Dates in ${y}`, "wedding dates", "a wedding"],
  opening: (y) => [`Best Days to Open a Business in ${y}`, "days to open a business", "a business opening"],
  moving: (y) => [`Lucky Days to Move House in ${y}`, "days to move house", "a move"],
  groundbreaking: (y) => [`Auspicious Days for Groundbreaking in ${y}`, "days for groundbreaking", "groundbreaking"],
  travel: (y) => [`Lucky Days to Travel in ${y}`, "days to set out on a trip", "a trip"],
  contract: (y) => [`Best Days to Sign a Contract in ${y}`, "days to sign a contract", "a signing"],
  funeral: (y) => [`Auspicious Days for Funerals and Burials in ${y}`, "days for a funeral or burial", "a funeral"],
};
const ldYears = () => [...new Set(monthsLD().map(([y]) => y))].filter((y) => ldInRange(y, 1) && ldInRange(y, 12));
const andList = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` : a[0] || "");
const hrsOf = (I) => L.AL.auspiciousHours(I.date, { lang: "en" }).hours.filter((h) => h.auspicious).map(range).join(", ");
function luckyYearPage(act, y) {
  const A = ACT[act], [h1, what, one] = YEAR_TITLES[act](y), low = A.short.toLowerCase();
  const months = Array.from({ length: 12 }, (_, i) => { const days = L.findDays(L.iso(y, i + 1, 1), dim(y, i + 1), act, null, CAL); return { m: i + 1, good: days.filter((x) => x.s >= 2) }; });
  const good = months.flatMap((x) => x.good), n = good.length;
  const top = Math.max(...good.map((x) => x.s)), best = good.filter((x) => x.s === top);
  const ranked = [...good].sort((a, b) => b.s - a.s || (a.info.date < b.info.date ? -1 : 1)).slice(0, Math.max(12, Math.min(best.length, 30))).sort((a, b) => (a.info.date < b.info.date ? -1 : 1));
  const weekend = good.filter((x) => x.info.wd === 0 || x.info.wd === 6);
  const busiest = Math.max(...months.map((x) => x.good.length)), busy = months.filter((x) => x.good.length === busiest).map((x) => MONTHS[x.m - 1]);
  const F = yearInfo(y), ny = newYear(y), clashAnimal = L.ANIMALS[(F.bi + 6) % 12];
  // Ghost Month: the seventh lunar month, which many families avoid for celebrations and big starts.
  const g0 = L.AL.toSolar({ year: y, month: 7, day: 1 }, { country: CAL }).date, g1 = L.addDays(L.AL.toSolar({ year: y, month: 8, day: 1 }, { country: CAL }).date, -1);
  const inGhost = good.filter((x) => x.info.date >= g0 && x.info.date <= g1).length;
  const clashCount = L.ANIMALS.map((a) => good.filter((x) => x.info.clash.name === a.name).length);
  const fmtD = (I) => `${WEEKDAYS[I.wd].slice(0, 3)}, ${MONTHS[I.m - 1].slice(0, 3)} ${I.d}`;
  const lnk = (I, t) => dayLink(I.y, I.m, I.d, t);
  const bestTxt = andList(best.slice(0, 6).map((x) => `${MONTHS[x.info.m - 1]} ${x.info.d}`)) + (best.length > 6 ? ` and ${best.length - 6} more` : "");
  const faq = [
    [`What are the best ${what} in ${y}?`, `By the common Chinese almanac rules the highest-scoring ${best.length === 1 ? "day is" : "days are"} ${bestTxt} (${top > 0 ? "+" : ""}${top} points). ${n} days in ${y} rate Good or better for ${one}.`],
    [`Which month of ${y} has the most good days for ${one}?`, `${andList(busy)}, with ${busiest} good day${busiest === 1 ? "" : "s"}${busy.length > 1 ? " each" : ""}.`],
    ...(weekend.length ? [[`Are there lucky weekend dates in ${y}?`, `Yes: ${weekend.length} of the ${n} good days fall on a Saturday or Sunday. They are marked in the month table on this page.`]] : []),
    [`Does this list take my zodiac sign into account?`, `No. Each day clashes with one zodiac animal, shown next to the date. If the day clashes with the sign of the person ${one} is for, the almanac says to pick another day. The auspicious days finder can do this for you.`],
  ];
  const body = `
<div class="facts"><div><span>Good days in ${y}</span><b>${n}</b></div><div><span>Top score</span><b>${top > 0 ? "+" : ""}${top} (${best.length} day${best.length === 1 ? "" : "s"})</b></div><div><span>On weekends</span><b>${weekend.length}</b></div><div><span>Busiest month</span><b>${busy.slice(0, 2).join(", ")}</b></div><div><span>Lunar year</span><b>${F.label} (${F.title})</b></div></div>
<section class="card"><h2>The highest-scoring ${what} in ${y}</h2><p class="small">${best.length === 1 ? "One day reaches" : `${best.length} days share`} the top score of ${top > 0 ? "+" : ""}${top}${ranked.length > best.length ? `; the next best days follow` : ""}. Open a date for its lucky hours and full almanac reading.</p>
<div class="tscroll"><table class="tbl"><thead><tr><th>Date</th><th>Score</th><th>Lunar date</th><th>Day</th><th>Clashes with</th></tr></thead><tbody>${ranked.map((x) => { const I = x.info, we = I.wd === 0 || I.wd === 6; return `<tr${x.s === top ? ' class="hl"' : ""}><td>${lnk(I, `${WEEKDAYS[I.wd]}, ${MONTHS[I.m - 1]} ${I.d}`)}${we ? ' <span class="pill">weekend</span>' : ""}</td><td>${x.s > 0 ? "+" : ""}${x.s}</td><td>${lunarShort(I.lunar)}</td><td>${I.dp.label}</td><td>${I.clash.name}</td></tr>`; }).join("")}</tbody></table></div></section>
<section class="card"><h2>Month by month</h2><div class="tscroll"><table class="tbl"><thead><tr><th>Month</th><th>Good days</th><th>Best dates</th><th>Weekends</th></tr></thead><tbody>${months.map(({ m, good: g }) => { const t = g.length ? Math.max(...g.map((x) => x.s)) : 0, b = g.filter((x) => x.s === t).slice(0, 4), we = g.filter((x) => x.info.wd === 0 || x.info.wd === 6);
    return `<tr><td><a href="${u(`lucky-days/${A.slug}/${y}-${pad(m)}/`)}">${MONTHS[m - 1]}</a></td><td>${g.length}</td><td>${b.length ? b.map((x) => lnk(x.info, fmtD(x.info))).join(", ") + (g.filter((x) => x.s === t).length > 4 ? " …" : "") : "—"}</td><td>${we.length ? we.map((x) => lnk(x.info, fmtD(x.info))).join(", ") : "—"}</td></tr>`; }).join("")}</tbody></table></div>
<p class="addall"><a class="btn ghost" href="${u(icsYearFile(A, y, good.map((x) => luckyEvent(A, x.info, hrsOf(x.info)))))}" rel="nofollow">Download all ${n} days of ${y} (.ics)</a> <span class="small muted">One file for Apple Calendar, Outlook or Google Calendar (Settings → Import).</span></p></section>
<div class="two">
<section class="card"><h2>If the day clashes with your sign</h2><p class="small">Every day clashes with one zodiac animal. Leave out the days that clash with the sign of the person ${one} is for:</p><div class="tscroll"><table class="tbl"><thead><tr><th>Born in the Year of the</th><th>Good days left</th></tr></thead><tbody>${L.ANIMALS.map((a, i) => `<tr><td><a href="${u(`chinese-zodiac/${a.slug}/`)}">${a.name}</a></td><td>${n - clashCount[i]} of ${n}</td></tr>`).join("")}</tbody></table></div>
<p class="small">The <a href="${u(`auspicious-days/?activity=${act}`)}">auspicious days finder</a> skips them for you when you add a birth date.</p></section>
<section class="card"><h2>Customs to keep in mind in ${y}</h2><ul>
<li>The lunar year ${F.label}, the <a href="${u(`chinese-zodiac/${F.animal.slug}/`)}">Year of the ${F.title}</a>, begins on ${fmtLong(ny)}. People born in ${clashAnimal.name} years “clash with Tai Sui” this year; some families choose an especially strong day for them.</li>
${act !== "funeral" ? `<li>Many families avoid the seventh lunar month, the <a href="${u("festivals/ghost-festival/")}">Ghost Month</a>, for ${act === "travel" ? "long trips" : "celebrations and big starts"}: ${fmtLong(g0)} to ${fmtLong(g1)}. ${inGhost ? `${inGhost} of the good days above fall in it.` : "None of the good days above fall in it."}</li>` : `<li>Customs differ by family and region; many also consult the deceased's birth sign and the burial direction.</li>`}
<li>Dates follow the ${CAL_NAME}. Days begin at midnight local time.</li></ul></section>
</div>
<section class="card"><h2>Questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</section>
<section class="card"><h2>How these days were chosen</h2><p>Points are added for Yellow Path days, day officers that favor ${low} and lucky lunar mansions, and taken away for Black Path days, unfavorable officers, unlucky mansions, San Niang Sha and moon taboo days. A day needs +2 or more to be listed. The rules are those of the traditional Tong Shu almanac; they are a cultural guide, not a guarantee.</p></section>
<nav class="pager" aria-label="Previous and next"><span>${ldYears().includes(y - 1) ? `<a href="${u(`lucky-days/${A.slug}/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u(`lucky-days/${A.slug}/`)}">All months</a><span>${ldYears().includes(y + 1) ? `<a href="${u(`lucky-days/${A.slug}/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>`;
  const desc = `${n} ${what} in ${y} by the Chinese almanac: the top-scoring dates, every month at a glance, weekend picks, zodiac clashes and customs to keep in mind.`;
  const P = `lucky-days/${A.slug}/${y}/`;
  page({ p: P, title: `${h1}: ${n} Days, Month by Month`.length <= 56 ? `${h1}: ${n} Days, Month by Month` : `${h1} (${n} Days)`, h1, desc,
    lead: `By the traditional Chinese almanac, <b>${n} days in ${y}</b> are good for ${one}. The strongest ${best.length === 1 ? "is" : "are"} ${bestTxt}.`,
    body, crumbs: [["lucky-days/", "Lucky days"], [`lucky-days/${A.slug}/`, A.short]], crumbName: `${y}`,
    article: true, schema: [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] });
}
function icsYearFile(A, y, events) {
  const f = `calendar-files/lucky-days-${A.slug}-${y}.ics`;
  ICS_LOG.push({ f, dates: events.map((e) => e.date) });
  fs.mkdirSync(path.join(OUT, "calendar-files"), { recursive: true });
  fs.writeFileSync(path.join(OUT, f), L.icsCalendar(events, { name: `${NAME}: ${A.short} days, ${y}`, stamp: ICS_STAMP }));
  return f;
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
<section class="card"><h2>Compatibility</h2><ul><li><b>Best matches (trine):</b> ${tr.map(animalLink).join(", ")}</li><li><b>Secret friend (six harmony):</b> ${animalLink(L.SIX_HARMONY[F.bi])}</li><li><b>Clash:</b> ${animalLink(cl)}</li><li><b>Harm:</b> ${animalLink(L.SIX_HARM[F.bi])}</li></ul><p class="small">Read the ${F.animal.name}'s match with ${[...tr, L.SIX_HARMONY[F.bi], cl].map((b) => pairLink(F.bi, b, L.ANIMALS[b].name)).join(", ")} or compare two birth years with the <a href="${u("chinese-zodiac-compatibility/")}">compatibility calculator</a>.</p></section>
</div>
<section class="card"><h2>Lucky colors for the ${F.element} ${F.animal.name}</h2><ul><li><b>Your element's colors:</b> ${E.colors}</li><li><b>Supporting colors (${gen} feeds ${F.element}):</b> ${L.ELEMENTS[gen].colors}</li><li><b>Colors to use sparingly (${ctl} controls ${F.element}):</b> ${L.ELEMENTS[ctl].colors}</li></ul>
<p class="small muted">Based on the five elements cycle. The Na Yin element of the year (${F.naYinElement}) is used in some traditions instead.</p></section>
<section class="card"><h2>How old is someone born in ${y}?</h2><p>In ${NOW_Y}, a person born in ${y} turns ${NOW_Y - y} (Western age) and is ${NOW_Y - y + 1} by the traditional Chinese count, which starts at one at birth. Want more detail? Try a <a href="${u("zi-wei-dou-shu/")}">Zi Wei Dou Shu chart</a> or a <a href="${u("bazi/")}">BaZi chart</a> from your exact birth time.</p></section>
<nav class="pager" aria-label="Previous and next"><span>${y > AGE0 ? `<a href="${u(`chinese-zodiac/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u("chinese-zodiac/")}">All years</a><span>${y < AGE1 ? `<a href="${u(`chinese-zodiac/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>`;
  page({ p: `chinese-zodiac/${y}/`, title: `${y} Chinese Zodiac: Year of the ${F.title} (${F.label})`, h1: `${y} Chinese Zodiac: Year of the ${F.title}`,
    desc: `People born in ${y} (from ${fmtShort(ny)}) are ${F.polarity} ${F.element} ${plural(F.animal.name)}, ${F.label}. Personality, compatibility, lucky colors and the exact New Year date.`,
    lead: `If you were born between ${fmtLong(ny)} and ${fmtLong(end)}, your Chinese zodiac sign is the <b>${F.title}</b>.`,
    body, crumbs: [["chinese-zodiac/", "Chinese zodiac"]] });
}
function animalPage(bi) {
  const A = L.ANIMALS[bi], tr = L.TRINES.find((g) => g.includes(bi)).filter((i) => i !== bi), cl = (bi + 6) % 12;
  const years = []; for (let y = AGE0; y <= AGE1; y++) if (((y - 4) % 12 + 12) % 12 === bi) years.push(yearInfo(y));
  const nextY = years.find((F) => F.y > NOW_Y)?.y;
  // The Chinese 羊 (yáng) means goat, sheep and ram alike, and many people search for "Sheep".
  const aka = A.slug === "goat" ? " (Sheep)" : "";
  const akaNote = aka ? `<p>The Goat is also called the <b>Sheep</b> or <b>Ram</b>. The Chinese character 羊 (yáng) covers all three animals, so Goat and Sheep compatibility, years and traits are the same thing.</p>` : "";
  const body = `<section class="card"><p>${esc(A.trait)}</p>${akaNote}<ul><li><b>Strengths:</b> ${A.strengths}</li><li><b>Watch out for:</b> ${A.watch}</li><li><b>Fixed element:</b> ${A.element} · ${A.yang ? "Yang" : "Yin"} · earthly branch ${L.BRANCHES[bi]} (${L.BRANCHES_HAN[bi]})</li><li><b>Hour of the ${A.name}:</b> <a href="${u(hourPathByAnimal(A.name))}">${A.hours}</a></li></ul><p>The year ahead: <a href="${u(horoPath(bi))}">${A.name} horoscope ${HORO_Y}</a>, month by month.</p></section>
<section class="card"><h2>${A.name} compatibility</h2><ul><li><b>Best matches (trine):</b> ${tr.map(animalLink).join(", ")}</li><li><b>Secret friend (six harmony):</b> ${animalLink(L.SIX_HARMONY[bi])}</li><li><b>Clash:</b> ${animalLink(cl)}</li><li><b>Harm:</b> ${animalLink(L.SIX_HARM[bi])}</li></ul></section>
<section class="card"><h2>The ${A.name} with every sign</h2><p class="small muted">Tap a pair for love, marriage, friendship and work. Scores summarize the traditional relations.</p><ul class="pairlist">${matchList(bi)}</ul></section>
<section class="card"><h2>Years of the ${A.name}</h2><table class="tbl"><thead><tr><th>Birth year</th><th>Year</th><th>Lunar year begins</th></tr></thead><tbody>${years.map((F) => `<tr><td><a href="${u(`chinese-zodiac/${F.y}/`)}">${F.y}</a></td><td>${F.title} (${F.label})</td><td>${fmtShort(newYear(F.y))}</td></tr>`).join("")}</tbody></table>
<p class="small muted">The zodiac year starts on Chinese New Year: people born before that date belong to the previous sign.${nextY ? ` The next Year of the ${A.name} begins in ${nextY}.` : ""}</p></section>`;
  page({ p: `chinese-zodiac/${A.slug}/`, title: `Year of the ${A.name}${aka}: Personality, Compatibility & Years`, h1: `Year of the ${A.name}${aka}`,
    desc: `Chinese zodiac ${A.name}${aka}: personality, strengths and weaknesses, best and worst matches, and every Year of the ${A.name} from ${years[0].y} to ${years.at(-1).y}.`, body, crumbs: [["chinese-zodiac/", "Chinese zodiac"]] });
}

// ---------- Zodiac compatibility: one page per pair of signs (78 pages) ----------
const pairLink = (a, b, text) => `<a href="${u(pairPath(a, b))}">${text ?? `${L.ANIMALS[Math.min(a, b)].name} and ${L.ANIMALS[Math.max(a, b)].name}`}</a>`;
// Every sign's matches, best first: used on the animal pages and the pair pages.
function matchList(a) {
  return L.ANIMALS.map((_, b) => ({ b, r: relations(a, b) })).sort((x, y) => y.r.score - x.r.score || x.b - y.b)
    .map(({ b, r }) => `<li>${pairLink(a, b, `${L.ANIMALS[a].name} and ${L.ANIMALS[b].name}`)} <span class="pill ${r.cls}">${r.score}</span> <span class="small muted">${r.label}</span></li>`).join("");
}
// Server-rendered so the "See all 12 animals" link in the lead works without JavaScript.
function animalsCard() {
  return `<section class="card" id="animals"><h2>The 12 animals</h2><div class="zgrid zgrid-compact">${L.ANIMALS.map((a, i) => `<a class="zc" href="${u(`chinese-zodiac/${a.slug}/`)}"><b>${a.name}</b><span>${L.BRANCHES[i]} · ${a.element}</span><small>${esc(a.trait)}</small></a>`).join("")}</div></section>`;
}
function pairsIndex() {
  return `<section class="card" id="pairs"><h2>Compatibility of every pair of signs</h2><p>Pick a sign to read its match with each of the 12 animals: love and marriage, friendship, work and the ${TARGET_Y} outlook.</p>
<div class="pairs">${L.ANIMALS.map((A, a) => `<details${a === 0 ? " open" : ""}><summary>${A.name}</summary><ul class="pairlist">${matchList(a)}</ul></details>`).join("")}</div></section>`;
}
const TS_TEXT = [[/^Ben Ming/, "its own zodiac year (Ben Ming Nian)", "tradition advises steady steps and no big gambles"], [/^Clash/, "a clash with Tai Sui", "expect change and movement, so plan carefully"],
  [/^Punishment/, "a punishment", "take care with legal matters and with words"], [/^Harm/, "a harm", "choose partners with care"], [/^Destruction/, "a destruction", "keep a backup plan and check details twice"]];
function yearOutlook(bi, T) {
  const yb = yearInfo(T).bi, ts = L.taiSui(yb).find((t) => t.bi === bi), A = L.ANIMALS[bi];
  if (ts) { const k = ts.kinds.map((x) => TS_TEXT.find(([re]) => re.test(x))).filter(Boolean); return `the ${A.name} faces ${k.map((x) => x[1]).join(" and ")}: ${k.slice(0, 2).map((x) => x[2]).join("; ")}`; }
  const r = relations(bi, yb);
  if (r.trine >= 0 || r.harmony) return `the ${A.name} is in harmony with the year's sign (${r.trine >= 0 ? "same trine" : "six harmony"}), traditionally a supportive year`;
  return `the ${A.name} has no special conflict with the year`;
}
function pairPage(a, b) {
  const X = L.ANIMALS[a], Y = L.ANIMALS[b], t = pairText(a, b), r = t.r, T = TARGET_Y, F = yearInfo(T);
  // Hand-written text for this pair (scripts/compat-notes/). Every pair must have one: the build stops otherwise.
  const N = PAIR_NOTES[pairSlug(a, b)];
  if (!N) { console.error(`Missing hand-written notes for ${pairSlug(a, b)} in scripts/compat-notes/.`); process.exit(1); }
  // The element sentence is added only when the hand-written love text does not already discuss the elements.
  const elLine = /\b(feeds|controls|element)\b/i.test(N.love) ? "" : `<p>${t.el}</p>`;
  const pair = a === b ? `${X.name} and ${X.name}` : `${X.name} and ${Y.name}`;
  const years = (bi) => { const ys = []; for (let y = AGE0; y <= AGE1; y++) if (yearInfo(y).bi === bi) ys.push(y); return ys.filter((y) => y <= NOW_Y + 1).slice(-6).map((y) => zyLink(y, String(y))).join(", "); };
  const best = (i) => [...L.TRINES.find((g) => g.includes(i)).filter((j) => j !== i), L.SIX_HARMONY[i]].map((j) => L.ANIMALS[j].name), avoid = (i) => [(i + 6) % 12, L.SIX_HARM[i]].map((j) => L.ANIMALS[j].name);
  const orList = (xs) => xs.length > 1 ? xs.slice(0, -1).join(", ") + " or " + xs.at(-1) : xs[0];
  const body = `
<div class="compat-head card"><div class="ch-score ${r.cls}"><b>${r.score}</b><span>/ 100</span></div><div><p class="big">${r.label}</p><div class="dc-tags">${r.tags.map(([c, x]) => `<span class="tag ${c}">${esc(x)}</span>`).join("")}</div></div></div>
<p>${factLine(a, b)}</p>
<details class="card score-why"><summary>How the score is worked out</summary><ul class="dr-why"><li>Starting point: 60</li>${r.points.map(([x, n]) => `<li class="${n > 0 ? "p" : "n"}">${n > 0 ? "+" : "−"}${Math.abs(n)} ${esc(x)}</li>`).join("")}</ul>
<p class="small">Total: <b>${r.raw}</b>${r.raw !== r.score ? `, shown as <b>${r.score}</b>: scores are kept between 12 and 96, because the year sign alone never makes a match certain either way` : ""}.</p>
<p class="small muted">This page compares the two zodiac signs only. The <a href="${u("chinese-zodiac-compatibility/")}">compatibility calculator</a> also compares the Na Yin elements of two exact birth years, so its result for two people can add more detail.</p></details>
<table class="tbl"><thead><tr><th><span class="sr-only">Aspect</span></th><th>${X.name}</th>${a === b ? "" : `<th>${Y.name}</th>`}</tr></thead><tbody>
<tr><td>Earthly branch</td><td>${L.BRANCHES[a]} (${L.BRANCHES_HAN[a]})</td>${a === b ? "" : `<td>${L.BRANCHES[b]} (${L.BRANCHES_HAN[b]})</td>`}</tr>
<tr><td>Fixed element</td><td>${X.element} · ${X.yang ? "Yang" : "Yin"}</td>${a === b ? "" : `<td>${Y.element} · ${Y.yang ? "Yang" : "Yin"}</td>`}</tr>
<tr><td>Recent years</td><td>${years(a)}</td>${a === b ? "" : `<td>${years(b)}</td>`}</tr></tbody></table>
<p class="small muted">The zodiac year starts on Chinese New Year, so people born in January or early February may belong to the previous sign. Check yours with the <a href="${u("lunar-date-converter/")}">lunar date converter</a>.</p>
<div class="two">
<section class="card"><h2>Love and marriage</h2><p>${esc(N.love)}</p>${elLine}</section>
<section class="card"><h2>Friendship and work</h2><p>${esc(N.work)}</p><h3>What to watch out for</h3><p>${t.watch}</p></section>
</div>
<section class="card"><h2>How it often plays out</h2><p>${esc(N.scene)}</p></section>
<section class="card"><h2>Tips for ${a === b ? `two ${plural(X.name)}` : `the ${X.name} and the ${Y.name}`}</h2><ul>${N.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
<section class="card"><h2>${pair} in ${T}, the Year of the ${F.title}</h2><p>In ${T} (from ${fmtLong(newYear(T))}), ${yearOutlook(a, T)}.${a === b ? "" : ` Meanwhile, ${yearOutlook(b, T)}.`} ${nyLink(T, `More about Chinese New Year ${T}`)}.</p></section>
<section class="card"><h2>Questions and answers</h2>
<h3>${esc(N.faq.q)}</h3><p>${esc(N.faq.a)}</p>
<h3>Who is the best match for the ${X.name}?</h3><p>The ${X.name}'s traditional best matches are the ${orList(best(a))}. Signs to approach with care: the ${orList(avoid(a))}.</p>
${a === b ? "" : `<h3>Who is the best match for the ${Y.name}?</h3><p>The ${Y.name}'s traditional best matches are the ${orList(best(b))}. Signs to approach with care: the ${orList(avoid(b))}.</p>`}
<p class="small muted">The score is ${esc(NAME)}'s summary of the traditional branch relations (trine, six harmony, clash, harm, punishment, destruction) and the fixed elements. It describes how tradition reads the pairing, not a probability or a prediction.</p></section>
<div class="two">
<section class="card"><h2>${X.name} with every sign</h2><ul class="pairlist">${matchList(a)}</ul></section>
${a === b ? `<section class="card"><h2>More about the ${X.name}</h2><p>${esc(X.trait)}</p><p>${animalLink(a)} · <a href="${u("chinese-zodiac/")}">All 12 signs</a></p></section>` : `<section class="card"><h2>${Y.name} with every sign</h2><ul class="pairlist">${matchList(b)}</ul></section>`}
</div>`;
  page({ p: pairPath(a, b), title: `${pair} Compatibility: Love, Marriage & Friendship`, h1: `${pair} Compatibility`,
    desc: N.gist,
    lead: esc(N.gist),
    body, crumbs: [["chinese-zodiac-compatibility/", "Zodiac compatibility"]] });
}

// ---------- Moon calendar (full moons, phases, eclipses) ----------
const MOON_ZONES = [["America/New_York", "New York / Toronto"], ["America/Los_Angeles", "Los Angeles"], ["Europe/London", "London"], ["Australia/Sydney", "Sydney"]];
// "Fri, Jan 22, 7:17 AM"; the year is added when the local date falls in another year than the page (e.g. Sydney on Jan 1).
const fmtZ = (date, zone, { day = true, year = null } = {}) => {
  const y = +new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric" }).format(date);
  return new Intl.DateTimeFormat("en-US", { timeZone: zone, ...(day ? { weekday: "short", month: "short", day: "numeric", ...(year != null && y !== year ? { year: "numeric" } : {}) } : {}), hour: "numeric", minute: "2-digit" }).format(date);
};
// Zone abbreviations as people there write them: BST/GMT in the UK, AEDT/AEST in Australia.
const fmtZoneName = (date, zone) => new Intl.DateTimeFormat({ "Europe/London": "en-GB", "Australia/Sydney": "en-AU" }[zone] || "en-US", { timeZone: zone, timeZoneName: "short" }).formatToParts(date).find((x) => x.type === "timeZoneName").value;
const nyDay = (date) => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric" }).format(date);
const utcText = (date) => `${new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(date)} UTC`;
const moonInRange = (y) => y >= MOON0 && y <= MOON1;
// Fills in "your time" for every [data-utc] element (the visitor's own time zone, with the year). Without
// JavaScript the UTC time written in the page stays. [data-next] holds several upcoming times: the first one
// still ahead is shown, so the box stays right between daily rebuilds; [data-next-text] does the same for a text (the distance).
// Moon times in the visitor's time zone. Boxes with data-next hold the coming moons in order: one update function
// picks the first that has not passed, for every box and the distance text alike, so they always show the same moon.
// It runs on load, again the moment the shown moon passes (a timer, rechecked at least every hour, since timers in a
// background tab can be late), and whenever the tab becomes visible again.
const LOCAL_TIMES = `<script>(function(){var T=0;function upd(){try{var now=Date.now(),soon=Infinity;document.querySelectorAll("[data-next]").forEach(function(e){var l=e.getAttribute("data-next").split(" ");for(var i=0;i<l.length;i++){var x=Date.parse(l[i]);if(x>now){e.setAttribute("data-utc",l[i]);if(x<soon)soon=x;break}}});document.querySelectorAll("[data-next-text]").forEach(function(e){var l=e.getAttribute("data-next-text").split(";");for(var i=0;i<l.length;i++){var p=l[i].split("|");if(Date.parse(p[0])>now){e.textContent=p[1];break}}});document.querySelectorAll("[data-utc]").forEach(function(e){var z=e.getAttribute("data-zone"),o={weekday:"short",month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"};if(z)o.timeZone=z;else o.timeZoneName="short";e.textContent=(e.getAttribute("data-pre")||"")+new Date(e.getAttribute("data-utc")).toLocaleString("en-US",o)+(e.getAttribute("data-suf")||"")});clearTimeout(T);if(soon<Infinity)T=setTimeout(upd,Math.min(soon-now+1000,36e5))}catch(e){}}upd();document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")upd()});addEventListener("pageshow",upd);addEventListener("focus",upd)})();</script>`;
const kmMi = (km) => `${Math.round(km).toLocaleString("en-US")} km (${Math.round(km / 1.609344).toLocaleString("en-US")} mi)`;
const NASA_SAFETY = "https://science.nasa.gov/eclipses/safety/", NASA_ECLIPSES = "https://science.nasa.gov/eclipses/future-eclipses/";
const tblRegion = (label, html, cls = "") => `<div class="tblwrap${cls ? " " + cls : ""}" tabindex="0" role="region" aria-label="${esc(label)}">${html}</div>`;
function moonYearPage(y) {
  const M = L.moonYear(y), lantern = L.AL.toSolar({ year: y, month: 1, day: 15, leap: false }, { country: "CN" }).date, midAutumn = L.AL.toSolar({ year: y, month: 8, day: 15, leap: false }, { country: "CN" }).date;
  const lunarOf = (date) => L.AL.toLunar(L.dateIn(date, "Asia/Shanghai"), { country: "CN" });
  const card = (f) => { const ln = lunarOf(f.date);
    return `<li class="moon-item${f.tags.some((x) => x.startsWith("Supermoon")) ? " super" : ""}"><div class="mi-date"><b>${nyDay(f.date)}</b><span>${esc(f.name)}</span></div>
<div class="mi-body"><p class="mi-times">${MOON_ZONES.map(([z, n]) => `<span><b>${n}:</b> ${fmtZ(f.date, z, { day: z !== "America/New_York", year: y })} ${fmtZoneName(f.date, z)}</span>`).join("")}</p>
<p class="small"><span data-utc="${f.date.toISOString()}" data-pre="Your time: ">${utcText(f.date)}</span></p>
<p class="small muted">Chinese calendar: lunar ${ln.month}${ln.leap ? " (leap)" : ""}/${ln.day} · Distance ${kmMi(f.km)}${f.tags.length ? ` · <b>${f.tags.map(esc).join(" · ")}</b>` : ""}</p></div></li>`; };
  const byMonth = MONTHS.map((mn, i) => ({ mn, list: M.phases.filter((p) => p.month === i + 1) }));
  const cell = (list, q) => list.filter((p) => p.q === q).map((p) => fmtZ(p.date, "America/New_York")).join("<br>") || "–";
  const eclipses = [...M.lunar.map((e) => ({ ...e, type: "lunar" })), ...M.solar.map((e) => ({ ...e, type: "solar" }))].sort((a, b) => a.date - b.date);
  const eclipseText = (e) => e.type === "lunar"
    ? `${e.kind === "penumbral" ? "Penumbral lunar eclipse (a subtle shading of the Moon; some are too slight to notice)" : `${e.kind === "total" ? "Total" : "Partial"} lunar eclipse`}: greatest eclipse ${fmtZ(e.date, "America/New_York")} ET (${fmtZ(e.date, "Europe/London")} ${fmtZoneName(e.date, "Europe/London")}, ${utcText(e.date)})${e.totalMin ? `, totality about ${e.totalMin} minutes` : ""}. It can be seen from wherever the Moon is above the horizon at that moment.`
    : e.kind === "partial" || !Number.isFinite(e.lat) ? `Partial solar eclipse: greatest eclipse ${utcText(e.date)}. The Moon covers only part of the Sun, seen from one region of the Earth (often near the poles).`
    : `${e.kind === "annular" ? "Annular solar eclipse (a “ring of fire”)" : e.kind === "hybrid" ? "Hybrid solar eclipse" : "Total solar eclipse"}: greatest eclipse ${utcText(e.date)} near ${Math.abs(e.lat).toFixed(1)}° ${e.lat >= 0 ? "N" : "S"}, ${Math.abs(e.lon).toFixed(1)}° ${e.lon >= 0 ? "E" : "W"}. ${e.kind === "annular" ? "The ring" : e.kind === "total" ? "Totality" : "The central eclipse"} is seen only along a narrow path, with a partial eclipse over a wider region.`;
  const closest = M.fulls.reduce((a, b) => (b.km < a.km ? b : a), M.fulls[0]), blue = M.fulls.find((f) => f.name === "Blue Moon");
  const first = M.fulls[0];
  const body = `
<p>${y} has <b>${M.fulls.length} full moons</b>${blue ? `, including a Blue Moon on ${nyDay(blue.date)}` : ""}. ${closest === first ? `The first, the ${esc(first.name)} on ${nyDay(first.date)}, is also the closest to Earth (${kmMi(closest.km)})` : `The first is the ${esc(first.name)} on ${nyDay(first.date)}, and the closest to Earth is the ${esc(closest.name)} on ${nyDay(closest.date)} (${kmMi(closest.km)})`}.</p>
<p class="small muted">All times are calculated and rounded to the nearest minute. Each full moon is dated and named by US and Canadian Eastern Time (New York, Toronto); its card also gives the local time in Los Angeles, London and Sydney (with the year when the local date is already in ${y + 1} or still in ${y - 1}) and in your own time zone.</p>
<h2>Full moons in ${y}</h2>
<ol class="moonlist">${M.fulls.map(card).join("")}</ol>
<section class="card"><h2>All moon phases in ${y} (Eastern Time)</h2>${tblRegion(`Moon phases in ${y}, US Eastern Time`, `<table class="tbl moon-tbl"><thead><tr><th scope="col">Month</th><th scope="col">New Moon</th><th scope="col">First Quarter</th><th scope="col">Full Moon</th><th scope="col">Last Quarter</th></tr></thead><tbody>${byMonth.map((r) => `<tr><th scope="row">${r.mn}</th><td>${cell(r.list, 0)}</td><td>${cell(r.list, 1)}</td><td>${cell(r.list, 2)}</td><td>${cell(r.list, 3)}</td></tr>`).join("")}</tbody></table>`)}
<p class="small muted">This table uses Eastern Time (EST/EDT: New York, Toronto) for every phase, so a phase late in the evening in New York may already fall on the next day in London or Sydney. The new moon starts each month of the Chinese lunar calendar${inCal(y) ? `: see the <a href="${u(`calendar/${y}/`)}">${y} Chinese calendar</a>` : ""}.</p></section>
<section class="card"><h2>Eclipses in ${y}</h2>${eclipses.length ? `<ul>${eclipses.map((e) => `<li>${fmtLong(L.dateIn(e.date, e.type === "lunar" ? "America/New_York" : "UTC"))}: ${eclipseText(e)}</li>`).join("")}</ul>` : "<p>No eclipses.</p>"}
<p class="small">Where exactly an eclipse can be seen: see the maps on <a href="${NASA_ECLIPSES}" rel="noopener">NASA's eclipse pages</a>. <b>Never look at the Sun without proper eclipse glasses</b>, even during a partial eclipse: read <a href="${NASA_SAFETY}" rel="noopener">NASA's eclipse safety guide</a>.</p></section>
<div class="two">
<section class="card"><h2>Full moon names</h2><p>The names come from traditional North American almanacs: the Wolf Moon in January, the Snow Moon in February, the Worm Moon in March, and so on through the Cold Moon in December. The <b>Harvest Moon</b> is the full moon closest to the September equinox (${fmtLong(L.dateIn(M.equinox, "America/New_York"))} in ${y}), and the full moon after it is the <b>Hunter's Moon</b>. A <b>Blue Moon</b> is the second full moon in one calendar month.</p></section>
<section class="card"><h2>Supermoons and micromoons</h2><p>The Moon's distance changes through its orbit. This page calls a full moon a <b>supermoon</b> when it is closer than ${SUPERMOON_TEXT}, and marks the farthest full moon of the year as a <b>micromoon</b> when it is beyond 405,000 km. Definitions vary between sources, so other calendars may list slightly different supermoons.</p></section>
</div>
<section class="card"><h2>Full moons and the Chinese calendar</h2><p>A month of the Chinese lunar calendar starts on the day of the new moon, so the full moon usually falls on the 15th or 16th day, sometimes the 14th or 17th. The festivals themselves are fixed lunar dates, not the moment of the full moon: the <b>Lantern Festival</b> is always lunar 1/15 (${isoLink(lantern)} in ${y}) and the <b>Mid-Autumn Festival</b> is always lunar 8/15 (${isoLink(midAutumn)}), even when the exact full moon comes a day later. See the <a href="${u("lunar-date-converter/")}">lunar date converter</a> for any other date.</p></section>
<p class="small muted">Moon phases, distances and eclipses are calculated with Astronomy Engine; published almanacs can differ by a minute because of rounding. <a href="${u("methodology/")}">How we calculate</a></p>
<nav class="pager" aria-label="Previous and next"><span>${moonInRange(y - 1) ? `<a href="${u(`moon-calendar/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u("moon-calendar/")}">All years</a><span>${moonInRange(y + 1) ? `<a href="${u(`moon-calendar/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>
${LOCAL_TIMES}`;
  page({ p: `moon-calendar/${y}/`, title: `Full Moon Calendar ${y}: Dates, Names & Moon Phases`, h1: `Full Moon Calendar ${y}`,
    desc: `All ${M.fulls.length} full moons of ${y}${blue ? ", including a Blue Moon," : ""} with names, calculated times for the US, UK and Australia, every moon phase, supermoons and eclipses.`,
    lead: `Every full moon, new moon and quarter moon of ${y}, with calculated times for your time zone.`,
    body, crumbs: [["moon-calendar/", "Moon calendar"]] });
}
const SUPERMOON_TEXT = "360,000 km (223,694 mi)";
function moonIndex() {
  const N = L.nextPhases(new Date()), y = NOW_Y, nf = N.full[0];
  // All three boxes read the same lists, so after a moon has passed they all move on to the next one together.
  const next = (list, zone = "") => `<b data-next="${list.map((x) => x.date.toISOString()).join(" ")}" data-utc="${list[0].date.toISOString()}"${zone ? ` data-zone="${zone}" data-suf=" ET"` : ""}>${zone ? `${fmtZ(list[0].date, zone, { year: -1 })} ET` : utcText(list[0].date)}</b>`;
  const body = `<div class="facts"><div><span>Next full moon (your time)</span>${next(N.full)}</div><div><span>Next new moon (your time)</span>${next(N.new)}</div><div><span>Next full moon, New York / Toronto</span>${next(N.full, "America/New_York")}</div></div>
<p class="small muted">Calculated times, rounded to the nearest minute. This page is rebuilt every day; the "your time" boxes move on to the following moon as soon as one has passed. The next full moon will be <span data-next-text="${N.full.map((x) => `${x.date.toISOString()}|${kmMi(x.km)}`).join(";")}">${kmMi(nf.km)}</span> from Earth.</p>
<h2>Moon calendar by year</h2><div class="mgrid">${Array.from({ length: MOON1 - MOON0 + 1 }, (_, i) => `<a href="${u(`moon-calendar/${MOON0 + i}/`)}">${MOON0 + i}<small>Full moons</small></a>`).join("")}</div>
${moonInRange(y) ? `<section class="card"><h2>Full moons this year (${y})</h2><ul>${L.moonYear(y).fulls.map((f) => `<li>${fmtZ(f.date, "America/New_York")} ET: <b>${esc(f.name)}</b>${f.tags.length ? ` <span class="small muted">(${f.tags.map(esc).join("; ")})</span>` : ""}</li>`).join("")}</ul><p><a href="${u(`moon-calendar/${y}/`)}">Full moon calendar ${y} with all times →</a></p></section>` : ""}
<section class="card"><h2>The lunar calendar and the Moon</h2><p>The Chinese, Vietnamese and Korean calendars start every month on the day of the new moon, which is why Chinese New Year moves between January 21 and February 20. Look up any day in the <a href="${u("chinese-calendar/")}">Chinese calendar</a>.</p></section>
${LOCAL_TIMES}`;
  page({ p: "moon-calendar/", title: "Moon Phase Calendar: Full Moon Dates, Names & Times", h1: "Moon Phase Calendar",
    desc: `Full moon dates and names, new moons, supermoons and eclipses from ${MOON0} to ${MOON1}, with calculated times for the US, UK, Australia and your own time zone.`,
    lead: "When is the next full moon? Dates, names and calculated times, year by year.", body });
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
<section class="card"><h2>Festival dates in the ${y} lunar year</h2><table class="tbl"><thead><tr><th>Festival</th><th>Lunar date</th><th>Date</th></tr></thead><tbody>${fests.map((h) => `<tr><td>${refLink(h.href, esc(h.name))}</td><td>${h.lunar}</td><td>${isoLink(h.date, `${WEEKDAYS[L.weekday(h.date)].slice(0, 3)}, ${fmtShort(h.date)}`)}</td></tr>`).join("")}</tbody></table></section>
<section class="card"><h2>How the year gets its name</h2><p>Each year combines one of the 10 heavenly stems with one of the 12 earthly branches, making a 60-year cycle. ${y} is ${F.label}: the stem ${F.label.split(" ")[0]} carries ${F.polarity.toLowerCase()} ${F.element.toLowerCase()} and the branch ${F.label.split(" ")[1]} is the ${F.animal.name}. The same combination last came in ${prev60} and returns in ${next60}.</p>
<h3>Traditions</h3><ul><li>Clean the house before New Year's Eve to sweep away bad luck, and avoid sweeping on New Year's Day.</li><li>Gather for a reunion dinner on New Year's Eve.</li><li>Give red envelopes with crisp new notes to children and unmarried relatives.</li><li>Wear red and decorate with spring couplets and the character 福 (fortune).</li></ul></section>
${y === HORO_Y ? `<p>How does your sign fare? Read the <a href="${u(horoPath())}">Chinese horoscope ${HORO_Y}</a> for all 12 animals, and see the year's <a href="${u("festivals/")}">festival dates</a>.</p>\n` : ""}<p>See the full ${F.label} year in the <a href="${u(`calendar/${y}/`)}">${y} Chinese calendar</a>${y >= AGE0 && y <= AGE1 ? ` or read about people <a href="${u(`chinese-zodiac/${y}/`)}">born in ${y}</a>` : ""}.</p>
<nav class="pager" aria-label="Previous and next"><span>${y > NY0 ? `<a href="${u(`chinese-new-year/${y - 1}/`)}">← ${y - 1}</a>` : ""}</span><a href="${u("chinese-new-year/")}">All dates</a><span>${y < NY1 ? `<a href="${u(`chinese-new-year/${y + 1}/`)}">${y + 1} →</a>` : ""}</span></nav>`;
  page({ p: `chinese-new-year/${y}/`, title: `Chinese New Year ${y}: ${fmtShort(ny)}, Year of the ${F.title}`, h1: `Chinese New Year ${y}: Year of the ${F.title}`,
    desc: `Chinese New Year ${y} is on ${WEEKDAYS[L.weekday(ny)]}, ${fmtLong(ny)}: the Year of the ${F.title}. Lantern Festival date, Tai Sui signs, lucky signs and festival dates.`,
    lead: `Chinese New Year ${y} falls on <b>${fmtLong(ny)}</b>, starting the Year of the ${F.title} (${F.label}).`,
    body, crumbs: [["chinese-new-year/", "Chinese New Year"]], article: true });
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
<nav class="pager" aria-label="Previous and next"><span>${n > 1 ? `<a href="${u(hexPath(n - 1))}">← Hexagram ${n - 1}</a>` : ""}</span><a href="${u("i-ching/hexagrams/")}">All 64</a><span>${n < 64 ? `<a href="${u(hexPath(n + 1))}">Hexagram ${n + 1} →</a>` : ""}</span></nav>`;
  page({ p: hexPath(n), title: `I Ching Hexagram ${n}: ${H.name} (${H.nameHan} ${H.pinyin})`, h1: `Hexagram ${n}: ${H.name}`,
    desc: `I Ching hexagram ${n}, ${H.name} (${H.nameHan}): ${L.HEX_GIST[n]} With the Judgment, the six lines and the Legge translation.`,
    body, crumbs: [["i-ching/", "I Ching"], ["i-ching/hexagrams/", "64 hexagrams"]] });
}

// ---------- Tarot ----------
const cardPath = (c) => `tarot/cards/${slug(c.name)}/`;
// The deck in five groups for the card index: the Major Arcana, then the four suits in the usual order.
const TAROT_GROUPS = [{ id: "major-arcana", name: "Major Arcana", about: "Cards 0 to XXI, the big lessons and turning points of the Fool's journey.", cards: L.TAROT.filter((c) => !c.suit) },
  ...["wands", "cups", "swords", "pentacles"].map((id) => { const cards = L.TAROT.filter((c) => c.suit && c.suit.id === id), S = cards[0].suit; return { id, name: S.name, about: `Element ${S.element}: ${S.about}.`, cards }; })];
function cardFace(c) { return `<div class="tcard ${c.suit ? c.suit.id : "major"}"><div class="tc-in"><div class="tc-num">${c.num}</div><div class="tc-sym">${c.suit ? c.suit.sym : "✦"}</div><div class="tc-name">${esc(c.name)}</div></div></div>`; }
function cardPage(c, i) {
  const extra = c.suit ? `<p>This card belongs to the suit of <b>${c.suit.name}</b>, element ${c.suit.element}, which speaks of ${c.suit.about}. Its rank brings ${L.RANK_MEANING[c.rank]}.</p>` : `<p>This is card ${c.num} of the 22 Major Arcana, one stage of the “Fool's journey” from card 0 to card XXI. The Major Arcana speak of big lessons and turning points.</p>`;
  const prev = L.TAROT[i - 1], next = L.TAROT[i + 1];
  const body = `
<div class="tarothead">${cardFace(c)}<div>${extra}<p class="small muted">${esc(c.group)}</p></div></div>
<div class="two"><section class="card"><h2>Upright meaning</h2><p>${esc(cap(c.up))}.</p></section><section class="card"><h2>Reversed meaning</h2><p>${esc(cap(c.rev))}.</p></section></div>
<p><a class="btn" href="${u("tarot/")}">Draw a tarot card</a></p>
<p class="small muted">Rider–Waite–Smith system (A. E. Waite and Pamela Colman Smith, 1909). Keywords are ${esc(NAME)}'s own summary.</p>
<nav class="pager" aria-label="Previous and next"><span>${prev ? `<a href="${u(cardPath(prev))}">← ${esc(prev.name)}</a>` : ""}</span><a href="${u("tarot/cards/")}">All 78 cards</a><span>${next ? `<a href="${u(cardPath(next))}">${esc(next.name)} →</a>` : ""}</span></nav>`;
  page({ p: cardPath(c), title: `${c.name} Tarot Card Meaning: Upright & Reversed`, h1: `${c.name} Tarot Card`,
    desc: `${c.name} tarot card meaning. Upright: ${c.up}. Reversed: ${c.rev}.`, body, crumbs: [["tarot/", "Tarot"], ["tarot/cards/", "78 tarot cards"]] });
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
    body: `<p class="small muted">These pages cover ${Y0} to ${Y1}. For any month from 1901 to 2099, use the <a href="${u("chinese-calendar/")}">monthly calendar</a> or the <a href="${u("lunar-date-converter/")}">lunar date converter</a>.</p><div class="mgrid">${Array.from({ length: Y1 - Y0 + 1 }, (_, i) => { const F = yearInfo(Y0 + i); return `<a href="${u(`calendar/${F.y}/`)}">${F.y}<small>${F.title}</small></a>`; }).join("")}</div>` });
  page({ p: "lucky-days/", title: "Lucky Days by Activity: Wedding, Moving, Business Opening", h1: "Lucky Days by Activity",
    desc: "Month-by-month lists of auspicious days for weddings, business openings, moving house, groundbreaking, travel, contracts and funerals by the Chinese almanac.",
    body: `<div class="mgrid wide">${L.ACTIVITIES.map((a) => `<a href="${u(`lucky-days/${a.slug}/`)}">${a.name}</a>`).join("")}</div>
${ldYears().map((y) => `<h2>The best days of ${y}</h2><div class="mgrid wide">${L.ACTIVITIES.map((a) => `<a href="${u(`lucky-days/${a.slug}/${y}/`)}">${YEAR_TITLES[a.id](y)[0]}</a>`).join("")}</div>`).join("")}<p>To include your zodiac sign, use the <a href="${u("auspicious-days/")}">auspicious days finder</a>.</p>` });
  for (const a of L.ACTIVITIES) {
    const byYear = {}; for (const [y, m] of monthsLD()) (byYear[y] ||= []).push(m);
    page({ p: `lucky-days/${a.slug}/`, title: `Auspicious Days for ${tcase(a.short)} by Month`, h1: `Auspicious Days for ${a.name}`,
      desc: `Choose a month to see the auspicious days for ${a.short.toLowerCase()} by the Chinese almanac, with lunar dates, lucky hours and the reasons for each day.`,
      lead: ldYears().length ? `Year guides: ${ldYears().map((y) => `<a href="${u(`lucky-days/${a.slug}/${y}/`)}">${YEAR_TITLES[a.id](y)[0]}</a>`).join(" · ")}` : "",
      body: Object.entries(byYear).map(([y, ms]) => `<h2>${y}${ldYears().includes(+y) ? ` <a class="small" href="${u(`lucky-days/${a.slug}/${y}/`)}">The whole year →</a>` : ""}</h2><div class="mgrid">${ms.map((m) => `<a href="${u(`lucky-days/${a.slug}/${y}-${pad(m)}/`)}">${MONTHS[m - 1]} ${y}</a>`).join("")}</div>`).join(""), crumbs: [["lucky-days/", "Lucky days"]] });
  }
  page({ p: "chinese-zodiac/", title: "Chinese Zodiac Calendar: 12 Animals, Years & Compatibility", h1: "Chinese Zodiac",
    desc: `Chinese zodiac calendar of the 12 animals: personality, compatibility and every birth year from ${AGE0} to ${AGE1} with its element and New Year date.`,
    body: `<nav class="jump" aria-label="On this page"><a href="#animals">The 12 animals</a><a href="#years">Find your sign by birth year ↓</a><a href="${u("chinese-zodiac-compatibility/")}">Compatibility →</a></nav>
<h2 id="animals" class="sr-only">The 12 animals</h2><div class="zgrid zgrid-compact">${L.ANIMALS.map((a, i) => `<a class="zc" href="${u(`chinese-zodiac/${a.slug}/`)}"><b>${a.name}</b><span>${L.BRANCHES[i]} · ${a.element}</span><small>${esc(a.trait)}</small></a>`).join("")}</div>
<h2 id="years">Find your sign by birth year</h2>
<nav class="jump small-jump" aria-label="Jump to a decade">${Array.from({ length: Math.floor(AGE1 / 10) - Math.floor(AGE0 / 10) + 1 }, (_, i) => { const d = Math.max(AGE0, (Math.floor(AGE0 / 10) + i) * 10); return `<a href="#y${d}">${Math.floor(d / 10) * 10}s</a>`; }).join("")}</nav>
<div class="mgrid ygrid">${Array.from({ length: AGE1 - AGE0 + 1 }, (_, i) => { const F = yearInfo(AGE0 + i); return `<a id="y${F.y}" href="${u(`chinese-zodiac/${F.y}/`)}">${F.y}<small>${F.title}</small></a>`; }).join("")}</div>
<p class="back"><a href="#years">↑ Back to decades</a></p>
<p>Check two signs together with the <a href="${u("chinese-zodiac-compatibility/")}">compatibility calculator</a>.</p>${relatedFor("chinese-zodiac/")}` });
  page({ p: "chinese-new-year/", title: `Chinese New Year Dates ${Y0}–${Y1} & Zodiac Animals`, h1: "Chinese New Year Dates",
    desc: `Dates of Chinese New Year from ${Y0} to ${Y1} with the zodiac animal and element of each year, plus Vietnamese Tet and Korean Seollal where they differ.`,
    lead: "Chinese New Year usually falls on the second new moon after the winter solstice (the third when a leap month comes in between, as in 2034), always between January 21 and February 20.",
    body: `<table class="tbl"><thead><tr><th>Year</th><th>Chinese New Year</th><th>Zodiac</th><th>Notes</th></tr></thead><tbody>${Array.from({ length: Y1 - Y0 + 1 }, (_, i) => { const y = Y0 + i, F = yearInfo(y), d = newYear(y), vn = newYear(y, "VN"), kr = newYear(y, "KR"); const notes = [vn !== d && `Tet: ${fmtShort(vn)}`, kr !== d && `Seollal: ${fmtShort(kr)}`].filter(Boolean).join("; "); return `<tr><td>${nyLink(y, String(y))}</td><td>${WEEKDAYS[L.weekday(d)].slice(0, 3)}, ${isoLink(d, fmtShort(d))}</td><td>${F.title}</td><td class="small">${notes}</td></tr>`; }).join("")}</tbody></table>${relatedFor("chinese-new-year/")}` });
  page({ p: "i-ching/hexagrams/", title: "The 64 Hexagrams of the I Ching: Meanings", h1: "The 64 Hexagrams of the I Ching",
    desc: "All 64 hexagrams of the I Ching in the King Wen order, with the gist of each, the classical Judgment, the six lines and the James Legge translation.",
    crumbs: [["i-ching/", "I Ching"]], crumbName: "64 hexagrams",
    body: `<nav class="jump" aria-label="Jump to hexagrams">${[1, 17, 33, 49].map((n) => `<a href="#hex-${n}">${n}–${n + 15}</a>`).join("")}</nav>
<div class="hexgrid static">${HEX.map((H) => `<a${(H.number - 1) % 16 === 0 ? ` id="hex-${H.number}"` : ""} href="${u(hexPath(H.number))}"><span>${H.symbol}</span><small>${H.number}. ${esc(H.name)}</small></a>`).join("")}</div><p><a class="btn" href="${u("i-ching/")}">Cast a hexagram</a></p>` });
  page({ p: "tarot/cards/", title: "Tarot Card Meanings: All 78 Cards, Upright & Reversed", h1: "Tarot Card Meanings",
    desc: "Meanings of all 78 tarot cards: the 22 Major Arcana and the 56 Minor Arcana (Wands, Cups, Swords, Pentacles), upright and reversed, Rider–Waite–Smith.",
    crumbs: [["tarot/", "Tarot"]], crumbName: "78 tarot cards",
    body: `<nav class="jump" id="suits" aria-label="Jump to a suit">${TAROT_GROUPS.map((g) => `<a href="#${g.id}">${g.name} <small>${g.cards.length}</small></a>`).join("")}</nav>
${TAROT_GROUPS.map((g) => `<section class="suit" id="${g.id}" aria-labelledby="${g.id}-h"><h2 id="${g.id}-h">${g.name} <small class="muted">${g.cards.length} cards</small></h2><p class="muted">${g.about}</p>
<div class="tdeck">${g.cards.map((c) => `<a class="tdk" href="${u(cardPath(c))}">${cardFace(c)}</a>`).join("")}</div><p class="back"><a href="#suits">↑ Back to suits</a></p></section>`).join("")}` });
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
const IMG_DIR = path.join(ROOT, "content", "images");
const imgVer = new Map();
const imgV = (rel) => { if (!imgVer.has(rel)) imgVer.set(rel, crypto.createHash("sha1").update(fs.readFileSync(path.join(IMG_DIR, rel))).digest("hex").slice(0, 8)); return imgVer.get(rel); };
// Article pictures are linked with ?v=<content hash>, so a replaced picture gets a new address and they can be cached for a year.
const imgRel = (f) => String(f).replace(/^\/?(blog\/)?images\//, "");
const imgUrl = (f) => `${u(imgFile(f))}?v=${imgV(imgRel(f))}`;
// Smaller WebP copies made by scripts/webp.py (content/images/webp/<name>-<width>.webp); a picture without them stays JPEG only.
const WEBP_W = [480, 800, 1200];
const webpRel = (f, w) => `webp/${imgRel(f).replace(/\.[a-z]+$/i, "")}-${w}.webp`;
const hasWebp = (f) => WEBP_W.every((w) => fs.existsSync(path.join(IMG_DIR, webpRel(f, w))));
function picture(f, imgAttrs, sizes) {
  const img = `<img src="${imgUrl(f)}" ${imgAttrs}>`;
  if (!hasWebp(f)) return img;
  return `<picture><source type="image/webp" srcset="${WEBP_W.map((w) => `${imgUrl(webpRel(f, w))} ${w}w`).join(", ")}" sizes="${sizes}">${img}</picture>`;
}
const siteLink = (href) => (href.startsWith("/") && !href.startsWith("//") ? u(href.slice(1)) : href);
// Links between articles can be written before the target is live. A link to a scheduled post stays plain
// text until the build after that post's publish time, so a published page never links to a missing page.
const SCHEDULED_SLUGS = new Set(BLOG.scheduled.map((P) => P.slug));
const scheduledTarget = (href) => { const m = /^\/blog\/([a-z0-9-]+)\/?$/.exec(href); return m && SCHEDULED_SLUGS.has(m[1]) ? m[1] : null; };
const postLink = (href) => (scheduledTarget(href) ? null : siteLink(href));
const TOOL_NAME = Object.fromEntries(TOOLS.map((t) => [t.path, nm(t.h1)]));
// h is the heading level of the card title: h2 on the blog list pages, h3 under a section heading elsewhere.
function postCard(P, eager = false, h = "h3") {
  return `<a class="post-card${P.image ? "" : " noimg"}" href="${u(postPath(P))}">${P.image ? picture(P.image, `alt="${esc(P.imageAlt || P.title)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1200" height="630"`, "(max-width: 700px) calc(100vw - 28px), 540px") : ""}<div class="pc-body"><time datetime="${esc(P.publishedAt)}">${postDate(P)}</time><${h} class="pc-t">${esc(P.title)}</${h}><span>${esc(P.description)}</span></div></a>`;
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
// "More articles" under a post: the posts closest in topic (links between the two posts, the same tool, shared title
// words), never the post itself or the two already in the pager below, so no URL is listed twice. Ties go to the post
// published closest in time, not simply the newest, so one recent post does not appear under every article.
const TITLE_STOP = new Set(["chinese", "calendar", "lunar", "what", "when", "your", "with", "from", "year", "years", "days", "does", "that", "this", "the", "and", "for", "how", "2026", "2027", "2028"]);
const titleWords = (t) => new Set(t.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(" ").filter((w) => w.length > 3 && !TITLE_STOP.has(w)));
function relatedPosts(P, all, skip, n = 3) {
  const mine = titleWords(P.title), when = Date.parse(P.publishedAt);
  const score = (x) => (P.body.includes(`/blog/${x.slug}/`) ? 4 : 0) + (x.body.includes(`/blog/${P.slug}/`) ? 3 : 0) + (P.tool && x.tool === P.tool ? 2 : 0) + [...titleWords(x.title)].filter((w) => mine.has(w)).length;
  return all.filter((x) => x !== P && !skip.includes(x)).map((x) => ({ x, s: score(x), gap: Math.abs(Date.parse(x.publishedAt) - when) }))
    .sort((a, b) => b.s - a.s || a.gap - b.gap).slice(0, n).map((r) => r.x);
}
// A table wider than the screen scrolls sideways: let keyboard users focus it and scroll it with the arrow keys.
const SCROLL_FOCUS = `<script>document.querySelectorAll(".prose .tscroll").forEach(function(d){if(d.scrollWidth>d.clientWidth+1){d.tabIndex=0;d.setAttribute("role","region");d.setAttribute("aria-label","Table, scrolls sideways")}})</script>`;
// "On this page": a box that can be folded away, listing the sections of articles with four or more of them.
function tocBox(html) {
  const hs = [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(([, id, t]) => [id, t.replace(/<[^>]+>/g, "")]);
  return hs.length >= 4 ? `<details class="toc" open><summary>On this page <small>${hs.length} sections</small></summary><ol>${hs.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}</ol></details><script>if(matchMedia("(max-width:600px)").matches)document.querySelectorAll("details.toc").forEach(function(d){d.open=false})</script>\n` : "";
}
// Later list pages get a description of their own, made from the titles of the articles they list, so that no two
// list pages share one. It names as many titles as fit in about 155 characters.
function listDesc(list, n) {
  const head = `Articles, page ${n}: `, titles = list.map((P) => P.title.replace(/[.:!?]+$/, ""));
  let used = [];
  for (const t of titles) {
    const rest = titles.length - used.length - 1, tail = rest ? `, and ${rest} more.` : ".";
    if ((head + [...used, t].join("; ") + tail).length > 155 && used.length) break;
    used.push(t);
  }
  const rest = titles.length - used.length;
  return head + used.join("; ") + (rest ? `, and ${rest} more.` : ".");
}
function blogPages() {
  const all = BLOG.published, pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  for (let n = 1; n <= pages; n++) {
    const list = all.slice((n - 1) * PER_PAGE, n * PER_PAGE), p = n === 1 ? "blog/" : `blog/page/${n}/`;
    page({ p, map: "blog", lastmod: newestModified(list), title: n === 1 ? "Articles: Lunar Calendar, Lucky Days & Chinese Astrology" : `Articles – Page ${n}`, h1: n === 1 ? "Articles" : `Articles – Page ${n}`,
      desc: n === 1 ? "Guides to the lunar calendar, auspicious days and hours, Chinese New Year, the zodiac, Zi Wei Dou Shu, BaZi and the I Ching, in plain English." : listDesc(list, n),
      lead: n === 1 ? "Plain-English guides to the lunar calendar and Chinese astrology, with links to the tools that put them into practice." : "",
      body: (list.length ? `<div class="posts">${list.map((P, i) => postCard(P, i === 0, "h2")).join("")}</div>` : `<p class="card">No articles yet.</p>`) +
        (pages > 1 ? `<nav class="pager" aria-label="Previous and next"><span>${n > 1 ? `<a href="${u(n === 2 ? "blog/" : `blog/page/${n - 1}/`)}">← Newer</a>` : ""}</span><span>Page ${n} of ${pages}</span><span>${n < pages ? `<a href="${u(`blog/page/${n + 1}/`)}">Older →</a>` : ""}</span></nav>` : ""),
      crumbs: n === 1 ? [] : [["blog/", "Articles"]] });
  }
  all.forEach((P, i) => {
    const html = markdown(P.body, { link: postLink, img: imgUrl }), tp = P.tool ? TOOL_PATHS[P.tool] : null;
    const newer = all[i - 1], older = all[i + 1], more = relatedPosts(P, all, [newer, older]);
    const mins = Math.max(1, Math.round(P.words / 220)), mod = postModified(P), updated = mod !== P.publishedAt;
    const body = `<article class="card prose post">
<p class="post-meta"><time datetime="${esc(P.publishedAt)}">${postDate(P)}</time> · ${mins} min read${updated ? ` · Updated <time datetime="${esc(mod)}">${fmtLong(mod.slice(0, 10))}</time>` : ""}</p>
${P.image ? `<figure class="post-cover">${picture(P.image, `alt="${esc(P.imageAlt)}" width="1200" height="630" fetchpriority="high" decoding="async"`, "(max-width: 900px) 92vw, 840px")}</figure>` : ""}
${tocBox(html)}${html}${html.includes("tscroll") ? SCROLL_FOCUS : ""}
<p class="post-method">Dates, lucky days and hours in this article come from the same almanac calculations used across ${esc(NAME)}. <a href="${u("methodology/")}">How we calculate</a></p>
${tp != null ? `<aside class="post-cta"><b>Try it yourself</b><a class="btn gold" href="${u(tp)}">Open ${esc(TOOL_NAME[tp] || "the tool")} →</a></aside>` : ""}
</article>
${more.length ? `<section class="latest"><h2>More articles</h2><div class="posts">${more.map((P) => postCard(P)).join("")}</div></section>` : ""}
<nav class="pager" aria-label="Previous and next"><span>${older ? `<a href="${u(postPath(older))}">← ${esc(older.title)}</a>` : ""}</span><a href="${u("blog/")}">All articles</a><span>${newer ? `<a href="${u(postPath(newer))}">${esc(newer.title)} →</a>` : ""}</span></nav>`;
    page({ p: postPath(P), map: "blog", lastmod: mod, title: P.title, h1: P.title, desc: P.description, body, crumbs: [["blog/", "Articles"]], ogType: "article",
      ogImage: P.image ? abs(imgFile(P.image)) : "",
      extraHead: `<meta property="article:published_time" content="${esc(P.publishedAt)}">${updated ? `<meta property="article:modified_time" content="${esc(mod)}">` : ""}`,
      schema: [{ "@context": "https://schema.org", "@type": "BlogPosting", headline: P.title, description: P.description, datePublished: P.publishedAt, dateModified: mod, inLanguage: "en",
        mainEntityOfPage: abs(postPath(P)), image: P.image ? abs(imgFile(P.image)) : abs("assets/og.png"),
        author: { "@type": "Organization", name: NAME, url: abs("") }, publisher: { "@type": "Organization", name: NAME, logo: { "@type": "ImageObject", url: abs("assets/icon-512.png") } } }] });
  });
}

// ---------- Tool and static pages ----------
// Short names for the last step of the breadcrumb on tool pages whose headings are long.
const TOOL_CRUMB = { "zi-wei": "Zi Wei Dou Shu", bazi: "BaZi", zodiac: "Zodiac compatibility", "i-ching": "I Ching", tarot: "Tarot", profile: "Birth profiles" };
function toolPages() {
  for (const t of TOOLS) {
    const schema = t.noindex ? [] : [{ "@context": "https://schema.org", "@type": "WebApplication", name: nm(t.h1), url: abs(t.path), description: nm(t.desc), applicationCategory: "LifestyleApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript", inLanguage: "en", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isPartOf: { "@type": "WebSite", name: NAME, url: abs("") }, publisher: { "@type": "Organization", name: NAME, url: abs("") } }];
    let body = t.article ? `<article class="card prose">${fill(t.article)}</article>` : "";
    const extra = { "lunar-age": lunarAgeExtras, gender: genderExtras, zodiac: () => animalsCard() + pairsIndex(), palm: palmExtras, face: faceExtras }[t.key];
    if (extra) body = extra() + body;
    if (t.key === "today") body = homeExtras() + body;
    else if (!t.noindex) body += relatedFor(t.path);
    page({ p: t.path, title: nm(t.title), desc: nm(t.desc), h1: nm(t.h1), lead: fill(t.lead) + (t.key === "zodiac" ? ` <a class="jump-down" href="#animals">See all 12 animals ↓</a>` : ""), body, app: t.key, noindex: t.noindex, home: t.key === "today", schema, crumbName: TOOL_CRUMB[t.key] || "",
      // The home page lists the newest articles, so it changes whenever a post is published or updated.
      lastmod: t.key === "today" ? newestModified(BLOG.published.slice(0, 4)) : "" });
  }
  for (const [p, s] of Object.entries(STATIC_PAGES)) page({ p, title: nm(s.title), h1: nm(s.h1), desc: nm(s.desc), body: `<article class="card prose">${fill(s.body)}</article>` });
}
// Lunar months of a lunar year: number, leap flag and Gregorian first and last day.
function lunarMonthsOf(ly, c = "CN") {
  const start = newYear(ly, c), end = L.addDays(newYear(ly + 1, c), -1), out = [];
  for (let s = start; s <= end; s = L.addDays(s, 1)) { const x = L.AL.toLunar(s, { country: c }); if (x.day === 1) { if (out.length) out.at(-1).end = L.addDays(s, -1); out.push({ month: x.month, leap: x.leap, start: s, end }); } }
  return out;
}
const lunarYearSpan = (y) => `${fmtShort(newYear(y))} – ${fmtShort(L.addDays(newYear(y + 1), -1))}`;
// Reference tables for the palm and face reading pages, built from the same data as the tools.
function palmExtras() {
  const PL = L.PALM_LINES;
  return `<section class="card"><h2>The four hand types</h2>${tblRegion("The four hand types", `<table class="tbl"><thead><tr><th scope="col">Type</th><th scope="col">Palm and fingers</th><th scope="col">Read as</th></tr></thead><tbody>${Object.values(L.HAND_SHAPES).map((h) => `<tr><td><b>${h.name}</b></td><td>${h.palm === "square" ? "Square" : "Long"} palm, ${h.fingers} fingers</td><td>${esc(h.short[0].toUpperCase() + h.short.slice(1))}. ${esc(h.strengths)}.</td></tr>`).join("")}</tbody></table>`)}</section>
<section class="card"><h2>Palm lines and what they mean</h2>${L.LINE_ORDER.map((id) => `<h3>${PL[id].name}</h3><p class="small muted">${esc(PL[id].where)}</p><ul>${Object.entries(L.LINE_DEEP[id]).map(([f, [t]]) => `<li><b>${esc(f)}:</b> ${esc(t)}</li>`).join("")}</ul>`).join("")}</section>`;
}
function faceExtras() {
  const R = L.AGE_REGIONS;
  return `<section class="card"><h2>The five face shapes</h2>${tblRegion("The five face shapes", `<table class="tbl"><thead><tr><th scope="col">Element</th><th scope="col">Shape</th><th scope="col">Read as</th></tr></thead><tbody>${Object.entries(L.FACE_ELEMENTS).map(([k, f]) => `<tr><td><b>${k}</b> <span class="han">${f.han}</span></td><td>${esc(f.shape)}: ${esc(f.hint)}</td><td>${esc(f.strengths)}</td></tr>`).join("")}</tbody></table>`)}</section>
<section class="card"><h2>The face age map, year by year</h2><p>Ages are East Asian lunar ages: 1 at birth, plus 1 at each Lunar New Year. The points below are for a man; for a woman, left and right are swapped.</p>
${Object.entries(R).map(([k, r]) => `<h3>${r.title}</h3><p>${r.text}</p><p class="small">${L.AGE_MAP.filter((p) => p[6] === k).map((p) => `<b>${p[0]}${p[1] !== p[0] ? "–" + p[1] : ""}</b> ${esc(p[3])} <span class="han">${p[2]}</span>`).join(" · ")}</p>`).join("")}</section>`;
}
function lunarAgeExtras() {
  const T = TARGET_Y, rows = [];
  for (let y = Math.min(T, AGE1); y >= AGE0; y--) { const F = yearInfo(y); rows.push(`<tr><td>${zyLink(y, String(y))}</td><td>${lunarYearSpan(y)}</td><td>${F.title}</td><td><b>${T - y + 1}</b></td></tr>`); }
  return `<section class="card"><h2>Lunar age in ${T} by birth year</h2><p>During the ${T} lunar year (${lunarYearSpan(T)}), your lunar age is ${T} minus your lunar birth year, plus 1. The lunar birth year starts on Chinese New Year, so check the dates in the second column if you were born in January or February.</p>
<p class="small muted">Chinese calendar (UTC+8), lunar birth years ${AGE0}–${Math.min(T, AGE1)}. The Vietnamese and Korean calendars occasionally start a year one day apart; use the calculator above for those.</p>
${tblRegion(`Lunar age in ${T} by birth year`, `<table class="tbl"><thead><tr><th scope="col">Lunar birth year</th><th scope="col">Born between</th><th scope="col">Zodiac</th><th scope="col">Lunar age in ${T}</th></tr></thead><tbody>${rows.join("")}</tbody></table>`, "tall")}
<p class="small muted">The traditional Korean age in ${T} is ${T} minus the Gregorian birth year, plus 1; it changes on January 1.</p></section>`;
}
function genderExtras() {
  const T = TARGET_Y, ages = Object.keys(L.GENDER_CHART).map(Number);
  const chart = `<div class="tblwrap" tabindex="0" role="region" aria-label="Chinese gender chart"><table class="tbl gchart" id="gchart"><caption class="small muted">Rows: mother's lunar age at conception. Columns: lunar month of conception. B = boy, G = girl.</caption><thead><tr><th scope="col">Age</th>${Array.from({ length: 12 }, (_, i) => `<th scope="col">${i + 1}</th>`).join("")}</tr></thead><tbody>${ages.map((a) => `<tr><th scope="row">${a}</th>${[...L.GENDER_CHART[a]].map((g, i) => `<td class="g${g.toLowerCase()}" data-k="${a}-${i + 1}" title="Age ${a}, month ${i + 1}: ${g === "B" ? "boy" : "girl"}">${g}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const months = (ly) => `<table class="tbl"><thead><tr><th scope="col">Lunar month</th><th scope="col">From</th><th scope="col">To</th></tr></thead><tbody>${lunarMonthsOf(ly).map((m) => `<tr><th scope="row">${m.month}${m.leap ? " (leap)" : ""}</th><td>${fmtShort(m.start)}</td><td>${fmtShort(m.end)}</td></tr>`).join("")}</tbody></table>`;
  const ageRows = ages.map((a) => { const y = T - a + 1; return `<tr><th scope="row">${a}</th><td>${y}</td><td>${lunarYearSpan(y)}</td></tr>`; }).join("");
  return `<section class="card"><h2>The Chinese gender chart</h2>${chart}<p class="small muted">After you enter your dates above, your cell is outlined and marked “your result” for screen readers.</p>
<p class="small muted"><b>Which version?</b> Several versions of this chart circulate. This is the common Chinese version (清宮表), cell by cell the same as the copies published by prokerala.com and seo135.com (Chinese) and, except for one cell, theasianparent.com (all checked in December 2026). That one cell is lunar age 33, 3rd month: girl in most copies, boy in theasianparent's; we follow the majority. Some other English charts differ in more cells.</p></section>
<section class="card"><h2>Lunar months of ${T - 1} and ${T}</h2><p>The chart needs the lunar month of conception. Find your conception date in these tables (Chinese calendar):</p><div class="two"><div><h3>Lunar year ${T - 1}</h3>${months(T - 1)}</div><div><h3>Lunar year ${T}</h3>${months(T)}</div></div><p class="small muted">A leap month is read as the month it repeats.</p></section>
<section class="card"><h2>Mother's lunar age for a conception in the ${T} lunar year</h2><p>For a conception between ${lunarYearSpan(T)}, find the mother's birth date (Chinese calendar):</p>${tblRegion(`Mother's lunar age for a conception in ${T}`, `<table class="tbl"><thead><tr><th scope="col">Lunar age</th><th scope="col">Lunar birth year</th><th scope="col">Born between</th></tr></thead><tbody>${ageRows}</tbody></table>`, "tall")}</section>`;
}
function homeExtras() {
  const groups = [
    ["Calendar & lucky days", [["chinese-calendar/", "Chinese calendar", "Lunar dates month by month"], ["lunar-date-converter/", "Date converter", "Lunar ⇄ Gregorian, 1901–2099"], ["auspicious-days/", "Auspicious days", "By activity and zodiac sign"], ["chinese-new-year/", "Chinese New Year", "Dates, animals and Tai Sui"]]],
    ["Chinese astrology", [["zi-wei-dou-shu/", "Zi Wei Dou Shu", "Purple Star astrology: your chart in 12 palaces"], ["bazi/", "BaZi", "Four Pillars of Destiny: your birth in 8 characters"], ["chinese-zodiac/", "Chinese zodiac", "Your animal by birth year"], ["chinese-zodiac-compatibility/", "Compatibility", "Compare two signs"]]],
    ["Divination & astrology", [["i-ching/", "I Ching", "The Book of Changes: toss coins, read a hexagram"], ["tarot/", "Tarot", "1, 3 or 5 cards"], ["birth-chart/", "Birth chart", "Sun, Moon, rising, houses"], ["numerology/", "Numerology", "Life Path and more"]]],
    ["More free tools", [["lunar-age-calculator/", "Lunar age", "Your age by the lunar count"], ["chinese-gender-calendar/", "Gender calendar", `The Chinese birth chart for ${TARGET_Y}`], ["moon-calendar/", "Moon calendar", "Full moon dates and names"], ["lucky-days/", "Lucky days by month", "Weddings, moving, openings"]]],
    ["Festivals & reference", [["festivals/", "Chinese festivals", "Every festival with its next date"], ["solar-terms/", "24 solar terms", "Dates, times and customs"], ["chinese-horoscope/2027/", "Horoscope 2027", "All 12 signs in the Fire Goat year"], ["kua-number/", "Kua number", "Feng shui lucky directions"]]],
  ];
  const ICON = { "chinese-calendar/": "曆", "lunar-date-converter/": "⇄", "auspicious-days/": "吉", "chinese-new-year/": "春", "zi-wei-dou-shu/": "紫", "bazi/": "柱", "chinese-zodiac/": "生", "chinese-zodiac-compatibility/": "合", "i-ching/": "☯", "tarot/": "✦", "birth-chart/": "☾", "numerology/": "№", "lunar-age-calculator/": "歲", "chinese-gender-calendar/": "孕", "moon-calendar/": "月", "lucky-days/": "擇", "festivals/": "节", "solar-terms/": "气", "chinese-horoscope/2027/": "運", "kua-number/": "卦" };
  const nextNY = [NOW_Y, NOW_Y + 1].find((y) => newYear(y) >= `${NOW_Y}-${pad(new Date().getMonth() + 1)}-${pad(new Date().getDate())}`) ?? NOW_Y + 1;
  return `${latestArticles()}<section class="home-links">${groups.map(([g, items]) => `<h2>${g}</h2><div class="feat">${items.map(([h, t, d]) => `<a href="${u(h)}"><span class="fh"><span class="fi" aria-hidden="true">${ICON[h] || "✶"}</span><b>${t}</b></span><span class="fd">${d}</span></a>`).join("")}</div>`).join("")}
<h2>Quick links</h2><p><a data-today-link="Chinese calendar for {d}" href="${u(dayPath(...BUILD_DAY.split("-").map(Number)))}">Today's calendar page</a> · ${[NOW_Y, NOW_Y + 1].filter(inCal).map((y) => `<a href="${u(`calendar/${y}/`)}">${y} Chinese calendar</a>`).join(" · ")} · ${nyLink(nextNY, `Chinese New Year ${nextNY}`)} · <a href="${u("i-ching/hexagrams/")}">64 hexagrams</a> · <a href="${u("tarot/cards/")}">78 tarot cards</a></p></section>`;
}
function page404() {
  const js = `<script>(function(){var B=${JSON.stringify(BASE)},R=${JSON.stringify(REDIRECTS).replace(/</g, "\\u003c")},p=location.pathname;if(p.indexOf(B)!==0)return;p=p.slice(B.length);if(p&&p.slice(-1)!=="/"&&p.indexOf(".")<0)p+="/";for(var i=0;i<R.length;i++){var f=R[i][0],t=R[i][1];if(f.slice(-1)==="*"){var s=f.slice(0,-1);if(p.indexOf(s)===0){location.replace(B+t.replace(":splat",p.slice(s.length)));return}}else if(p===f){location.replace(B+t);return}}})();</script>`;
  write("404.html", render({ p: "404.html", title: "Page Not Found", h1: "Page not found", desc: "The page you are looking for does not exist or has moved. Go back to the home page or open the Chinese calendar.", noindex: true,
    body: `${js}<p>This page does not exist or has moved.</p><p><a class="btn" href="${u()}">Home</a> <a class="btn ghost" href="${u("calendar/")}">Chinese calendar</a></p>` }), { noindex: true });
}

// ---------- Free "Chinese calendar today" widget for other websites ----------
// /embed/today/ is the page other sites show in an <iframe>: small, self-contained (no site CSS, ads, analytics or
// cookies), kept out of search results. It carries the days from 3 days ago to 60 days ahead (the site rebuilds
// daily) and shows the visitor's own local date. /chinese-calendar-widget/ explains it and gives the code to copy.
const WIDGET_PATH = "chinese-calendar-widget/", EMBED_PATH = "embed/today/";
function widgetPages() {
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  const days = [];
  for (let i = -3; i <= 60; i++) {
    const s = L.addDays(today, i), y = +s.slice(0, 4);
    if (y < Y0 || y > Y1) continue;
    const D = L.dayDetail(s, CAL), Ln = D.lunar, Y = yearInfo(Ln.year), [yy, mm, dd] = s.split("-").map(Number);
    days.push({ d: s, ld: Ln.day, lm: cap(lunarMonthName(Ln)), y: `Year of the ${Y.title}`, g: D.spirit.good ? 1 : 0, sp: D.spirit.name, of: D.officer.name, dp: D.dp.label,
      h: D.hours.filter((h) => h.auspicious).map((h) => `${h.animal} ${range(h)}`), c: D.clash.name, f: D.fest.join(" · "),
      u: abs(yy >= IX0 && yy <= IX1 ? dayPath(yy, mm, dd) : `chinese-calendar/?d=${s}`) });
  }
  const css = `*{box-sizing:border-box}html,body{margin:0;background:transparent}body{font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1d2140}
.w{--bg:#fffdf7;--ink:#1d2140;--mut:#5b6078;--line:#e6dcc4;--gold:#8a5a00;--good:#1f6f43;--goodbg:#e6f4ea;--bad:#a23a2a;--badbg:#fbeae6;--tag:#f3ecdc;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:12px 14px 8px;max-width:420px;margin:0 auto}
.dark .w{--bg:#141a3a;--ink:#f2ecdc;--mut:#b7bad0;--line:#2d3566;--gold:#e9cf8e;--good:#8fdcaa;--goodbg:#173a2b;--bad:#ffab9c;--badbg:#45211c;--tag:#20285a}
@media (prefers-color-scheme:dark){.auto .w{--bg:#141a3a;--ink:#f2ecdc;--mut:#b7bad0;--line:#2d3566;--gold:#e9cf8e;--good:#8fdcaa;--goodbg:#173a2b;--bad:#ffab9c;--badbg:#45211c;--tag:#20285a}}
.k{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--gold);font-weight:700;margin:0 0 2px;line-height:1.3}
.sd{margin:0 0 8px;color:var(--mut);font-size:13px}.top{display:flex;gap:10px;align-items:center;margin-bottom:8px}
.top svg{flex:none}.n{font-size:30px;line-height:1;font-weight:700}.lm{font-size:13px;color:var(--mut)}
.v{border-radius:8px;padding:5px 9px;margin:0 0 6px;font-size:13px}.v.good{background:var(--goodbg);color:var(--good)}.v.bad{background:var(--badbg);color:var(--bad)}
.v b{font-weight:700}.row{margin:0 0 4px;font-size:13px}.row span{color:var(--mut)}.f{font-weight:700;color:var(--gold);margin:0 0 6px;font-size:13px}
.hrs{display:flex;flex-wrap:wrap;gap:3px 4px;margin:2px 0 6px;padding:0;list-style:none}.hrs li{background:var(--tag);border-radius:6px;padding:1px 6px;font-size:12px}
a{color:inherit}.more{display:inline-block;font-weight:700;font-size:13px;color:var(--gold);margin:0 0 6px}
.ft{border-top:1px solid var(--line);padding-top:6px;font-size:11px;color:var(--mut);display:flex;justify-content:space-between;gap:8px}.ft a{color:var(--mut)}`;
  const js = `(function(){var D=${JSON.stringify(days).replace(/</g, "\\u003c")},M=${JSON.stringify(MONTHS)},W=${JSON.stringify(WEEKDAYS)};
var q=location.search,t=(q.match(/[?&]theme=(dark|light|auto)/)||[])[1]||"light";document.documentElement.className=t;
var n=new Date(),p=function(x){return(x<10?"0":"")+x},s=n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate()),e=function(x){return String(x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var x=null;for(var i=0;i<D.length;i++)if(D[i].d===s){x=D[i];break}var el=document.getElementById("w");if(!x)return;
function moon(d){var P=((d-1)/29.53)%1,k=(1-Math.cos(2*Math.PI*P))/2,rx=Math.max(.01,22*Math.abs(1-2*k)),w=P<.5,sl=w?1:0,st=(k>.5)===w?1:0;return'<svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#1a2148"/><path d="M26 4A22 22 0 0 '+sl+' 26 48A'+rx+' 22 0 0 '+st+' 26 4Z" fill="#f1dca6"/><circle cx="26" cy="26" r="22" fill="none" stroke="rgba(233,207,142,.6)"/></svg>'}
var dt=new Date(n.getFullYear(),n.getMonth(),n.getDate());
el.innerHTML='<h1 class="k">Chinese calendar today</h1><p class="sd">'+W[dt.getDay()]+", "+M[dt.getMonth()]+" "+dt.getDate()+", "+dt.getFullYear()+'</p><div class="top">'+moon(x.ld)+'<div><div class="n">'+x.ld+'</div><div class="lm">'+e(x.lm)+" · "+e(x.y)+'</div></div></div>'+(x.f?'<p class="f">'+e(x.f)+"</p>":"")+'<p class="v '+(x.g?"good":"bad")+'"><b>'+(x.g?"Auspicious day":"Inauspicious day")+"</b> · "+(x.g?"Yellow":"Black")+" Path ("+e(x.sp)+')</p><p class="row"><span>Day</span> '+e(x.dp)+' · <span>Officer</span> '+e(x.of)+' · <span>Clashes with</span> '+e(x.c)+'</p><p class="row"><span>Lucky hours</span></p><ul class="hrs">'+x.h.map(function(h){return"<li>"+e(h)+"</li>"}).join("")+'</ul><a class="more" href="'+e(x.u)+'" target="_blank" rel="noopener">Full almanac for today →</a>'+'<div class="ft"><span>Lunar dates: China (UTC+8)</span><a href="${abs("")}" target="_blank" rel="noopener">Lucky Almanac</a></div>'})();`;
  const fallback = `<h1 class="k">Chinese calendar today</h1><p class="row">See today's lunar date, lucky hours and almanac on <a href="${abs("calendar/")}" target="_blank" rel="noopener">Lucky Almanac</a>.</p>`;
  write(EMBED_PATH, `<!DOCTYPE html>
<html lang="en" class="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chinese Calendar Today – ${esc(NAME)} widget</title><meta name="description" content="Today's Chinese lunar date, Yellow or Black Path day and lucky hours: a free widget from ${esc(NAME)}."><meta name="robots" content="noindex,follow"><link rel="canonical" href="${abs(WIDGET_PATH)}">
<style>${css}</style></head><body><main class="w" id="w">${fallback}</main><script>${js}</script></body></html>`, { noindex: true });

  const code = (theme) => `<iframe src="${abs(EMBED_PATH)}${theme === "light" ? "" : `?theme=${theme}`}" title="Chinese calendar today" width="100%" height="420" style="max-width:420px;border:0" loading="lazy"></iframe>\n<p style="font-size:13px;margin:4px 0 0">Chinese calendar by <a href="${abs("")}">Lucky Almanac</a></p>`;
  const faq = [
    ["Is the widget free?", "Yes. It is free for personal blogs, community and temple websites, schools, restaurants and businesses. There is no sign-up and no key."],
    ["Does it update by itself?", "Yes. Each visitor sees their own local date, and the almanac data is refreshed every day, so you never need to change the code."],
    ["Does it track my visitors or show ads?", "No. The widget sets no cookies, loads no ads and no analytics, and sends nothing about your visitors anywhere. It is one small page with its own styles."],
    ["Which lunar calendar does it use?", "The Chinese calendar, calculated for China Standard Time (UTC+8), the standard most Chinese calendars and almanacs follow. Our methodology page explains the rules."],
    ["Do I have to keep the credit link?", "No, the line under the widget is optional. If you keep it, thank you: it helps other people find the calendar."],
    ["Can I change the size or colors?", "Change the height and max-width in the code to fit your page. The widget works from about 260 pixels wide; below 320 pixels, raise the height to about 500. Choose light, dark or automatic colors above; automatic follows the visitor's device setting."],
  ];
  const body = `
<div class="two eq">
<section class="card"><h2>Preview</h2><div id="wg-prev" style="max-width:420px"><iframe src="${u(EMBED_PATH)}" title="Chinese calendar today (preview)" width="100%" height="420" style="border:0;display:block"></iframe></div></section>
<section class="card"><h2>Get the code</h2>
<fieldset class="wg-opts"><legend>Colors</legend>${[["light", "Light"], ["dark", "Dark"], ["auto", "Match the visitor's device"]].map(([v, t], i) => `<label><input type="radio" name="wg-theme" value="${v}"${i ? "" : " checked"}> ${t}</label>`).join(" ")}</fieldset>
<label for="wg-code"><b>Paste this HTML where the widget should appear:</b></label>
<textarea id="wg-code" readonly rows="7" style="width:100%;font:13px/1.4 ui-monospace,Menlo,Consolas,monospace;margin:6px 0">${esc(code("light"))}</textarea>
<p><button class="btn gold" type="button" id="wg-copy">Copy code</button> <span id="wg-msg" class="small muted" role="status"></span></p>
<p class="small muted">WordPress: add a "Custom HTML" block. Squarespace: a "Code" block. Wix: "Embed code" → "Embed HTML". Blogger: Layout → Add a gadget → "HTML/JavaScript". Shopify and Ghost: an HTML or custom-code section.</p>
</section></div>
<section class="card"><h2>What the widget shows</h2>
<ul><li>Today's <b>lunar date</b> and month, the zodiac year, and the Moon's phase.</li><li>Whether the day is a <b>Yellow Path (auspicious)</b> or <b>Black Path</b> day, with its day spirit.</li><li>The day pillar, the day officer and the zodiac sign the day clashes with.</li><li>The six <b>lucky double hours</b> in local clock time.</li><li>Festivals such as Chinese New Year, the Lantern Festival and the Mid-Autumn Festival on the day itself.</li><li>A link to the <a href="${u("calendar/")}">full almanac page</a> for the day.</li></ul>
<p>It suits blogs and sites about Chinese culture, feng shui, martial arts, tea, Asian food, community groups and anyone who plans events by the lunar calendar. The calculations follow the methods described in <a href="${u("methodology/")}">How we calculate</a>.</p></section>
<section class="card"><h2>Questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</section>
<script>(function(){var C=${JSON.stringify({ light: code("light"), dark: code("dark"), auto: code("auto") }).replace(/</g, "\\u003c")},P=${JSON.stringify(u(EMBED_PATH))},t=document.getElementById("wg-code"),f=document.getElementById("wg-prev").querySelector("iframe"),m=document.getElementById("wg-msg");
document.querySelectorAll('input[name="wg-theme"]').forEach(function(r){r.addEventListener("change",function(){t.value=C[r.value];f.src=P+(r.value==="light"?"":"?theme="+r.value);m.textContent=""})});
document.getElementById("wg-copy").addEventListener("click",function(){t.select();var ok=function(){m.textContent="Copied. Paste it into your page's HTML."};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t.value).then(ok,function(){document.execCommand("copy");ok()});else{document.execCommand("copy");ok()}})})();</script>`;
  page({ p: WIDGET_PATH, title: "Free Chinese Calendar Widget for Your Website", h1: "Free Chinese calendar widget for your website",
    desc: "Add today's Chinese lunar date, Yellow or Black Path day and lucky hours to your blog or website. Free, no sign-up, no cookies or ads; updates daily. Copy and paste.",
    lead: "Show your visitors today's lunar date, whether the day is auspicious and its lucky hours. Free, no sign-up, no cookies, and it updates by itself.",
    crumbs: [["chinese-calendar/", "Calendar"]], body,
    schema: [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] });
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
  // Short addresses people guess or copy from drafts: /articles/ is the blog, /zi-wei/ the Zi Wei Dou Shu chart.
  r.push(["articles", "blog/"], ["articles/", "blog/"], ["articles/*", "blog/:splat"], ["zi-wei", "zi-wei-dou-shu/"], ["zi-wei/", "zi-wei-dou-shu/"], ["zi-wei/*", "zi-wei-dou-shu/:splat"]);
  // Folders that hold pages but have no page of their own: send visitors who trim an address to the nearest index.
  for (const [from, to] of [["chinese-horoscope", horoPath(null)], ["zi-wei-dou-shu/palaces", "zi-wei-dou-shu/guide/"], ["zi-wei-dou-shu/stars", "zi-wei-dou-shu/guide/"], ["blog/page", "blog/"]]) r.push([`${from}/`, to], [from, to]);
  // Compatibility pages use the zodiac order (rat-and-dragon); the reverse order (dragon-and-rat) redirects there.
  // Both with and without the final slash, because Cloudflare matches redirect paths exactly.
  for (let a = 0; a < 12; a++) for (let b = 0; b < a; b++) { const from = `chinese-zodiac-compatibility/${L.ANIMALS[a].slug}-and-${L.ANIMALS[b].slug}`; r.push([`${from}/`, pairPath(a, b)], [from, pairPath(a, b)]); }
  return r;
}
const REDIRECTS = [];
const REF_WARNINGS = [];

function siteFiles() {
  // Cloudflare Pages: permanent (301) redirects. GitHub Pages ignores this file; the 404 page redirects there instead.
  fs.writeFileSync(path.join(OUT, "_redirects"), REDIRECTS.map(([a, b]) => `${BASE}${a} ${BASE}${b} 301`).join("\n") + "\n");
  // Cloudflare Pages: every deployment also answers on <project>.pages.dev and <hash>.<project>.pages.dev.
  // Those copies are kept out of search results; the real domain is unaffected (pattern from Cloudflare's docs).
  fs.writeFileSync(path.join(OUT, "_headers"), [
    "# Keep pages.dev deployment and preview addresses out of search results.",
    "https://:project.pages.dev/*", "  X-Robots-Tag: noindex", "",
    "https://:version.:project.pages.dev/*", "  X-Robots-Tag: noindex", "",
    "# Calendar files: served as calendar data (Apple Calendar and Outlook open them), not shown in search results.",
    "/calendar-files/*", "  Content-Type: text/calendar; charset=utf-8", "  X-Robots-Tag: noindex", "",
    "/build.txt", "  X-Robots-Tag: noindex", "  Cache-Control: no-store", "",
    "# The calendar widget other websites show in an iframe: never in search results; browsers re-check it every hour.",
    "/embed/*", "  X-Robots-Tag: noindex", "  Cache-Control: public, max-age=3600", "",
    "# Scripts, styles, fonts and article pictures are linked with ?v=<content hash>, so a changed file gets a new address: browsers may keep them for a year.",
    "/assets/app.js", "  Cache-Control: public, max-age=31536000, immutable", "",
    "/assets/cal.js", "  Cache-Control: public, max-age=31536000, immutable", "",
    "/assets/p/*", "  Cache-Control: public, max-age=31536000, immutable", "",
    "/assets/site.css", "  Cache-Control: public, max-age=31536000, immutable", "",
    "/assets/fonts/*", "  Cache-Control: public, max-age=31536000, immutable", "",
    "/blog/images/*", "  Cache-Control: public, max-age=31536000, immutable", "",
    "# Icons keep their names when unchanged; a week, then the browser checks again.",
    "/assets/*.png", "  Cache-Control: public, max-age=604800", "",
    "/assets/*.svg", "  Cache-Control: public, max-age=604800", "",
  ].join("\n"));
  const xml = (urls) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((x) => `<url><loc>${esc(x.loc)}</loc>${x.lastmod ? `<lastmod>${esc(x.lastmod)}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`;
  // A sitemap file's own <lastmod> is the newest <lastmod> inside it (left out when none of its pages has one).
  const fileMod = {};
  const newest = (urls) => urls.reduce((b, x) => (x.lastmod && (!b || Date.parse(x.lastmod) > Date.parse(b)) ? x.lastmod : b), "");
  const names = [];
  // Preview builds are hidden from search engines, so they get no sitemap.
  if (!PREVIEW) for (const [k, urls] of Object.entries(sitemaps)) { for (let i = 0; i * 40000 < urls.length; i++) { const n = `sitemap-${k}${i ? "-" + (i + 1) : ""}.xml`; const part = urls.slice(i * 40000, (i + 1) * 40000); fs.writeFileSync(path.join(OUT, n), xml(part)); fileMod[n] = newest(part); names.push(n); } }
  if (!PREVIEW) fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${names.map((n) => `<sitemap><loc>${esc(abs(n))}</loc>${fileMod[n] ? `<lastmod>${esc(fileMod[n])}</lastmod>` : ""}</sitemap>`).join("\n")}\n</sitemapindex>\n`);
  // llms.txt (llmstxt.org): a short Markdown map of the site for AI assistants and agents: what the site is, its tools and its articles.
fs.writeFileSync(path.join(OUT, "llms.txt"), [
  `# ${NAME}`, "",
  `> Free Chinese lunar calendar and Chinese astrology site in English: today's lunar date, lucky days and hours from the traditional almanac (Tong Shu), lunar date conversion, Zi Wei Dou Shu and BaZi charts, zodiac compatibility, I Ching, tarot, moon phases and plain-English guides.`, "",
  `Dates follow the Chinese calendar (China Standard Time, UTC+8) by default, with Vietnamese (UTC+7) and Korean (UTC+9) options; the supported range is 1901–2099. Charts and readings are calculated in the visitor's browser. Methods and sources are explained on the "How we calculate" page. Content is for cultural interest and reflection only, not medical, financial or legal advice.`, "",
  ...FOOT.flatMap(([g, items]) => [`## ${g}`, "", ...items.filter(([h]) => h !== "blog/").map(([h, t]) => `- [${t}](${abs(h)})${PAGE_DESC.get(h) ? `: ${PAGE_DESC.get(h)}` : ""}`), ""]),
  "## Articles", "", `- [All articles](${abs("blog/")}): ${PAGE_DESC.get("blog/") || "Guides to the lunar calendar and Chinese astrology."}`,
  ...BLOG.published.map((P) => `- [${P.title}](${abs(`blog/${P.slug}/`)}): ${P.description}`), "",
  "## Optional", "", `- [Sitemap](${abs("sitemap.xml")}): every indexable page, including one page per day of 2024–2030, each zodiac year, tarot card and hexagram.`, "",
].join("\n"));
fs.writeFileSync(path.join(OUT, "robots.txt"), PREVIEW ? `# Preview build: pages carry "noindex" so only the final domain gets indexed.\nUser-agent: *\nAllow: /\n` : `User-agent: *\nAllow: /\n\nSitemap: ${abs("sitemap.xml")}\n`);
  fs.writeFileSync(path.join(OUT, "manifest.webmanifest"), JSON.stringify({ name: `${NAME} – ${TAGLINE}`, short_name: NAME, lang: "en", start_url: u(), scope: u(), display: "standalone", background_color: "#f7f2e8", theme_color: "#0e1330", icons: [{ src: u("assets/icon-192.png"), sizes: "192x192", type: "image/png" }, { src: u("assets/icon-512.png"), sizes: "512x512", type: "image/png" }] }, null, 2));
  // IndexNow key file (see scripts/indexnow.mjs): search engines read it to check that a list of changed pages comes from this site.
  if (!PREVIEW && /^[a-zA-Z0-9-]{8,128}$/.test(String(cfg.indexNowKey || ""))) fs.writeFileSync(path.join(OUT, `${cfg.indexNowKey}.txt`), String(cfg.indexNowKey));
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
for (const f of new Set(BLOG.published.flatMap((p) => p.images))) for (const rel of [f, ...(hasWebp(f) ? WEBP_W.map((w) => webpRel(f, w)) : [])]) { const to = path.join(OUT, "blog", "images", rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(IMG_DIR, rel), to); }
REDIRECTS.push(...redirectRules());
toolPages();
indexPages();
page404();
widgetPages();
for (let y = Y0; y <= Y1; y++) { yearPage(y); for (let m = 1; m <= 12; m++) { monthPage(y, m); for (let d = 1; d <= dim(y, m); d++) dayPage(y, m, d); } }
for (const a of L.ACTIVITIES) for (const [y, m] of monthsLD()) luckyPage(a.id, y, m);
for (const a of L.ACTIVITIES) for (const y of ldYears()) luckyYearPage(a.id, y);
for (let y = AGE0; y <= AGE1; y++) zodiacYearPage(y);
L.ANIMALS.forEach((_, i) => animalPage(i));
for (let a = 0; a < 12; a++) for (let b = a; b < 12; b++) pairPage(a, b);
moonIndex();
for (let y = MOON0; y <= MOON1; y++) moonYearPage(y);
for (let y = NY0; y <= NY1; y++) newYearPage(y);
for (let n = 1; n <= 64; n++) hexPage(n);
L.TAROT.forEach(cardPage);
STARS.forEach(starPage);
PAL.forEach(palacePage);
L.SIGNS.forEach(signPage);
NUMS.forEach(numPage);
buildReference({ page, u, abs, esc, fmtLong, fmtShort, WEEKDAYS, isoLink, animalLink, yearInfo, newYear, zyLink, nyLink, tblRegion, NAME, CAL, AGE0, AGE1, NY0, NY1, Y0, Y1,
  TODAY: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), publishedSlugs: new Set(BLOG.published.map((P) => P.slug)),
  allSlugs: new Set([...BLOG.published, ...BLOG.scheduled].map((P) => P.slug)), warn: (w) => REF_WARNINGS.push(w) });
buildGuides({ page, u, abs, esc, fmtLong, fmtShort, WEEKDAYS, isoLink, animalLink, yearInfo, newYear, zyLink, nyLink, tblRegion, NAME, CAL, AGE0, AGE1, NY0, NY1, Y0, Y1,
  TODAY: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), publishedSlugs: new Set(BLOG.published.map((P) => P.slug)),
  allSlugs: new Set([...BLOG.published, ...BLOG.scheduled].map((P) => P.slug)), warn: (w) => REF_WARNINGS.push(w) });
blogPages();
siteFiles();
// ---------- Checks after the build ----------
// Errors stop the build (Cloudflare then keeps the previous version online); warnings are only printed.
function postBuildChecks() {
  const errors = [], warnings = [...new Set(REF_WARNINGS)];
  const fileOf = (p) => path.join(OUT, p === "" || p.endsWith("/") ? p + "index.html" : p);
  const exists = (p) => fs.existsSync(fileOf(p));
  for (const t of TOOLS) if (!exists(t.path)) errors.push(`tool page missing: /${t.path}`);
  for (const [from, to] of REDIRECTS) {
    if (!to.includes(":splat") && !exists(to)) errors.push(`redirect /${from} → /${to}: the target page does not exist`);
    if (!from.includes("*") && from.endsWith("/") && exists(from)) errors.push(`redirect /${from}: a real page has the same address, so the redirect would never run`);
  }
  for (const { f, dates } of ICS_LOG) {
    const got = [...fs.readFileSync(path.join(OUT, f), "utf8").matchAll(/DTSTART;VALUE=DATE:(\d{8})/g)].map((m) => `${m[1].slice(0, 4)}-${m[1].slice(4, 6)}-${m[1].slice(6)}`);
    if (got.join() !== dates.join()) errors.push(`${f}: the calendar file does not match the days on its page`);
  }
  for (const P of BLOG.published) for (const m of P.body.matchAll(/\]\((\/[^)\s#?]*)/g)) {
    if (scheduledTarget(m[1])) continue; // shown as plain text until that post is published (warned about below if it invites the reader)
    const h = m[1].slice(1); if (!exists(h === "" || h.endsWith("/") || /\.[a-z0-9]+$/i.test(h) ? h : h + "/")) warnings.push(`${P.file}: link ${m[1]} leads to no page`);
  }
  // A sentence that sends the reader to an article that is not live yet ("see …", "our guide to …") would show as plain
  // text with no link: it belongs in {{double braces}}, so it stays hidden until that article is published.
  for (const P of BLOG.published) for (const s of P.body.split(/(?<=[.!?])\s+|\n/)) {
    const dead = [...s.matchAll(/\]\((\/blog\/[a-z0-9-]+\/?)\)/g)].map((m) => m[1]).filter(scheduledTarget);
    if (dead.length && /\b(see|read|guide|explains?|learn|compare|lists?|covers?|ranked|more (on|in|about))\b/i.test(s.replace(/\[[^\]]*\]\([^)]*\)/g, (l) => l.replace(/\(.*$/, "")))) warnings.push(`${P.file}: "${s.slice(0, 70)}…" points to ${dead.join(", ")}, which is not published yet; put the sentence in {{ }}`);
  }
  // Scheduled posts too: a link to an article that does not exist at all (a typo in the slug).
  const allSlugs = new Set([...BLOG.published, ...BLOG.scheduled].map((P) => P.slug));
  for (const P of BLOG.scheduled) for (const m of P.body.matchAll(/\]\(\/blog\/([^)\s#?/]+)\/?\)/g)) if (!allSlugs.has(m[1])) warnings.push(`${P.file}: link /blog/${m[1]}/ names no article`);
  const home = fs.readFileSync(fileOf(""), "utf8");
  if (PREVIEW && (!home.includes('content="noindex') || fs.existsSync(path.join(OUT, "sitemap.xml")))) errors.push("preview build is not hidden from search engines");
  if (!PREVIEW && home.includes('content="noindex')) errors.push("production home page is marked noindex");
  return { errors, warnings };
}
const CHECK = postBuildChecks();
if (CHECK.warnings.length) console.warn("Check warnings:\n  " + CHECK.warnings.join("\n  "));
if (CHECK.errors.length) { console.error("Build checks failed:\n  " + CHECK.errors.join("\n  ")); process.exit(1); }
// Which version is online: open /build.txt on the live site (commit, branch and build time).
fs.writeFileSync(path.join(OUT, "build.txt"), [`${NAME} build`, `Built: ${new Date().toISOString()}`, `Commit: ${process.env.CF_PAGES_COMMIT_SHA || "(local build)"}`, `Branch: ${process.env.CF_PAGES_BRANCH || "(local build)"}`, `Pages: ${pageCount}`, `Preview: ${PREVIEW ? "yes (noindex)" : "no"}`, ""].join("\n"));
let files = 0; (function count(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? count(path.join(d, e.name)) : files++; })(OUT);
console.log(`Blog: ${BLOG.published.length} published, ${BLOG.drafts} draft(s), ${BLOG.scheduled.length} scheduled${BLOG.scheduled[0] ? ` (next: ${BLOG.scheduled[0].file} at ${BLOG.scheduled[0].publishedAt})` : ""}.`);
console.log(`Built ${pageCount} pages (${files} files) in ${((Date.now() - t0) / 1000).toFixed(1)} s · ${SITE} · base ${BASE}${PREVIEW ? " · PREVIEW (noindex)" : ""}`);
if (files > 20000) console.warn(`WARNING: ${files} files is over the 20,000-file limit of Cloudflare Pages (free plan).`);
else if (files > 18500) console.warn(`Note: ${files} files, close to the 20,000-file limit of Cloudflare Pages (free plan).`);
