// Reference pages: the ten Day Masters, the Ten Gods, the 60 Jiazi pillars, the 24 solar terms, the 12 Chinese
// hours, Kua numbers, lunar festivals by year and the Chinese horoscope 2027.
// Every date, pillar and table is calculated with the same libraries as the rest of the site; the prose comes from
// scripts/reference-text.mjs. Called once by scripts/generate.mjs with its page helpers (see buildReference).
import * as L from "./lib.mjs";
import { relations, pairPath } from "./compat.mjs";
import { DM_TEXT, GOD_TEXT, NAYIN_TEXT, TERM_TEXT, HOUR_TEXT, KUA_TEXT, KUA_DIRS, FESTIVAL_TEXT, TERM_FESTIVALS, HOROSCOPE_2027 } from "./reference-text.mjs";

const S = L.STEMS, SH = L.STEMS_HAN, SE = L.STEM_ELEMENT, B = L.BRANCHES, BH = L.BRANCHES_HAN, A = L.ANIMALS;
const mod = (n, m) => ((n % m) + m) % m;
const lc = (s) => s.toLowerCase();
const slugify = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pol = (i) => (i % 2 ? "Yin" : "Yang");

// ---------- BaZi tables (the same rules as the BaZi calculator's library, @nhatnguyet/bat-tu) ----------
// Hidden stems of each branch: main qi, middle qi, residual qi (stem indexes).
const HIDDEN = [[9], [5, 7, 9], [0, 2, 4], [1], [4, 9, 1], [2, 6, 4], [3, 5], [5, 1, 3], [6, 8, 4], [7], [4, 3, 7], [8, 0]];
const QI_ROLE = ["main qi", "middle qi", "residual qi"];
// Prosperity (Lu) branch of each stem; the Growth stage starts three branches before it (yang stems, counting
// forward) or after it (yin stems, counting backward).
const LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const STAGES = [["Growth", "长生", "a new start, full of potential"], ["Bathing", "沐浴", "youthful and exposed, attractive but unsteady"], ["Youth", "冠带", "growing up and gaining confidence"],
  ["Prime", "临官", "established and capable: the stem's prosperity (Lu) position"], ["Peak", "帝旺", "at full strength, forceful and at risk of excess"], ["Decline", "衰", "past its peak, experienced and calmer"],
  ["Illness", "病", "weakened and sensitive"], ["Death", "死", "still and inactive"], ["Tomb", "墓", "stored away: resources kept in reserve"], ["Extinction", "绝", "cut off, the low point before renewal"],
  ["Conception", "胎", "the seed of a new cycle"], ["Nurture", "养", "protected and preparing to be born"]];
const stageOf = (s, b) => { const start = s % 2 === 0 ? mod(LU[s] - 3, 12) : mod(LU[s] + 3, 12); return STAGES[s % 2 === 0 ? mod(b - start, 12) : mod(start - b, 12)]; };
const NOBLE = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]];
const WEN_CHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
// Peach Blossom and Travelling Horse by the trine of a branch (Water, Metal, Fire, Wood trines).
const trineOf = (b) => [[8, 0, 4], [5, 9, 1], [2, 6, 10], [11, 3, 7]].findIndex((g) => g.includes(b));
const PEACH = [9, 6, 3, 0], HORSE = [2, 11, 8, 5];
const COMBO_EL = ["Earth", "Metal", "Water", "Wood", "Fire"];
const SEASON = { Wood: "spring: the Tiger and Rabbit months, about February 4 to May 5", Fire: "summer: the Snake and Horse months, about May 6 to July 6", Earth: "the last month of each season: the Dragon, Goat, Dog and Ox months", Metal: "autumn: the Monkey and Rooster months, about August 8 to October 7", Water: "winter: the Pig and Rat months, about November 7 to January 5" };

/** Ten God of stem o for Day Master stem d (indexes). */
export function tenGod(d, o) {
  const e = SE[d], x = SE[o], same = d % 2 === o % 2;
  if (e === x) return same ? "Friend" : "Rob Wealth";
  if (L.GENERATES[e] === x) return same ? "Eating God" : "Hurting Officer";
  if (L.CONTROLS[e] === x) return same ? "Indirect Wealth" : "Direct Wealth";
  if (L.CONTROLS[x] === e) return same ? "Seven Killings" : "Direct Officer";
  return same ? "Indirect Resource" : "Direct Resource";
}
const GODS = ["Friend", "Rob Wealth", "Eating God", "Hurting Officer", "Indirect Wealth", "Direct Wealth", "Seven Killings", "Direct Officer", "Indirect Resource", "Direct Resource"];
const GOD_GROUP = { Friend: "Companion (比劫)", "Rob Wealth": "Companion (比劫)", "Eating God": "Output (食伤)", "Hurting Officer": "Output (食伤)", "Indirect Wealth": "Wealth (财)", "Direct Wealth": "Wealth (财)", "Seven Killings": "Power (官杀)", "Direct Officer": "Power (官杀)", "Indirect Resource": "Resource (印)", "Direct Resource": "Resource (印)" };
const pillarIdx = (s, b) => mod(6 * s - 5 * b, 60);
const pillarOf = (i) => ({ i, s: i % 10, b: i % 12, label: `${S[i % 10]} ${B[i % 12]}`, han: SH[i % 10] + BH[i % 12] });

// ---------- Paths (exported: generate.mjs links day pages to them) ----------
export const dmPath = (s) => `bazi/day-master/${lc(S[s])}-${lc(SE[s])}/`;
export const godPath = (g) => `bazi/ten-gods/${slugify(g)}/`;
export const pillarPath = (i) => `bazi/pillars/${lc(S[i % 10])}-${lc(B[i % 12])}/`;
/** "Bing Chen" → its pillar page, or null for anything else. */
export const pillarPathByLabel = (label) => { const [st, br] = String(label).split(" "), s = S.indexOf(st), b = B.indexOf(br); return s >= 0 && b >= 0 && s % 2 === b % 2 ? pillarPath(pillarIdx(s, b)) : null; };
export const termPath = (name) => `solar-terms/${slugify(name)}/`;
export const hourPath = (bi) => `chinese-hours/${A[bi].slug}-hour/`;
export const hourPathByAnimal = (name) => { const i = A.findIndex((a) => a.name === name); return i >= 0 ? hourPath(i) : null; };
export const kuaPath = (n) => `kua-number/${n}/`;
export const festPath = (f, y) => `festivals/${f.slug}/${y ? `${y}/` : ""}`;
/** Festival page for a lunar date key such as "15/8", or null (New Year has its own section). */
export const festHubByKey = (k) => { const f = FESTIVAL_TEXT.find((x) => x.key === k); return f ? festPath(f) : null; };
export const HORO_Y = 2027;
export const horoPath = (bi) => `chinese-horoscope/${HORO_Y}/${bi == null ? "" : `${A[bi].slug}/`}`;
// Links shown in the footer of every page.
export const FOOT_CALENDAR = [["festivals/", "Chinese festivals"], ["solar-terms/", "24 solar terms"], ["chinese-hours/", "12 Chinese hours"]];
export const FOOT_ASTRO = [["chinese-horoscope/2027/", "Chinese horoscope 2027"], ["bazi/day-master/", "BaZi Day Masters"], ["bazi/ten-gods/", "BaZi Ten Gods"], ["bazi/pillars/", "60 Jiazi pillars"], ["kua-number/", "Kua number calculator"]];

// Solar terms in the order of the Chinese year, from Start of Spring.
const TERM_ORDER = [315, 330, 345, 0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210, 225, 240, 255, 270, 285, 300];
// Branch of the month a jie term starts (Start of Spring → Tiger month).
const jieBranch = (lon) => mod(2 + Math.round(mod(lon - 315, 360) / 30), 12);

export function buildReference(ctx) {
  const { page, u, abs, esc, fmtLong, fmtShort, WEEKDAYS, isoLink, animalLink, yearInfo, newYear, zyLink, nyLink, tblRegion, publishedSlugs, allSlugs, warn, NAME, CAL, AGE0, AGE1, NY0, NY1, Y0, Y1, TODAY } = ctx;
  const wd = (iso) => WEEKDAYS[L.weekday(iso)];
  const wdShort = (iso) => wd(iso).slice(0, 3);
  const dateCell = (iso) => isoLink(iso, `${wdShort(iso)}, ${fmtShort(iso)}`);
  // A link to an article, or null while it is not published yet (a typo in the slug is reported).
  const post = (slug, text) => { if (!allSlugs.has(slug)) warn(`reference pages: no article with the slug ${slug}`); return publishedSlugs.has(slug) ? `<a href="${u(`blog/${slug}/`)}">${text}</a>` : null; };
  const postSentence = (items) => { const xs = items.map(([s, t]) => post(s, t)).filter(Boolean); return xs.length ? `<p class="small">Read more: ${xs.join(" · ")}${/[?.]<\/a>$/.test(xs.at(-1)) ? "" : "."}</p>` : ""; };
  const pLink = (i, text) => `<a href="${u(pillarPath(i))}">${text ?? pillarOf(i).label}</a>`;
  const dmLink = (s, text) => `<a href="${u(dmPath(s))}">${text ?? `${S[s]} ${SE[s]}`}</a>`;
  const godLink = (g, text) => `<a href="${u(godPath(g))}">${text ?? g}</a>`;
  const termLink = (name, text) => `<a href="${u(termPath(name))}">${text ?? name}</a>`;
  const hourLink = (bi, text) => `<a href="${u(hourPath(bi))}">${text ?? `${A[bi].name} hour`}</a>`;
  const hourRange = (bi) => { const h = mod(bi * 2 - 1, 24); return `${String(h).padStart(2, "0")}:00–${String((h + 1) % 24).padStart(2, "0")}:59`; };
  const ampm = (bi) => A[bi].hours;
  const termsOf = (y) => L.AL.solarTerms(y, { lang: "en", country: "CN" });
  const termOn = (y, lon) => termsOf(y).find((t) => t.longitude === lon);
  const utcOf = (t) => { const d = new Date(Date.parse(`${t.date}T${t.time}:00Z`) - 8 * 3600e3); return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) }; };
  const nextTerm = (lon) => { for (let y = +TODAY.slice(0, 4); y <= +TODAY.slice(0, 4) + 1; y++) { const t = termOn(y, lon); if (t.date >= TODAY) return t; } return termOn(+TODAY.slice(0, 4) + 1, lon); };
  const TODAY_PILLAR = pillarIdx(S.indexOf(L.dayInfo(TODAY).dp.stem), B.indexOf(L.dayInfo(TODAY).dp.branch));
  const TERM_NAME = Object.fromEntries(termsOf(2027).map((t) => [t.longitude, t.name]));
  const yearsOfPillar = (i, from = 1900, to = 2100) => { const out = []; for (let y = from; y <= to; y++) if (mod(y - 4, 60) === i) out.push(y); return out; };
  const yearLink = (y) => (y >= AGE0 && y <= AGE1 ? zyLink(y, String(y)) : y >= NY0 && y <= NY1 ? nyLink(y, String(y)) : String(y));
  // Solar (BaZi) months of a year: from Start of Spring of y to Start of Spring of y + 1.
  const solarMonths = (y) => {
    const jie = [...termsOf(y), ...termsOf(y + 1)].filter((t) => t.kind === "jie" && t.date >= termOn(y, 315).date && t.date <= termOn(y + 1, 315).date);
    const ys = mod(y - 4, 10), first = mod(ys * 2 + 2, 10);
    return jie.slice(0, 12).map((t, k) => ({ bi: jieBranch(t.longitude), start: t.date, end: L.addDays(jie[k + 1].date, -1), pillar: pillarIdx(mod(first + k, 10), jieBranch(t.longitude)), term: t }));
  };
  const nayinOf = (i) => { const F = yearInfo(1984 + i); return { name: F.naYin, element: F.naYinElement }; };
  const elRel = (from, to) => from === to ? "same" : L.GENERATES[from] === to ? "feeds" : L.CONTROLS[from] === to ? "controls" : L.GENERATES[to] === from ? "fed" : "controlled";
  const andList = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs.join(""));
  const pager = (prev, mid, next) => `<nav class="pager"><span>${prev || ""}</span>${mid}<span>${next || ""}</span></nav>`;

  // ================= Day Masters =================
  function dayMasterPage(s) {
    const T = DM_TEXT[S[s]], el = SE[s], combo = (s + 5) % 10, clash = s < 4 ? s + 6 : s >= 6 ? s - 6 : -1;
    const res = Object.keys(L.GENERATES).find((k) => L.GENERATES[k] === el), out = L.GENERATES[el], wealth = L.CONTROLS[el], power = Object.keys(L.CONTROLS).find((k) => L.CONTROLS[k] === el);
    const days = Array.from({ length: 6 }, (_, k) => pillarIdx(s, mod(s + 2 * k, 12))).sort((a, b) => a - b);
    const ratStem = mod((s % 5) * 2, 10);
    const body = `
<div class="facts"><div><span>Element</span><b>${pol(s)} ${el}</b></div><div><span>Chinese</span><b class="han">${T.han}</b></div><div><span>Image</span><b>${esc(T.image)}</b></div><div><span>Prosperity branch</span><b>${B[LU[s]]} (${A[LU[s]].name})</b></div><div><span>Heavenly Noble</span><b>${NOBLE[s].map((b) => A[b].name).join(", ")}</b></div></div>
<p>Your Day Master is the heavenly stem of the day you were born: the character that stands for you in a <a href="${u("bazi/")}">BaZi (Four Pillars) chart</a>. A ${S[s]} Day Master is ${pol(s).toLowerCase()} ${el.toLowerCase()}, pictured as ${esc(T.image)}. ${esc(L.DAY_MASTER[S[s]])}</p>
<section class="card"><h2>${S[s]} ${el} personality</h2><p>${esc(T.more)}</p><h3>Work and money</h3><p>${esc(T.work)}</p><h3>Love and relationships</h3><p>${esc(T.love)}</p></section>
<section class="card"><h2>What strengthens a ${S[s]} Day Master</h2><p>${esc(T.balance)}</p>
<ul><li><b>Support (Resource):</b> ${res}, the element that produces ${el}.</li><li><b>Companions:</b> ${el} itself, the stems ${S[s]} and ${S[s % 2 ? s - 1 : s + 1]}.</li><li><b>Output:</b> ${out}, the element ${el} produces: talent and expression.</li><li><b>Wealth:</b> ${wealth}, the element ${el} controls.</li><li><b>Power:</b> ${power}, the element that controls ${el}: career, discipline and pressure.</li></ul>
<p>${S[s]} is strongest when born in ${SEASON[el]}. Whether a chart needs more support or more outlet depends on the whole chart, not on the Day Master alone.</p></section>
<section class="card"><h2>The Ten Gods of a ${S[s]} Day Master</h2><p>Every other stem in the chart becomes one of the <a href="${u("bazi/ten-gods/")}">Ten Gods</a> by its element and polarity compared with ${S[s]}:</p>
${tblRegion(`Ten Gods for a ${S[s]} Day Master`, `<table class="tbl"><thead><tr><th scope="col">Stem</th><th scope="col">Element</th><th scope="col">Ten God</th></tr></thead><tbody>${S.map((x, o) => `<tr><td>${dmLink(o, `${x} ${SH[o]}`)}</td><td>${pol(o)} ${SE[o]}</td><td>${o === s ? "Friend (the Day Master's own stem)" : godLink(tenGod(s, o))}</td></tr>`).join("")}</tbody></table>`)}</section>
<section class="card"><h2>Combination and clash</h2><p><b>${S[s]} combines with ${S[combo]}</b> (${SH[s]}${SH[combo]}合), a pair that can transform into ${COMBO_EL[s % 5]}. In a chart, a combination binds the two stems: they cooperate, but the stem involved may also be 'tied up' and less free to act.</p>
<p>${clash >= 0 ? `<b>${S[s]} clashes with ${S[clash]}</b> (${SH[s]}${SH[clash]}冲): stems of the same polarity whose elements fight. A clash with the Day Master in a year or luck pillar is read as a time of change and pressure.` : `${S[s]} has no stem clash in the classical list of four pairs (Jia–Geng, Yi–Xin, Bing–Ren, Ding–Gui). Wu and Ji Earth sit in the center and are not counted in it.`}</p>
<p>The Heavenly Noble (天乙贵人), the star of helpful people, falls in the ${NOBLE[s].map((b) => `${A[b].name} (${B[b]})`).join(" and ")} for ${S[s]}; the Literary Star (文昌) falls in the ${A[WEN_CHANG[s]].name} (${B[WEN_CHANG[s]]}).</p></section>
<section class="card"><h2>The six ${S[s]} days</h2><p>${S[s]} is the stem of six of the 60 day pillars. The branch below it, the spouse palace, adds its own Ten God:</p>
<ul>${days.map((i) => { const P = pillarOf(i); return `<li>${pLink(i, `${P.label} (${P.han})`)}: sits on ${A[P.b].name} ${A[P.b].element}, whose main hidden stem ${S[HIDDEN[P.b][0]]} is the ${godLink(tenGod(s, HIDDEN[P.b][0]))}${HIDDEN[P.b][0] === s ? " (the same stem)" : ""}.</li>`; }).join("")}</ul></section>
<section class="card"><h2>Hour pillars on a ${S[s]} day</h2><p>The hour pillar depends on the day stem (the 'Five Rats' rule). On ${S[s]} and ${S[(s + 5) % 10]} days the Rat hour starts at ${S[ratStem]}:</p>
${tblRegion(`Hour pillars on ${S[s]} days`, `<table class="tbl"><thead><tr><th scope="col">Hour</th><th scope="col">Clock time</th><th scope="col">Pillar</th><th scope="col">Ten God of the hour stem</th></tr></thead><tbody>${A.map((a, bi) => { const hs = mod(ratStem + bi, 10), i = pillarIdx(hs, bi); return `<tr><td>${hourLink(bi, a.name)}</td><td>${hourRange(bi)}</td><td>${pLink(i)}</td><td>${tenGod(s, hs)}</td></tr>`; }).join("")}</tbody></table>`)}</section>
<p><a class="btn gold" href="${u("bazi/")}">Find your Day Master</a></p>
${postSentence([["what-is-bazi", "What is BaZi?"], ["how-to-read-a-bazi-chart", "How to read a BaZi chart"], ["five-elements-chinese-astrology", "The five elements"]])}
${pager(s > 0 ? dmLink(s - 1, `← ${S[s - 1]} ${SE[s - 1]}`) : "", `<a href="${u("bazi/day-master/")}">All 10 Day Masters</a>`, s < 9 ? dmLink(s + 1, `${S[s + 1]} ${SE[s + 1]} →`) : "")}`;
    page({ p: dmPath(s), title: `${S[s]} ${el} Day Master (${T.han}): Personality & BaZi Meaning`, h1: `${S[s]} ${el} Day Master (${T.han})`,
      desc: `The ${S[s]} ${el} Day Master in BaZi: ${pol(s).toLowerCase()} ${el.toLowerCase()}, ${T.image}. Personality, work, love, what strengthens it, its Ten Gods and hour pillars.`,
      lead: esc(L.DAY_MASTER[S[s]]), body, crumbs: [["bazi/", "BaZi"], ["bazi/day-master/", "Day Masters"]], crumbName: `${S[s]} ${el}` });
  }
  function dayMasterIndex() {
    const body = `<p>In BaZi (Four Pillars of Destiny), the <b>Day Master</b> (日主, also called the Day Stem or Self) is the heavenly stem of your day of birth. Everything else in the chart is read in relation to it: the other stems and the hidden stems of the branches become the <a href="${u("bazi/ten-gods/")}">Ten Gods</a>, and the balance of the five elements around it decides what helps and what drains it.</p>
<div class="zgrid">${S.map((x, s) => `<a class="zc" href="${u(dmPath(s))}"><b>${x} ${SE[s]} <span class="han">${SH[s]}</span></b><span>${pol(s)} ${SE[s]} · ${esc(DM_TEXT[x].image)}</span><small>${esc(L.DAY_MASTER[x].split(": ")[1] || "")}</small></a>`).join("")}</div>
<section class="card"><h2>How to find your Day Master</h2><p>You need your date of birth; the day pillar changes at 23:00 local time in classical BaZi, so a birth late in the evening can belong to the next day. The <a href="${u("bazi/")}">BaZi calculator</a> shows your Day Master at the center of the chart. The day pillar for every date from ${Y0} to ${Y1} is also shown on the <a href="${u("calendar/")}">calendar day pages</a>.</p>
<h3>Yang and yin stems</h3><p>Each element has a yang and a yin stem: the tall tree and the vine, the sun and the candle, the mountain and the field, the sword and the jewel, the ocean and the rain. Yang stems tend to be more direct and outward-facing, yin stems more adaptable and inward.</p></section>
${postSentence([["what-is-bazi", "What is BaZi?"], ["heavenly-stems-and-earthly-branches", "Heavenly stems and earthly branches"], ["how-to-read-a-bazi-chart", "How to read a BaZi chart"]])}`;
    page({ p: "bazi/day-master/", title: "The 10 BaZi Day Masters: Meaning of Your Day Stem", h1: "The 10 Day Masters of BaZi",
      desc: "The ten Day Masters of BaZi, from Jia Wood to Gui Water: what your day stem says about personality, work and love, and which elements support it.",
      lead: "Your day stem is the 'self' of a Four Pillars chart. Pick yours to read its personality and what balances it.", body, crumbs: [["bazi/", "BaZi"]] });
  }

  // ================= Ten Gods =================
  function godPage(g, k) {
    const T = GOD_TEXT[g], rel = L.TEN_GODS[g].split(": ")[0];
    const rows = S.map((x, d) => { const o = S.findIndex((_, j) => tenGod(d, j) === g); return `<tr><td>${dmLink(d)}</td><td>${o === d ? `${S[o]} ${SH[o]} (itself)` : `${S[o]} ${SH[o]}`}</td><td>${pol(o)} ${SE[o]}</td><td>${B.map((_, b) => b).filter((b) => HIDDEN[b][0] === o).map((b) => `${A[b].name} (${B[b]})`).join(", ")}</td></tr>`; }).join("");
    const body = `
<div class="facts"><div><span>Chinese</span><b class="han">${T.han}</b></div><div><span>Pinyin</span><b>${T.pinyin}</b></div><div><span>Group</span><b>${GOD_GROUP[g]}</b></div><div><span>Relation</span><b>${esc(rel)}</b></div></div>
<p><b>Also called:</b> ${esc(T.aka.split(", ").filter((x) => x !== g).join(", "))}. ${esc(T.more)}</p>
<div class="two"><section class="card"><h2>When it works well</h2><p>${esc(cap(T.good))}.</p></section><section class="card"><h2>When it is too strong</h2><p>${esc(cap(T.bad))}.</p></section></div>
<section class="card"><h2>Work and the ${g}</h2><p>${esc(T.work)}</p><h3>With the other Ten Gods</h3><p>${esc(T.pair)}</p></section>
<section class="card"><h2>The ${g} for each Day Master</h2><p>Which stem is the ${g} depends on your <a href="${u("bazi/day-master/")}">Day Master</a>. The last column lists the branches whose main hidden stem is that stem, where the ${g} sits hidden in a chart.</p>
${tblRegion(`The ${g} for each Day Master`, `<table class="tbl"><thead><tr><th scope="col">Day Master</th><th scope="col">${g} stem</th><th scope="col">Element</th><th scope="col">Main qi of</th></tr></thead><tbody>${rows}</tbody></table>`)}
<p class="small muted">A stem that appears in the chart is 'revealed' (透); one that only sits in a branch is hidden and weaker, unless the same stem is also revealed.</p></section>
<p><a class="btn gold" href="${u("bazi/")}">See the Ten Gods in your chart</a></p>
<p>All Ten Gods: ${GODS.map((x) => (x === g ? `<b>${x}</b>` : godLink(x))).join(" · ")}.</p>
${postSentence([["how-to-read-a-bazi-chart", "How to read a BaZi chart"], ["what-is-bazi", "What is BaZi?"]])}
${pager(k > 0 ? godLink(GODS[k - 1], `← ${GODS[k - 1]}`) : "", `<a href="${u("bazi/ten-gods/")}">All Ten Gods</a>`, k < 9 ? godLink(GODS[k + 1], `${GODS[k + 1]} →`) : "")}`;
    page({ p: godPath(g), title: `${g} (${T.han}) in BaZi: Ten Gods Meaning`, h1: `${g} (${T.han} ${T.pinyin})`,
      desc: `The ${g} (${T.han}) in BaZi: ${L.TEN_GODS[g].split(": ")[1].replace(/\.$/, "")}. Strengths, risks, careers and which stem it is for each Day Master.`,
      lead: esc(L.TEN_GODS[g]), body, crumbs: [["bazi/", "BaZi"], ["bazi/ten-gods/", "Ten Gods"]], crumbName: g });
  }
  function godIndex() {
    const pairs = [["Friend", "Rob Wealth", "same element as you"], ["Eating God", "Hurting Officer", "the element you produce"], ["Indirect Wealth", "Direct Wealth", "the element you control"], ["Seven Killings", "Direct Officer", "the element that controls you"], ["Indirect Resource", "Direct Resource", "the element that produces you"]];
    const body = `<p>The <b>Ten Gods</b> (十神, shí shén) are the ten relationships between your <a href="${u("bazi/day-master/")}">Day Master</a> and every other stem in a BaZi chart. Each one is decided by two questions: how is the other stem's element related to yours, and does it share your polarity (yin or yang)? Five relations times two polarities make ten.</p>
${tblRegion("The Ten Gods", `<table class="tbl"><thead><tr><th scope="col">Relation</th><th scope="col">Same polarity</th><th scope="col">Opposite polarity</th></tr></thead><tbody>${pairs.map(([a, b, r]) => `<tr><td>${r}</td><td>${godLink(a)} <span class="han">${GOD_TEXT[a].han}</span></td><td>${godLink(b)} <span class="han">${GOD_TEXT[b].han}</span></td></tr>`).join("")}</tbody></table>`)}
<div class="zgrid">${GODS.map((g) => `<a class="zc" href="${u(godPath(g))}"><b>${g} <span class="han">${GOD_TEXT[g].han}</span></b><span>${GOD_GROUP[g]}</span><small>${esc(L.TEN_GODS[g].split(": ")[1])}</small></a>`).join("")}</div>
<section class="card"><h2>Reading the Ten Gods</h2><p>No god is simply good or bad. Classical books treat the Direct Officer, Direct Wealth, Direct Resource and Eating God as gentler 'lucky' stars and the Seven Killings, Hurting Officer, Indirect Resource and Rob Wealth as forceful ones, but what matters is balance: a weak Day Master welcomes Resource and Companions, a strong one is put to good use by Output, Wealth and Power.</p>
<p>Example: for a ${dmLink(0)} Day Master, Geng Metal controls Wood with the same (yang) polarity, so Geng is the ${godLink("Seven Killings")}; Xin Metal, yin, is the ${godLink("Direct Officer")}.</p></section>
${postSentence([["how-to-read-a-bazi-chart", "How to read a BaZi chart"], ["five-elements-chinese-astrology", "The five elements"]])}`;
    page({ p: "bazi/ten-gods/", title: "The Ten Gods in BaZi (十神): Meanings & Chart", h1: "The Ten Gods of BaZi",
      desc: "The Ten Gods (十神) of BaZi explained: Friend, Rob Wealth, Eating God, Hurting Officer, Wealth, Officer, Seven Killings and Resource stars, with a chart.",
      lead: "Ten relationships between you and every other stem in your chart: how they are worked out and what each one means.", body, crumbs: [["bazi/", "BaZi"]] });
  }

  // ================= The 60 pillars =================
  const pillarName = (i) => { const P = pillarOf(i); return `${SE[P.s]} ${A[P.b].name}`; };
  function pillarPage(i) {
    const P = pillarOf(i), s = P.s, b = P.b, an = A[b], el = SE[s], N = nayinOf(i), st = stageOf(s, b), main = HIDDEN[b][0], g = tenGod(s, main);
    const x0 = i - (i % 10), voids = [mod(x0 % 12 + 10, 12), mod(x0 % 12 + 11, 12)];
    const rel = elRel(an.element, el), relText = {
      same: `${S[s]} ${el} sits on ${an.element} of its own kind, so the pillar is rooted and self-reliant: ${an.name} ${an.element} is the stem's own element.`,
      feeds: `The ${an.name}'s ${an.element} produces ${el}, so ${S[s]} sits on its own support: a well-nourished pillar.`,
      fed: `${S[s]} ${el} produces the ${an.name}'s ${an.element}, so the stem gives its energy downward: expressive and generous, but it can feel drained.`,
      controls: `The ${an.name}'s ${an.element} controls ${el}, so ${S[s]} sits under pressure: ambition and discipline, with a need for support.`,
      controlled: `${S[s]} ${el} controls the ${an.name}'s ${an.element}, so the stem sits on its wealth: practical, and inclined to take charge of what is around it.`,
    }[rel];
    const ys = yearsOfPillar(i), nextY = ys.find((y) => y > +TODAY.slice(0, 4));
    const first = L.addDays(TODAY, mod(i - TODAY_PILLAR, 60)), nextDays = [];
    for (let k = 0; k < 6; k++) { const d = L.addDays(first, 60 * k); if (+d.slice(0, 4) <= Y1) nextDays.push(d); }
    const months = []; for (let y = NY0; y <= NY1; y++) for (const M of solarMonths(y)) if (M.pillar === i) months.push({ y, ...M });
    const dayStems = [0, 1, 2, 3, 4].filter((ds) => mod((ds % 5) * 2 + b, 10) === s).flatMap((ds) => [ds, ds + 5]);
    const tkdc = []; for (let j = 0; j < 60; j++) { const Q = pillarOf(j); if ((Q.b - b + 12) % 12 === 6 && (L.CONTROLS[SE[Q.s]] === el || L.CONTROLS[el] === SE[Q.s])) tkdc.push(j); }
    const combo = pillarIdx((s + 5) % 10, L.SIX_HARMONY[b]);
    const tr = trineOf(b), ys5 = mod(s - 2 - mod(b - 2, 12), 10) / 2; // year stems whose month of this branch is this pillar
    const body = `
<div class="facts"><div><span>Cycle number</span><b>${i + 1} of 60</b></div><div><span>Stem</span><b>${dmLink(s, `${S[s]} ${SH[s]}`)} · ${pol(s)} ${el}</b></div><div><span>Branch</span><b>${B[b]} ${BH[b]} · ${an.name} (${an.element})</b></div><div><span>Na Yin</span><b>${esc(N.name)}</b></div><div><span>Life stage</span><b>${st[0]} (${st[1]})</b></div></div>
<p><b>${P.label} (${P.han})</b> is number ${i + 1} in the cycle of 60 stem-and-branch pairs (the Jiazi cycle) that names years, months, days and hours in the Chinese calendar. It joins the heavenly stem ${S[s]}, ${pol(s).toLowerCase()} ${el.toLowerCase()} (${esc(DM_TEXT[S[s]].image)}), with the earthly branch ${B[b]}, the ${an.name}.</p>
<section class="card"><h2>Reading the ${P.label} pillar</h2><p>${relText}</p>
<p>The ${an.name}'s main hidden stem, ${S[main]}, is the ${godLink(g)} of ${S[s]}${main === s ? " (the stem's own stem, a strong root)" : ""}, the star of ${esc(L.TEN_GODS[g].split(": ")[1].replace(/\.$/, ""))}.</p>
<p>On the twelve-stage life cycle, ${S[s]} is at <b>${st[0]}</b> (${st[1]}) in ${B[b]}: ${st[2]}.</p>
<p><b>Na Yin: ${esc(N.name)}</b> (${N.element}). ${esc(NAYIN_TEXT[N.name] || "")} ${P.label} shares this Na Yin with ${pLink(i % 2 ? i - 1 : i + 1)}.</p></section>
<section class="card"><h2>Hidden stems of ${B[b]} (${BH[b]})</h2>
${tblRegion(`Hidden stems of ${B[b]}`, `<table class="tbl"><thead><tr><th scope="col">Hidden stem</th><th scope="col">Strength</th><th scope="col">Element</th><th scope="col">Ten God for ${S[s]}</th></tr></thead><tbody>${HIDDEN[b].map((h, k) => `<tr><td>${S[h]} ${SH[h]}</td><td>${QI_ROLE[k]}</td><td>${pol(h)} ${SE[h]}</td><td>${h === s ? "Friend (same stem)" : godLink(tenGod(s, h))}</td></tr>`).join("")}</tbody></table>`)}</section>
<section class="card"><h2>${P.label} as your day pillar</h2><p>If you were born on a ${P.label} day, your <a href="${u("bazi/day-master/")}">Day Master</a> is ${dmLink(s)} and the ${an.name} is your spouse palace. With the ${g} in that palace, the books color your closest relationship with that star's best qualities, ${esc(GOD_TEXT[g].good)}, and with its risks when it is out of balance.</p>
<ul><li><b>Peach Blossom</b> (romance) for a ${B[b]} day branch: ${A[PEACH[tr]].name} (${B[PEACH[tr]]})</li><li><b>Travelling Horse</b> (movement): ${A[HORSE[tr]].name} (${B[HORSE[tr]]})</li><li><b>Heavenly Noble</b> for ${S[s]}: ${NOBLE[s].map((x) => A[x].name).join(" and ")}</li><li><b>Void (Kong Wang)</b> of this decade of the cycle: ${voids.map((x) => `${A[x].name} (${B[x]})`).join(" and ")}</li></ul>
${nextDays.length ? `<p>The next ${P.label} days: ${nextDays.map((d) => isoLink(d, fmtShort(d))).join(", ")}. A day pillar returns every 60 days.</p>` : ""}</section>
<section class="card"><h2>${P.label} years</h2><p>A ${P.label} year is a year of the ${pol(s)} ${el} ${an.name}. It returns every 60 years: ${ys.map(yearLink).join(", ")}.${nextY ? ` The next one begins at Chinese New Year ${nextY}.` : ""}</p>
<h3>As a month and an hour</h3><p>${months.length ? `${P.label} is the ${an.name} month (from ${TERM_NAME[months[0].term.longitude]}) in years whose stem is ${S[ys5]} or ${S[ys5 + 5]}: ${months.map((M) => `${fmtShort(M.start)} – ${fmtShort(M.end)}`).join("; ")}.` : ""} As an hour, ${P.label} is the ${hourLink(b, `${an.name} hour`)} (${ampm(b)}) on ${dayStems.map((x) => S[x]).join(" and ")} days.</p></section>
<section class="card"><h2>Related pillars</h2><ul><li><b>Clashing pillars</b> (天克地冲, stems fight and branches clash): ${tkdc.map((j) => pLink(j)).join(" and ")}</li><li><b>Combining pillar</b> (天合地合, stems and branches both combine): ${pLink(combo)}</li><li><b>Same branch, other stems</b>: ${[0, 1, 2, 3, 4].map((k) => pillarIdx(mod(s + 2 * k, 10), b)).filter((j) => j !== i).sort((x, y) => x - y).map((j) => pLink(j)).join(", ")}</li></ul></section>
${pager(pLink((i + 59) % 60, `← ${pillarOf((i + 59) % 60).label}`), `<a href="${u("bazi/pillars/")}">All 60 pillars</a>`, pLink((i + 1) % 60, `${pillarOf((i + 1) % 60).label} →`))}`;
    page({ p: pillarPath(i), title: `${P.label} (${P.han}) Pillar: ${pol(s)} ${el} ${an.name} in BaZi`, h1: `${P.label} (${P.han}): the ${pillarName(i)}`,
      desc: `${P.label} (${P.han}), number ${i + 1} of the 60 Jiazi pillars: ${pol(s).toLowerCase()} ${el.toLowerCase()} over the ${an.name}, Na Yin ${N.name}. Hidden stems, Ten Gods, years and day pillar meaning.`,
      lead: `Pillar ${i + 1} of 60: ${S[s]} ${el} over ${B[b]}, the ${an.name}. Na Yin: ${esc(N.name)}.`, body, crumbs: [["bazi/", "BaZi"], ["bazi/pillars/", "60 pillars"]], crumbName: P.label });
  }
  function pillarIndex() {
    const T = +TODAY.slice(0, 4), cur = mod(T - 4, 60);
    const body = `<p>The <b>sexagenary cycle</b> (六十甲子, the Jiazi cycle) pairs the 10 heavenly stems with the 12 earthly branches. Yang stems go with yang branches and yin stems with yin ones, so there are 60 pairs, not 120. The cycle names every year, month, day and two-hour period in the Chinese calendar, and the four pillars of a <a href="${u("bazi/")}">BaZi chart</a> are four of these pairs.</p>
<p>${T} is ${pLink(cur)} (number ${cur + 1}); ${T + 1} is ${pLink((cur + 1) % 60)}.</p>
${[0, 1, 2, 3, 4, 5].map((x) => `<h2>${pillarOf(x * 10).label} decade (${pillarOf(x * 10).han}旬)</h2><div class="mgrid wide">${Array.from({ length: 10 }, (_, k) => { const j = x * 10 + k, P = pillarOf(j); return `<a href="${u(pillarPath(j))}">${j + 1}. ${P.label} <span class="han">${P.han}</span><small>${pillarName(j)} · ${esc(nayinOf(j).name)}</small></a>`; }).join("")}</div>`).join("")}
<section class="card"><h2>Na Yin: the 30 sounds</h2><p>Each two neighboring pillars share a Na Yin (纳音) element with a poetic name, such as Gold in the Sea for Jia Zi and Yi Chou. It is used for compatibility by birth year and in Zi Wei Dou Shu.</p></section>
${postSentence([["heavenly-stems-and-earthly-branches", "Heavenly stems and earthly branches"], ["what-is-bazi", "What is BaZi?"]])}`;
    page({ p: "bazi/pillars/", title: "The 60 Jiazi Pillars: Stem-Branch Cycle Meanings", h1: "The 60 Jiazi Pillars",
      desc: "All 60 stem-and-branch pairs of the sexagenary (Jiazi) cycle, from Jia Zi to Gui Hai: Na Yin, hidden stems, years and what each means as a BaZi pillar.",
      lead: "Ten stems and twelve branches make 60 pairs: the cycle behind Chinese years, days and BaZi charts.", body, crumbs: [["bazi/", "BaZi"]] });
  }

  // ================= Solar terms =================
  function termPage(lon, k) {
    const name = TERM_NAME[lon], T = TERM_TEXT[lon], nt = nextTerm(lon), Y = +nt.date.slice(0, 4), t0 = termOn(Y, lon), jie = t0.kind === "jie", mb = jie ? jieBranch(lon) : jieBranch(mod(lon - 15, 360));
    const rows = []; for (let y = NY0; y <= NY1; y++) { const t = termOn(y, lon), z = utcOf(t); rows.push(`<tr><td>${y}</td><td>${dateCell(t.date)}</td><td>${t.time}</td><td>${z.date === t.date ? "" : `${fmtShort(z.date)}, `}${z.time}</td></tr>`); }
    const fest = TERM_FESTIVALS.find((f) => f.longitude === lon);
    const prev = TERM_ORDER[(k + 23) % 24], next = TERM_ORDER[(k + 1) % 24];
    const season = ["spring", "summer", "autumn", "winter"][Math.floor(k / 6)];
    const bazi = jie ? `${name} is a <b>jie</b> (节) term: it begins the ${A[mb].name} month (${B[mb]} month) of the solar calendar used in BaZi, feng shui and the almanac.${lon === 315 ? " It also begins the BaZi year: a baby born before the exact moment of Start of Spring belongs to the previous year's pillar and zodiac sign in BaZi, even if Chinese New Year has already passed." : ""} A birth before the exact time below still belongs to the previous month pillar.` : `${name} is a <b>qi</b> (气, 'mid-term'): it falls in the middle of the ${A[mb].name} month (${B[mb]} month) and does not change the month pillar. The mid-terms fix the lunar calendar: a lunar month that contains no mid-term becomes a ${post("what-is-a-leap-month", "leap month") ?? "leap month"}.`;
    const body = `
<div class="facts"><div><span>Next</span><b>${dateCell(nt.date)}</b></div><div><span>Exact time</span><b>${nt.time} China time</b></div><div><span>Sun's longitude</span><b>${lon}°</b></div><div><span>Type</span><b>${jie ? "Jie (starts a month)" : "Qi (mid-month)"}</b></div><div><span>Season</span><b>${cap(season)}</b></div></div>
<p class="countdown"><span data-countdown="${nt.date}">${fmtLong(nt.date)}</span></p>
<p><b>${name}</b> (${T.han}, ${T.pinyin}, literally "${T.literal}") is the ${L.ordinal(k + 1)} of the <a href="${u("solar-terms/")}">24 solar terms</a> of the Chinese calendar, the day the sun reaches ${lon}° of celestial longitude. ${esc(L.TERM_MEANING[lon])} In ${Y} it falls on <b>${wd(nt.date)}, ${fmtLong(nt.date)}</b> at ${nt.time} China Standard Time (UTC+8).</p>
<section class="card"><h2>${fest ? `Customs and the ${fest.name}` : `${name} customs`}</h2><p>${esc(T.customs)}</p></section>
<section class="card"><h2>The three pentads of ${name}</h2><p>The old calendar splits each solar term into three five-day periods (候), each named after a sign of nature. Some record ancient beliefs rather than biology.</p><ol>${T.pentads.map(([h, e]) => `<li><span class="han">${h}</span>: ${esc(e)}</li>`).join("")}</ol></section>
<section class="card"><h2>${name} in BaZi and the almanac</h2><p>${bazi}</p></section>
<section class="card"><h2>${name} dates and times, ${NY0}–${NY1}</h2>${tblRegion(`${name} dates`, `<table class="tbl"><thead><tr><th scope="col">Year</th><th scope="col">Date (China)</th><th scope="col">Time (UTC+8)</th><th scope="col">UTC</th></tr></thead><tbody>${rows.join("")}</tbody></table>`)}
<p class="small muted">Calculated from the sun's apparent longitude; times are to the minute. In time zones behind China the term can fall on the previous calendar day.</p></section>
${postSentence([["the-24-solar-terms", "The 24 solar terms explained"], ...(lon === 255 ? [["major-snow-solar-term", "Major Snow"]] : []), ...(lon === 270 ? [["dongzhi-festival-2026", "Dongzhi Festival 2026"]] : [])])}
${pager(termLink(TERM_NAME[prev], `← ${TERM_NAME[prev]}`), `<a href="${u("solar-terms/")}">All 24 terms</a>`, termLink(TERM_NAME[next], `${TERM_NAME[next]} →`))}`;
    page({ p: termPath(name), title: `${name} ${Y} (${T.han} ${T.pinyin}): Date, Time & Meaning`, h1: `${name} (${T.han} ${T.pinyin})`,
      desc: `${name} (${T.han}), solar term ${k + 1} of 24: ${fmtLong(nt.date)} at ${nt.time} China time. Meaning, customs, the three pentads and dates ${NY0}–${NY1}.`,
      lead: `Solar term ${k + 1} of 24, when the sun reaches ${lon}°. Next: <b>${fmtLong(nt.date)}</b>.`, body, crumbs: [["solar-terms/", "24 solar terms"]], crumbName: name });
  }
  function termIndex() {
    const Y = +TODAY.slice(0, 4) + (+TODAY.slice(5, 7) >= 10 ? 1 : 0), ts = TERM_ORDER.map((lon) => ({ lon, t: nextTerm(lon) })).sort((a, b) => a.t.date.localeCompare(b.t.date));
    const year = (y) => TERM_ORDER.map((lon, k) => ({ lon, k, t: termOn(y, lon) })).sort((a, b) => a.t.date.localeCompare(b.t.date)).map(({ lon, k, t }) => { return `<tr><td>${k + 1}</td><td>${termLink(TERM_NAME[lon])}</td><td><span class="han">${TERM_TEXT[lon].han}</span> ${TERM_TEXT[lon].pinyin}</td><td>${dateCell(t.date)}</td><td>${t.time}</td><td>${t.kind === "jie" ? `starts ${A[jieBranch(lon)].name} month` : "mid-month"}</td></tr>`; }).join("");
    const body = `<p>The <b>24 solar terms</b> (二十四节气) divide the sun's yearly path into 24 equal steps of 15°. They are the solar half of the Chinese calendar: farmers used them to time sowing and harvest, and BaZi and feng shui still use them to start each month. UNESCO added them to its list of Intangible Cultural Heritage in 2016.</p>
<p><b>Next:</b> ${ts.slice(0, 2).map((x) => `${termLink(TERM_NAME[x.lon])} on ${fmtLong(x.t.date)} at ${x.t.time} China time`).join("; then ")}.</p>
${[Y, Y + 1].map((y) => `<section class="card"><h2>Solar terms ${y}</h2>${tblRegion(`Solar terms ${y}`, `<table class="tbl"><thead><tr><th scope="col">#</th><th scope="col">Term</th><th scope="col">Chinese</th><th scope="col">Date</th><th scope="col">Time (UTC+8)</th><th scope="col">Role</th></tr></thead><tbody>${year(y)}</tbody></table>`)}<p class="small muted">In date order. The number is the term's place in the Chinese solar year, which starts at Start of Spring; Minor Cold and Major Cold close the cycle in January.</p></section>`).join("")}
<section class="card"><h2>Jie and qi terms</h2><p>The terms alternate between <b>jie</b> (节, 'nodes'), which start the twelve solar months, and <b>qi</b> (气, 'breaths' or mid-terms), which fall in the middle of each month. The solar months, not the lunar months, give the month pillar in BaZi, which is why a BaZi month changes around the 4th to 8th of each Gregorian month.</p>
<p>The four seasons start at Start of Spring, Start of Summer, Start of Autumn and Start of Winter, about six weeks before the equinoxes and solstices that Western calendars use.</p></section>
${postSentence([["the-24-solar-terms", "The 24 solar terms explained"], ["chinese-calendar-lunar-or-lunisolar", "Is the Chinese calendar lunar or lunisolar?"]])}`;
    page({ p: "solar-terms/", title: `24 Solar Terms ${Y} & ${Y + 1}: Dates, Times & Meanings`, h1: "The 24 Solar Terms",
      desc: `Dates and exact times of the 24 Chinese solar terms for ${Y} and ${Y + 1}, from Start of Spring to Major Cold, with meanings, customs and their role in BaZi.`,
      lead: "The sun's year in 24 steps of 15°: dates, exact times and what each term means.", body });
  }

  // ================= Chinese hours =================
  const HOUR_LUCK = (() => {
    // Yellow or Black Path of each double hour depends only on the day's branch: take one day of each branch.
    const out = []; for (let d = "2027-01-01", n = 0; n < 24; d = L.addDays(d, 1), n++) { const D = L.dayDetail(d, CAL); out[B.indexOf(D.dp.branch)] ||= D.hours; }
    return out;
  })();
  function hourPage(bi) {
    const a = A[bi], T = HOUR_TEXT[bi];
    const stems = [0, 1, 2, 3, 4].map((ds) => ({ ds, hs: mod((ds % 5) * 2 + bi, 10) }));
    const luck = HOUR_LUCK.map((hours, db) => ({ db, h: hours[bi] }));
    const good = luck.filter((x) => x.h.auspicious).map((x) => A[x.db].name);
    const body = `
<div class="facts"><div><span>Clock time</span><b>${hourRange(bi)}</b></div><div><span>Branch</span><b>${B[bi]} ${BH[bi]}</b></div><div><span>Element</span><b>${a.yang ? "Yang" : "Yin"} ${a.element}</b></div><div><span>Classical name</span><b><span class="han">${T.name[0]}</span> ${T.name[1]}</b></div><div><span>Meridian clock</span><b>${T.organ}</b></div></div>
<p>The <b>hour of the ${a.name}</b> (${BH[bi]}时, ${B[bi]} shí) is the ${L.ordinal(bi + 1)} of the twelve Chinese double hours, from ${a.hours} (${hourRange(bi)}). Its classical name, ${T.name[0]} (${T.name[1]}), means "${T.name[2]}". ${esc(T.more)}</p>
<section class="card"><h2>Why the ${a.name}?</h2><p>The folk explanation: ${esc(T.why)} The animals were matched to the hours long after the branches themselves, and the stories were told to make them easy to remember.</p>
<p>Traditional Chinese medicine's 'meridian clock' links this hour to the <b>${T.organ}</b>, when its energy is said to peak. It is a traditional idea, not medical advice.</p></section>
<section class="card"><h2>Hour pillar of the ${a.name} hour</h2><p>The heavenly stem of the hour depends on the stem of the day (the 'Five Rats' rule):</p>
${tblRegion(`${a.name} hour pillars`, `<table class="tbl"><thead><tr><th scope="col">Day stem</th><th scope="col">Hour pillar</th><th scope="col">Na Yin</th></tr></thead><tbody>${stems.map(({ ds, hs }) => { const i = pillarIdx(hs, bi); return `<tr><td>${dmLink(ds, S[ds])} or ${dmLink(ds + 5, S[ds + 5])} days</td><td>${pLink(i)} (${pillarOf(i).han})</td><td>${esc(nayinOf(i).name)}</td></tr>`; }).join("")}</tbody></table>`)}
${bi === 0 ? `<p class="small">On which day's stem the Rat hour is counted depends on the school: many BaZi calculators, including ours, count 23:00–23:59 as the start of the next day.</p>` : ""}</section>
<section class="card"><h2>Is the ${a.name} hour auspicious?</h2><p>In the almanac, each double hour is ruled by one of twelve spirits that depend on the day's branch. The ${a.name} hour is a <b>Yellow Path (auspicious)</b> hour on ${andList(good)} days, and a Black Path hour on the others.</p>
${tblRegion(`${a.name} hour by day branch`, `<table class="tbl"><thead><tr><th scope="col">Day branch</th><th scope="col">Spirit of the hour</th><th scope="col">Verdict</th></tr></thead><tbody>${luck.map(({ db, h }) => `<tr><td>${A[db].name} (${B[db]}) day</td><td>${esc(h.spiritName)}</td><td>${h.auspicious ? `<span class="pill good">Yellow Path</span>` : `<span class="pill bad">Black Path</span>`}</td></tr>`).join("")}</tbody></table>`)}
<p>The ${a.name} hour also clashes with the ${animalLink((bi + 6) % 12)}: almanacs advise people born in a ${A[(bi + 6) % 12].name} year to avoid starting important things in it. Today's lucky hours are on the <a href="${u("")}">home page</a> and on every <a href="${u("calendar/")}">calendar day page</a>.</p></section>
<section class="card"><h2>Born in the hour of the ${a.name}</h2><p>Your birth hour gives the fourth pillar of a <a href="${u("bazi/")}">BaZi chart</a>, the pillar of children, later life and private ambitions. Some Western books on Chinese astrology call the birth-hour animal your 'ascendant' or inner animal. Use the local clock time of your birth; daylight saving time can shift a birth into the neighboring hour.</p>
${postSentence([["bazi-true-solar-time-daylight-saving", "True solar time and daylight saving in BaZi"], ["what-are-auspicious-hours", "What are auspicious hours?"], ["rooster-hour-bazi", "The Rooster hour in BaZi"]])}</section>
${pager(hourLink((bi + 11) % 12, `← ${A[(bi + 11) % 12].name} hour`), `<a href="${u("chinese-hours/")}">All 12 hours</a>`, hourLink((bi + 1) % 12, `${A[(bi + 1) % 12].name} hour →`))}`;
    page({ p: hourPath(bi), title: `Hour of the ${a.name} (${BH[bi]}时, ${a.hours}): Meaning & Pillars`, h1: `Hour of the ${a.name} (${BH[bi]}时)`,
      desc: `The ${a.name} hour (${B[bi]} shi) runs ${a.hours}. Its classical name, element, meridian organ, hour pillars by day stem and when it is an auspicious hour.`,
      lead: `${a.hours} (${hourRange(bi)}) · classical name ${T.name[0]}, "${T.name[2]}".`, body, crumbs: [["chinese-hours/", "12 Chinese hours"]], crumbName: `${a.name} hour` });
  }
  function hourIndex() {
    const body = `<p>The traditional Chinese day has <b>twelve double hours</b> (时辰, shíchen) of two modern hours each, named after the twelve earthly branches and their animals. The first, the Rat hour, starts at 11 pm, so the cycle straddles midnight. Each double hour was further divided into eight quarters (刻) of 15 minutes.</p>
${tblRegion("The 12 Chinese hours", `<table class="tbl"><thead><tr><th scope="col">Hour</th><th scope="col">Clock time</th><th scope="col">Branch</th><th scope="col">Classical name</th><th scope="col">Meridian</th></tr></thead><tbody>${A.map((a, bi) => `<tr><td>${hourLink(bi, `${a.name} hour`)}</td><td>${a.hours}</td><td>${B[bi]} ${BH[bi]}</td><td><span class="han">${HOUR_TEXT[bi].name[0]}</span> ${HOUR_TEXT[bi].name[1]} (${HOUR_TEXT[bi].name[2]})</td><td>${HOUR_TEXT[bi].organ}</td></tr>`).join("")}</tbody></table>`)}
<section class="card"><h2>How the hours are used</h2><ul><li><b>Lucky hours:</b> the almanac marks six Yellow Path hours a day as auspicious, depending on the day's branch. Every <a href="${u("calendar/")}">calendar day page</a> lists them.</li><li><b>BaZi:</b> the birth hour gives the hour pillar, whose stem follows the day stem.</li><li><b>Zi Wei Dou Shu:</b> the birth hour places the Life Palace in the chart.</li><li><b>Clashes:</b> an hour clashes with the opposite animal, as a day or a year does.</li></ul></section>
${postSentence([["what-are-auspicious-hours", "What are auspicious hours?"], ["rooster-hour-bazi", "The Rooster hour in BaZi"], ["bazi-true-solar-time-daylight-saving", "True solar time and daylight saving"]])}`;
    page({ p: "chinese-hours/", title: "The 12 Chinese Hours (Shichen): Times, Animals & Meanings", h1: "The 12 Chinese Hours (Shichen)",
      desc: "The twelve Chinese double hours from the Rat hour (11 pm–1 am) to the Pig hour: clock times, branches, classical names and how they are used in BaZi and the almanac.",
      lead: "Twelve double hours, twelve animals: the traditional Chinese clock.", body });
  }

  // ================= Kua numbers =================
  const DIRS = { 1: ["SE", "E", "S", "N", "W", "NE", "NW", "SW"], 2: ["NE", "W", "NW", "SW", "E", "SE", "S", "N"], 3: ["S", "N", "SE", "E", "SW", "NW", "NE", "W"], 4: ["N", "S", "E", "SE", "NW", "SW", "W", "NE"],
    6: ["W", "NE", "SW", "NW", "SE", "E", "N", "S"], 7: ["NW", "SW", "NE", "W", "N", "S", "SE", "E"], 8: ["SW", "NW", "W", "NE", "S", "N", "E", "SE"], 9: ["E", "SE", "N", "S", "NE", "W", "SW", "NW"] };
  const DIR_NAME = { N: "North", S: "South", E: "East", W: "West", NE: "Northeast", NW: "Northwest", SE: "Southeast", SW: "Southwest" };
  const KUAS = [1, 2, 3, 4, 6, 7, 8, 9];
  const kuaOf = (y, male) => { const r = mod(y, 9); let k = male ? mod(11 - r, 9) || 9 : mod(r + 4, 9) || 9; if (k === 5) k = male ? 2 : 8; return k; };
  const kuaElement = { 1: "Water", 2: "Earth", 3: "Wood", 4: "Wood", 6: "Metal", 7: "Metal", 8: "Earth", 9: "Fire" };
  const group = (k) => ([1, 3, 4, 9].includes(k) ? "East" : "West");
  const kLink = (k, text) => `<a href="${u(kuaPath(k))}">${text ?? `Kua ${k}`}</a>`;
  function kuaPage(k, idx) {
    const T = KUA_TEXT[k], d = DIRS[k], men = [], women = [];
    for (let y = AGE0; y <= AGE1; y++) { if (kuaOf(y, true) === k) men.push(y); if (kuaOf(y, false) === k) women.push(y); }
    const same = KUAS.filter((x) => x !== k && group(x) === group(k));
    const body = `
<div class="facts"><div><span>Trigram</span><b><span class="han">${T.han}</span> ${T.tri} (${T.image})</b></div><div><span>Element</span><b>${kuaElement[k]}</b></div><div><span>Group</span><b>${group(k)} group</b></div><div><span>Best direction</span><b>${DIR_NAME[d[0]]}</b></div><div><span>Home direction</span><b>${DIR_NAME[d[3]]}</b></div></div>
<p><b>Kua number ${k}</b> belongs to the ${T.tri} trigram (${T.han}, ${T.image}), the ${T.member} of the trigram family, and to the <b>${group(k)} group</b> of the Eight Mansions (八宅) school of feng shui. ${esc(T.more)}</p>
<section class="card"><h2>Kua ${k} directions</h2>${tblRegion(`Kua ${k} directions`, `<table class="tbl"><thead><tr><th scope="col">Direction</th><th scope="col">Star</th><th scope="col">Meaning</th></tr></thead><tbody>${KUA_DIRS.map(([n, h, short, long], j) => `<tr><td><b>${DIR_NAME[d[j]]}</b></td><td>${j < 4 ? `<span class="pill good">${n}</span>` : `<span class="pill bad">${n}</span>`} <span class="han">${h}</span></td><td><b>${cap(short)}</b>. ${cap(esc(long))}.</td></tr>`).join("")}</tbody></table>`)}</section>
<section class="card"><h2>Using the directions</h2><ul><li><b>Desk:</b> sit facing ${DIR_NAME[d[0]].toLowerCase()} (Sheng Qi) for work and study, or ${DIR_NAME[d[3]].toLowerCase()} (Fu Wei) for calm concentration.</li><li><b>Bed:</b> point the top of your head toward ${DIR_NAME[d[1]].toLowerCase()} (Tian Yi) for rest and health, or ${DIR_NAME[d[2]].toLowerCase()} (Yan Nian) for harmony in a relationship.</li><li><b>Front door and stove:</b> the books prefer a door facing one of your four good directions, and a stove placed in a bad sector, such as ${DIR_NAME[d[7]].toLowerCase()}, with its fire facing a good one.</li><li><b>Avoid:</b> facing ${DIR_NAME[d[7]].toLowerCase()} (Jue Ming) for long periods.</li></ul>
<p>Directions are measured with a compass from the center of the room or home. If a layout cannot follow them, practitioners suggest choosing the best of what is possible rather than forcing it.</p></section>
<section class="card"><h2>Who has Kua ${k}?</h2><p>Years begin at Start of Spring (about February 4): if you were born before it, use the previous year.</p>
<p><b>Men born in:</b> ${men.length ? men.join(", ") : "no year (5 becomes 2 for men)"}.</p><p><b>Women born in:</b> ${women.length ? women.join(", ") : "no year (5 becomes 8 for women)"}.</p>
<p>Other ${group(k)}-group numbers, which share the same four good directions in a different order: ${same.map((x) => kLink(x)).join(", ")}.</p></section>
<p><a class="btn gold" href="${u("kua-number/")}">Calculate your Kua number</a></p>
${postSentence([["feng-shui-kua-number", "Feng shui Kua numbers explained"]])}
<p class="small muted">Feng shui is a cultural tradition, not a science. Use it as a gentle guide to arranging your space.</p>
${pager(idx > 0 ? kLink(KUAS[idx - 1], `← Kua ${KUAS[idx - 1]}`) : "", `<a href="${u("kua-number/")}">Kua calculator</a>`, idx < 7 ? kLink(KUAS[idx + 1], `Kua ${KUAS[idx + 1]} →`) : "")}`;
    page({ p: kuaPath(k), title: `Kua Number ${k}: Lucky Directions & ${group(k)} Group (${T.tri})`, h1: `Kua Number ${k} (${T.tri} ${T.han})`,
      desc: `Kua number ${k}, the ${T.tri} trigram of the ${group(k)} group: best direction ${DIR_NAME[d[0]].toLowerCase()}, the four lucky and four unlucky directions, and who has Kua ${k}.`,
      lead: `${group(k)} group · best direction <b>${DIR_NAME[d[0]]}</b> · trigram ${T.tri} (${T.image}).`, body, crumbs: [["kua-number/", "Kua number"]], crumbName: `Kua ${k}` });
  }
  function kuaIndex() {
    const lichun = {}; for (let y = 1901; y <= 2099; y++) { const t = termOn(y, 315); lichun[y] = t.date.slice(5).replace("-", "") + t.time.replace(":", ""); }
    const rows = []; for (let y = AGE1; y >= AGE0; y--) { const t = termOn(y, 315), F = yearInfo(y); rows.push(`<tr><td>${y}</td><td>${fmtShort(t.date).replace(/, \d{4}$/, "")} ${t.time}</td><td>${F.animal.name}</td><td>${kLink(kuaOf(y, true), String(kuaOf(y, true)))}</td><td>${kLink(kuaOf(y, false), String(kuaOf(y, false)))}</td></tr>`); }
    const js = `<script>(function(){var LC=${JSON.stringify(lichun)},f=document.getElementById("kua-f"),o=document.getElementById("kua-out");if(!f)return;var D={1:["SE","E","S","N"],2:["NE","W","NW","SW"],3:["S","N","SE","E"],4:["N","S","E","SE"],6:["W","NE","SW","NW"],7:["NW","SW","NE","W"],8:["SW","NW","W","NE"],9:["E","SE","N","S"]},N={N:"North",S:"South",E:"East",W:"West",NE:"Northeast",NW:"Northwest",SE:"Southeast",SW:"Southwest"},B=${JSON.stringify(u("kua-number/"))};
f.onsubmit=function(e){e.preventDefault();var v=document.getElementById("kua-d").value,t=document.getElementById("kua-t").value||"12:00",m=document.getElementById("kua-g").value==="m";if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(v)){o.textContent="Enter a date of birth.";return}var y=+v.slice(0,4);if(!LC[y]){o.textContent="Enter a year between 1901 and 2099.";return}
var k=v.slice(5,7)+v.slice(8,10)+t.replace(":",""),fy=k<LC[y]?y-1:y,r=((fy%9)+9)%9,q=m?((11-r)%9||9):((r+4)%9||9);if(q===5)q=m?2:8;var g=[1,3,4,9].indexOf(q)>=0?"East":"West",d=D[q];
o.innerHTML="<p class=\\"big\\">Your Kua number is <b>"+q+"</b> ("+g+" group).</p><p>Feng shui year used: <b>"+fy+"</b>"+(fy!==y?" (born before Start of Spring, "+["Jan","Feb"][+LC[y].slice(0,2)-1]+" "+(+LC[y].slice(2,4))+" at "+LC[y].slice(4,6)+":"+LC[y].slice(6)+" China time)":"")+".</p><p>Best directions: <b>"+N[d[0]]+"</b> (Sheng Qi), "+N[d[1]]+" (Tian Yi), "+N[d[2]]+" (Yan Nian), "+N[d[3]]+" (Fu Wei).</p><p><a class=\\"btn\\" href=\\""+B+q+"/\\">All about Kua "+q+" →</a></p>";o.hidden=false;o.focus()}})();</script>`;
    const body = `<section class="card"><h2>Find your Kua number</h2><form id="kua-f" class="form-inline"><div class="row2"><label>Date of birth<input type="date" id="kua-d" min="1901-01-01" max="2099-12-31" required></label><label>Time of birth (optional)<input type="time" id="kua-t"></label></div><div class="row2"><label>Gender<select id="kua-g"><option value="f">Female</option><option value="m">Male</option></select></label><span></span></div><p><button class="btn gold" type="submit">Calculate</button></p></form>
<div id="kua-out" class="result-card" tabindex="-1" aria-live="polite" hidden></div>
<p class="small muted">The calculation runs in your browser; nothing is sent anywhere. The time only matters if you were born on the day of Start of Spring (compared in China time).</p></section>
<section class="card"><h2>How the Kua number works</h2><p>The Kua number (卦数) of the Eight Mansions school comes from your birth year and gender. Feng shui years start at <a href="${u(termPath("Start of Spring"))}">Start of Spring</a>, not on January 1 or at Chinese New Year. Add the digits of the year until one digit is left, then: men born 1900–1999 take 10 minus it and men born from 2000 take 9 minus it; women take 5 plus it (6 plus it from 2000), reducing again if needed. A man's 0 counts as 9; a result of 5 becomes 2 for men and 8 for women.</p>
<p>Kua numbers 1, 3, 4 and 9 form the <b>East group</b> (good directions north, south, east, southeast); 2, 6, 7 and 8 form the <b>West group</b> (west, northwest, southwest, northeast).</p>
<div class="mgrid">${KUAS.map((k) => `<a href="${u(kuaPath(k))}">Kua ${k}<small>${KUA_TEXT[k].tri} · ${group(k)}</small></a>`).join("")}</div></section>
<section class="card"><h2>The eight directions</h2><ul>${KUA_DIRS.map(([n, h, s, l], j) => `<li><b>${n}</b> <span class="han">${h}</span> (${j < 4 ? "favorable" : "unfavorable"}): ${esc(l)}.</li>`).join("")}</ul></section>
<section class="card"><h2>Kua numbers by year, ${AGE0}–${AGE1}</h2>${tblRegion("Kua numbers by year", `<table class="tbl"><thead><tr><th scope="col">Year</th><th scope="col">Starts (Start of Spring, UTC+8)</th><th scope="col">Zodiac</th><th scope="col">Men</th><th scope="col">Women</th></tr></thead><tbody>${rows.join("")}</tbody></table>`)}</section>
${postSentence([["feng-shui-kua-number", "Feng shui Kua numbers explained"]])}
<p class="small muted">Feng shui is a cultural tradition, not a science. Use it as a gentle guide to arranging your space.</p>${js}`;
    page({ p: "kua-number/", title: "Kua Number Calculator: Your Feng Shui Lucky Directions", h1: "Kua Number Calculator",
      desc: "Free Kua number calculator: enter your birth date to get your feng shui Kua number, East or West group and four lucky directions, with a table of Kua numbers by year.",
      lead: "Your Eight Mansions Kua number and four best directions, with the Start of Spring rule applied automatically.", body, crumbs: [] });
  }

  // ================= Festivals =================
  const FEST_YEARS = [2027, 2028, 2029, 2030, 2031];
  // Years already covered by an article: the festival page links to the article instead of repeating it.
  const FEST_POSTS = { "lantern-festival": { 2027: "lantern-festival-2027" }, "dragon-boat-festival": { 2027: "dragon-boat-festival-2027" }, "mid-autumn-festival": { 2027: "mid-autumn-festival-2027" }, "laba-festival": { 2027: "laba-festival-2027" } };
  const festDate = (f, G, c = CAL) => { const [d, m] = f.key.split("/").map(Number); return L.AL.toSolar({ year: m === 12 ? G - 1 : G, month: m, day: d, leap: false }, { country: c }).date; };
  const hasYearPage = (f, G) => FEST_YEARS.includes(G) && !FEST_POSTS[f.slug]?.[G];
  const festYearLink = (f, G, text) => { const ps = FEST_POSTS[f.slug]?.[G]; if (ps) return post(ps, text) ?? text; return hasYearPage(f, G) ? `<a href="${u(festPath(f, G))}">${text}</a>` : text; };
  const fullMoonNear = (iso) => { const y = +iso.slice(0, 4); if (y < 2025 || y > 2030) return null; const pm = L.moonYear(y).phases.filter((p) => p.q === 2).map((p) => ({ p, gap: Math.abs(Date.parse(p.date) - Date.parse(iso + "T12:00:00Z")) })).sort((a, b) => a.gap - b.gap)[0]?.p; return pm ? { date: new Date(pm.date).toISOString() } : null; };
  function festYearPage(f, G) {
    const d = festDate(f, G), D = L.dayDetail(d, CAL), ny = newYear(G), diff = Math.round((Date.parse(d) - Date.parse(ny)) / 864e5);
    const vn = festDate(f, G, "VN"), kr = festDate(f, G, "KR");
    const fm = f.key.startsWith("15/") ? fullMoonNear(d) : null;
    const fmText = fm ? (() => { const cn = new Date(Date.parse(fm.date) + 8 * 3600e3).toISOString(); return `The full moon itself is at ${fm.date.slice(11, 16)} UTC on ${fmtLong(fm.date.slice(0, 10))} (${cn.slice(11, 16)} on ${fmtLong(cn.slice(0, 10))} in China)${cn.slice(0, 10) === d ? ", on the festival day itself" : cn.slice(0, 10) > d ? ", the day after the festival, which is common" : ", the day before the festival"}. See the <a href="${u(`moon-calendar/${G}/`)}">${G} moon calendar</a>.`; })() : "";
    const others = [vn !== d && `in Vietnam on ${fmtLong(vn)}`, kr !== d && `in Korea on ${fmtLong(kr)}`].filter(Boolean);
    const prev = FEST_YEARS.includes(G - 1) || FEST_POSTS[f.slug]?.[G - 1] ? festYearLink(f, G - 1, `← ${f.name} ${G - 1}`) : "", next = FEST_YEARS.includes(G + 1) || FEST_POSTS[f.slug]?.[G + 1] ? festYearLink(f, G + 1, `${f.name} ${G + 1} →`) : "";
    const lunarYear = f.key.endsWith("/12") ? G - 1 : G, LY = yearInfo(lunarYear);
    // The lunar month that holds the festival, and other festivals and solar terms within three weeks of it.
    const mStart = L.addDays(d, 1 - +f.key.split("/")[0]); let mEnd = L.addDays(mStart, 28); while (L.dayInfo(L.addDays(mEnd, 1)).lunar.day !== 1) mEnd = L.addDays(mEnd, 1);
    const near = [...FESTIVAL_TEXT.filter((x) => x !== f).flatMap((x) => [G - 1, G, G + 1].map((Y) => ({ name: x.name, href: festPath(x), d: festDate(x, Y) }))),
      ...[G - 1, G, G + 1].flatMap((Y) => termsOf(Y).map((t) => ({ name: t.name, href: termPath(t.name), d: t.date })))]
      .filter((x) => Math.abs(Date.parse(x.d) - Date.parse(d)) <= 21 * 864e5).sort((a, b) => a.d.localeCompare(b.d));
    const around = []; for (let Y = G - 2; Y <= G + 2; Y++) if (Y !== G && Y >= NY0 && Y <= NY1) around.push(`${festYearLink(f, Y, String(Y))}: ${wdShort(festDate(f, Y))}, ${fmtShort(festDate(f, Y))}`);
    const body = `
<div class="facts"><div><span>Date</span><b>${dateCell(d)}</b></div><div><span>Lunar date</span><b>${L.lunarMonthName({ month: +f.key.split("/")[1], leap: false })}, day ${f.key.split("/")[0]}</b></div><div><span>Day pillar</span><b>${pLink(pillarIdx(S.indexOf(D.dp.stem), B.indexOf(D.dp.branch)))}</b></div><div><span>Solar term</span><b>${termLink(D.term.current.name)}</b></div><div><span>Almanac</span><b>${D.spirit.good ? "Yellow Path" : "Black Path"} day</b></div></div>
<p class="countdown"><span data-countdown="${d}">${fmtLong(d)}</span></p>
<p>The <b>${f.name} ${G}</b> (${f.han}) falls on <b>${wd(d)}, ${fmtLong(d)}</b>, the ${L.ordinal(+f.key.split("/")[0])} day of the ${L.lunarMonthName({ month: +f.key.split("/")[1], leap: false })} in the ${LY.label} lunar year (Year of the ${LY.title}). ${diff > 0 ? `That is ${diff} days after Chinese New Year ${G} (${fmtShort(ny)}).` : `That is ${-diff} days before Chinese New Year ${G} (${fmtShort(ny)}).`}${others.length ? ` By the local lunar calendars it falls ${others.join(" and ")}.` : " The Vietnamese and Korean lunar calendars give the same date this year."}</p>
${fmText ? `<p>${fmText}</p>` : ""}
<section class="card"><h2>The day in the almanac</h2><p>${fmtLong(d)} is a ${D.dp.label} day (${esc(D.dp.naYin)}) in the ${esc(D.term.current.name)} solar term. It is a ${D.spirit.good ? "Yellow Path (auspicious)" : "Black Path (inauspicious)"} day of the ${esc(D.spirit.name)}, with the ${esc(D.officer.name)} officer, and it clashes with the ${animalLink(A.findIndex((a) => a.name === D.clash.name))}. Lucky hours: ${D.hours.filter((h) => h.auspicious).map((h) => hourLink(h.index, h.animal)).join(", ")}.</p>
<p>${isoLink(d, `See the full almanac for ${fmtShort(d)} →`)}</p></section>
<section class="card"><h2>Around the ${f.name} ${G}</h2><p>The ${L.lunarMonthName({ month: +f.key.split("/")[1], leap: false })} of the ${LY.label} year runs from ${fmtLong(mStart)} to ${fmtLong(mEnd)} (${Math.round((Date.parse(mEnd) - Date.parse(mStart)) / 864e5) + 1} days).${near.length ? ` Within three weeks of the festival: ${near.map((x) => `<a href="${u(x.href)}">${x.name}</a> (${fmtShort(x.d)})`).join(", ")}.` : ""}</p>
<p>In other years: ${around.join(" · ")}.</p></section>
<section class="card"><h2>How it is celebrated</h2><ul>${f.customs.slice(0, 3).map((c) => `<li>${esc(c)}</li>`).join("")}</ul><p>Read about its history and all its customs on the <a href="${u(festPath(f))}">${f.name} page</a>.</p></section>
${pager(prev, `<a href="${u(festPath(f))}">All ${f.name} dates</a>`, next)}`;
    page({ p: festPath(f, G), title: `${f.name} ${G}: ${wd(d)}, ${fmtShort(d)} (${f.han})`, h1: `${f.name} ${G}`,
      desc: `The ${f.name} ${G} falls on ${wd(d)}, ${fmtLong(d)} (lunar ${f.key.split("/").reverse().join("/")}). Lunar date, countdown, almanac verdict and lucky hours for the day.`,
      lead: `${f.name} ${G} is on <b>${wd(d)}, ${fmtLong(d)}</b>.`, body, crumbs: [["festivals/", "Festivals"], [festPath(f), f.name]], crumbName: String(G),
      schema: [{ "@context": "https://schema.org", "@type": "Event", name: `${f.name} ${G}`, startDate: d, endDate: d, eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled", description: `${f.name} (${f.han}) on lunar ${f.key.split("/").reverse().join("/")}.`, location: { "@type": "VirtualLocation", url: abs(festPath(f, G)) } }] });
  }
  function festHub(f) {
    const nextY = [+TODAY.slice(0, 4), +TODAY.slice(0, 4) + 1].find((G) => festDate(f, G) >= TODAY), nd = festDate(f, nextY);
    const rows = []; for (let G = NY0; G <= NY1; G++) { const d = festDate(f, G), vn = festDate(f, G, "VN"), kr = festDate(f, G, "KR"); rows.push(`<tr><td>${festYearLink(f, G, String(G))}</td><td>${dateCell(d)}</td><td>${vn === d ? "same" : fmtShort(vn)}</td><td>${kr === d ? "same" : fmtShort(kr)}</td></tr>`); }
    const body = `
<div class="facts"><div><span>Next</span><b>${dateCell(nd)}</b></div><div><span>Lunar date</span><b>Month ${f.key.split("/")[1]}, day ${f.key.split("/")[0]}</b></div><div><span>Chinese</span><b><span class="han">${f.han}</span> ${f.pinyin}</b></div></div>
<p class="countdown"><span data-countdown="${nd}">${fmtLong(nd)}</span></p>
<p><b>Also called:</b> ${esc(f.aka)}. ${esc(f.about)}</p>
<section class="card"><h2>${f.name} traditions</h2><ul>${f.customs.map((c) => `<li>${esc(c)}</li>`).join("")}</ul><p>${esc(f.note)}</p></section>
<section class="card"><h2>${f.name} dates, ${NY0}–${NY1}</h2><p>The festival follows the lunar calendar, so its Gregorian date moves each year. China, Vietnam and Korea calculate the lunar calendar for their own time zones, which very occasionally gives a different day.</p>
${tblRegion(`${f.name} dates`, `<table class="tbl"><thead><tr><th scope="col">Year</th><th scope="col">Date (China)</th><th scope="col">Vietnam</th><th scope="col">Korea</th></tr></thead><tbody>${rows.join("")}</tbody></table>`)}</section>
<p>More festivals: ${FESTIVAL_TEXT.filter((x) => x !== f).map((x) => `<a href="${u(festPath(x))}">${x.name}</a>`).join(" · ")} · ${TERM_FESTIVALS.map((t) => termLink(TERM_NAME[t.longitude], t.name)).join(" · ")} · <a href="${u("chinese-new-year/")}">Chinese New Year</a></p>`;
    page({ p: festPath(f), title: `${f.name} (${f.han}): Dates ${NY0}–${NY1} & Traditions`, h1: `${f.name} (${f.han})`,
      desc: `When is the ${f.name}? Next on ${fmtLong(nd)}. Dates from ${NY0} to ${NY1}, the story behind it, and its traditions and foods.`,
      lead: `Lunar month ${f.key.split("/")[1]}, day ${f.key.split("/")[0]}. Next: <b>${wd(nd)}, ${fmtLong(nd)}</b>.`, body, crumbs: [["festivals/", "Festivals"]], crumbName: f.name });
  }
  function festIndex() {
    const T0 = +TODAY.slice(0, 4), TY = T0 + (+TODAY.slice(5, 7) >= 10 ? 1 : 0);
    const list = [...FESTIVAL_TEXT.map((f) => ({ name: f.name, han: f.han, href: festPath(f), date: [T0, T0 + 1].map((G) => festDate(f, G)).find((d) => d >= TODAY) })),
      ...TERM_FESTIVALS.map((t) => ({ name: t.name, han: t.han, href: termPath(TERM_NAME[t.longitude]), date: nextTerm(t.longitude).date })),
      { name: "Chinese New Year", han: "春节", href: "chinese-new-year/", date: [T0, T0 + 1].map((G) => newYear(G)).find((d) => d >= TODAY) }].sort((a, b) => a.date.localeCompare(b.date));
    const year = (G) => [{ name: "Chinese New Year", d: newYear(G) }, ...FESTIVAL_TEXT.map((f) => ({ f, name: f.name, d: festDate(f, G) })), ...TERM_FESTIVALS.map((t) => ({ name: t.name, d: termOn(G, t.longitude).date }))].sort((a, b) => a.d.localeCompare(b.d));
    const body = `<section class="card"><h2>Coming up</h2><ul>${list.map((x) => `<li><a href="${u(x.href)}">${x.name}</a> <span class="han">${x.han}</span>: ${dateCell(x.date)}</li>`).join("")}</ul></section>
${[TY, TY + 1].map((G) => `<section class="card"><h2>Chinese festivals ${G}</h2>${tblRegion(`Chinese festivals ${G}`, `<table class="tbl"><thead><tr><th scope="col">Festival</th><th scope="col">Date</th></tr></thead><tbody>${year(G).map((x) => `<tr><td>${x.f ? festYearLink(x.f, G, x.name) : x.name}</td><td>${dateCell(x.d)}</td></tr>`).join("")}</tbody></table>`)}</section>`).join("")}
<section class="card"><h2>Lunar and solar festivals</h2><p>Most traditional Chinese festivals follow the lunar calendar, so their dates move by up to a month from year to year. Two follow the sun instead and fall on almost the same date every year: Qingming, on the solar term ${termLink("Clear and Bright")} (April 4 or 5), and Dongzhi, on the ${termLink("Winter Solstice")} (December 21 or 22).</p>
<p>See also the <a href="${u("chinese-new-year/")}">Chinese New Year dates</a>, the <a href="${u("solar-terms/")}">24 solar terms</a> and the <a href="${u("moon-calendar/")}">full moon calendar</a>.</p></section>`;
    page({ p: "festivals/", title: `Chinese Festivals ${TY} & ${TY + 1}: Dates of Every Festival`, h1: "Chinese Festivals",
      desc: `Dates of the traditional Chinese festivals in ${TY} and ${TY + 1}: Lantern, Qingming, Dragon Boat, Qixi, Ghost, Mid-Autumn, Double Ninth, Dongzhi, Laba and Little New Year.`,
      lead: "Every traditional festival of the Chinese calendar, with its next date.", body });
  }

  // ================= Chinese horoscope 2027 =================
  const HY = HORO_Y, HF = yearInfo(HY), HM = solarMonths(HY);
  const monthTone = (bi, mb) => {
    const r = relations(bi, mb), tags = [];
    if (r.same) tags.push(["mid", L.SELF_PUNISHMENT.has(bi) ? "Your own month (self-punishment)" : "Your own month"]);
    if (r.trine >= 0) tags.push(["good", "Trine"]); if (r.harmony) tags.push(["good", "Six Harmony"]);
    if (r.clash) tags.push(["bad", "Clash"]); if (r.harm) tags.push(["bad", "Harm"]); if (r.punish >= 0 && r.punish < 3) tags.push(["bad", "Punishment"]); if (r.destruction) tags.push(["bad", "Destruction"]);
    const tone = r.trine >= 0 || r.harmony ? "good" : r.clash ? "bad" : tags.some(([c]) => c === "bad") ? "mid" : "neutral";
    return { tags, tone };
  };
  const md = (iso) => fmtShort(iso).replace(`, ${HY}`, ""); // "Feb 4" in the horoscope year, "Jan 6, 2028" after it
  const horoLink = (bi, text) => `<a href="${u(horoPath(bi))}">${text ?? A[bi].name}</a>`;
  const horoPosts = ["chinese-horoscope-2027-rat-ox-tiger-rabbit", "chinese-horoscope-2027-dragon-snake-horse-goat", "chinese-horoscope-2027-monkey-rooster-dog-pig"];
  function horoPage(bi) {
    const a = A[bi], ts = L.taiSui(HF.bi).find((t) => t.bi === bi), r = relations(bi, HF.bi);
    const relLabel = ts ? ts.kinds.join(" · ") : r.trine >= 0 ? `Trine (${L.TRINE_NAMES[r.trine]})` : r.harmony ? "Six Harmony (secret friends)" : "No special relation (neutral)";
    const years = []; for (let y = 1936; y <= HY; y++) if (mod(y - 4, 12) === bi) years.push(y);
    const rows = HM.map((M) => { const t = monthTone(bi, M.bi); return `<tr><td>${A[M.bi].name} month</td><td>${md(M.start)} – ${md(M.end)}</td><td>${pLink(M.pillar)}</td><td>${t.tags.length ? t.tags.map(([c, x]) => `<span class="pill ${c}">${x}</span>`).join(" ") : `<span class="muted">neutral</span>`}</td></tr>`; }).join("");
    const best = HM.filter((M) => monthTone(bi, M.bi).tone === "good"), worst = HM.filter((M) => monthTone(bi, M.bi).tone === "bad"), minor = HM.filter((M) => monthTone(bi, M.bi).tone === "mid");
    const clashDays = []; for (let d = newYear(HY); clashDays.length < 4; d = L.addDays(d, 1)) if (L.dayInfo(d).dp.branch === B[(bi + 6) % 12]) clashDays.push(d);
    const blogPost = post(horoPosts[Math.floor(bi / 4)], `Chinese horoscope 2027: ${A.slice(Math.floor(bi / 4) * 4, Math.floor(bi / 4) * 4 + 4).map((x) => x.name).join(", ").replace(/, ([^,]+)$/, " and $1")}`);
    const body = `
<div class="facts"><div><span>Relation to ${HY}</span><b>${esc(relLabel)}</b></div><div><span>Your element</span><b>${a.element} (fixed)</b></div><div><span>Year</span><b>${HF.label} · ${HF.title}</b></div><div><span>Match with the Goat</span><b><a href="${u(pairPath(bi, HF.bi))}">${relations(bi, HF.bi).score}/100</a></b></div></div>
<p>The Year of the ${HF.title} (${HF.label}) runs from <b>${fmtLong(newYear(HY))}</b> to ${fmtLong(L.addDays(newYear(HY + 1), -1))}. Here is what it holds for people born in a Year of the ${a.name}.</p>
<p>${esc(HOROSCOPE_2027[bi])}</p>
${ts ? `<section class="card"><h2>The ${a.name} and Tai Sui in ${HY}</h2><ul>${ts.kinds.map((k, j) => `<li><b>${esc(k)}:</b> ${esc(ts.notes[j])}</li>`).join("")}</ul><p class="small">${post("tai-sui-2027", "Tai Sui 2027: who offends the Grand Duke") ?? "Tai Sui is the Grand Duke of the year"}; signs in conflict with the year's branch are said to need extra care.</p></section>` : ""}
<section class="card"><h2>${a.name} month by month in ${HY}</h2><p>Astrologers read the year by solar months, which start around the 4th to 8th of each Gregorian month. Each month's branch meets yours in one of the traditional relations:</p>
${tblRegion(`${a.name} months ${HY}`, `<table class="tbl"><thead><tr><th scope="col">Month</th><th scope="col">Dates</th><th scope="col">Pillar</th><th scope="col">Relation to the ${a.name}</th></tr></thead><tbody>${rows}</tbody></table>`)}
<ul>${best.length ? `<li><b>Most supportive:</b> ${best.map((M) => `the ${A[M.bi].name} month (${md(M.start)} – ${md(M.end)})`).join(", ")}.</li>` : ""}${worst.length ? `<li><b>Most demanding:</b> ${worst.map((M) => `the ${A[M.bi].name} month (${md(M.start)} – ${md(M.end)}), your clash`).join(", ")}.</li>` : ""}${minor.length ? `<li><b>Minor friction:</b> ${minor.map((M) => `the ${A[M.bi].name} month`).join(", ")}.</li>` : ""}</ul></section>
<section class="card"><h2>Born in the Year of the ${a.name}</h2>${tblRegion(`${a.name} birth years`, `<table class="tbl"><thead><tr><th scope="col">Birth year</th><th scope="col">Sign</th><th scope="col">Lunar age in ${HY}</th></tr></thead><tbody>${years.slice().reverse().map((y) => `<tr><td>${zyLink(y, String(y))}</td><td>${yearInfo(y).title}</td><td>${HY - y + 1}</td></tr>`).join("")}</tbody></table>`)}
<p class="small muted">The zodiac year starts at Chinese New Year: if you were born in January or early February, check that you belong to the ${a.name}.</p></section>
<section class="card"><h2>Days to handle with care</h2><p>Every 12th day is a ${A[(bi + 6) % 12].name} day, which clashes with the ${a.name}. The first ones of the year: ${clashDays.map((d) => isoLink(d, fmtShort(d))).join(", ")}. For important dates, the <a href="${u("auspicious-days/")}">auspicious days finder</a> skips your clash days automatically.</p>
<p>The ${a.name}'s strengths this year are its usual ones: ${esc(a.strengths)}. Watch out for the old weak spots too: ${esc(a.watch)}.</p></section>
${[blogPost, post("year-of-the-fire-goat-2027", "The Year of the Fire Goat 2027")].filter(Boolean).length ? `<p class="small">Read more: ${[blogPost, post("year-of-the-fire-goat-2027", "The Year of the Fire Goat 2027")].filter(Boolean).join(" · ")}.</p>` : ""}
<p>${animalLink(bi)} personality and years · <a href="${u(pairPath(bi, HF.bi))}">${a.name} and Goat compatibility</a> · <a href="${u(`chinese-new-year/${HY}/`)}">Chinese New Year ${HY}</a></p>
${pager(horoLink((bi + 11) % 12, `← ${A[(bi + 11) % 12].name} 2027`), `<a href="${u(horoPath())}">All 12 signs</a>`, horoLink((bi + 1) % 12, `${A[(bi + 1) % 12].name} 2027 →`))}`;
    page({ p: horoPath(bi), title: `${a.name} Chinese Horoscope ${HY}: Fire Goat Year Forecast`, h1: `${a.name} Horoscope ${HY}`,
      desc: `Chinese horoscope ${HY} for the ${a.name}: ${relLabel.toLowerCase()} with the Fire Goat year, month-by-month outlook, best and hardest months, and clash days.`,
      lead: `Year of the ${HF.title}: ${esc(relLabel)} for the ${a.name}.`, body, crumbs: [[horoPath(), `Chinese horoscope ${HY}`]], crumbName: a.name });
  }
  function horoIndex() {
    const body = `<p>The Year of the ${HF.title} (${HF.label}, ${esc(HF.naYin)}) begins on <b>${fmtLong(newYear(HY))}</b> and ends on ${fmtLong(L.addDays(newYear(HY + 1), -1))}. Each sign's outlook starts from how its animal meets the Goat: trine and harmony bring support, clash, harm and punishment bring friction. Pick your sign:</p>
<div class="zgrid">${A.map((a, bi) => { const ts = L.taiSui(HF.bi).find((t) => t.bi === bi), r = relations(bi, HF.bi); const lab = ts ? ts.kinds[0].replace(/ \(.*\)$/, "") : r.trine >= 0 ? "Wood trine: supported" : r.harmony ? "Six Harmony: supported" : "Neutral year"; return `<a class="zc" href="${u(horoPath(bi))}"><b>${a.name}</b><span>${lab}</span><small>${esc(HOROSCOPE_2027[bi].split(". ")[0])}.</small></a>`; }).join("")}</div>
<section class="card"><h2>The solar months of ${HY}</h2>${tblRegion(`Solar months ${HY}`, `<table class="tbl"><thead><tr><th scope="col">Month</th><th scope="col">Dates</th><th scope="col">Pillar</th><th scope="col">Starts with</th></tr></thead><tbody>${HM.map((M) => `<tr><td>${A[M.bi].name}</td><td>${md(M.start)} – ${md(M.end)}</td><td>${pLink(M.pillar)}</td><td>${termLink(M.term.name)}</td></tr>`).join("")}</tbody></table>`)}</section>
<section class="card"><h2>About these forecasts</h2><p>A forecast by birth-year sign is the broadest reading in Chinese astrology: everyone born in the same year gets the same one. The relations and months here are calculated from the traditional branch relations; the short texts are ${esc(NAME)}'s own summary. For a personal reading, see your <a href="${u("bazi/")}">BaZi chart</a>.</p></section>
${postSentence(horoPosts.map((s, j) => [s, `Horoscope 2027: ${A.slice(j * 4, j * 4 + 4).map((x) => x.name).join(", ")}`]).concat([["tai-sui-2027", "Tai Sui 2027"]]))}`;
    page({ p: horoPath(), title: `Chinese Horoscope ${HY}: All 12 Signs in the Fire Goat Year`, h1: `Chinese Horoscope ${HY}`,
      desc: `Chinese horoscope ${HY} for all 12 zodiac signs in the Year of the Fire Goat: each sign's relation to the year, best and hardest months and clash days.`,
      lead: `The Year of the ${HF.title} begins on <b>${fmtLong(newYear(HY))}</b>. How does your sign meet it?`, body });
  }

  // ================= Run =================
  dayMasterIndex(); S.forEach((_, s) => dayMasterPage(s));
  godIndex(); GODS.forEach(godPage);
  pillarIndex(); for (let i = 0; i < 60; i++) pillarPage(i);
  termIndex(); TERM_ORDER.forEach(termPage);
  hourIndex(); A.forEach((_, bi) => hourPage(bi));
  kuaIndex(); KUAS.forEach(kuaPage);
  festIndex(); for (const f of FESTIVAL_TEXT) { festHub(f); FEST_YEARS.forEach((G) => { if (hasYearPage(f, G)) festYearPage(f, G); }); }
  horoIndex(); A.forEach((_, bi) => horoPage(bi));
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
