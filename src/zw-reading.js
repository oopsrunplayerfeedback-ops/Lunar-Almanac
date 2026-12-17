// A plain-English reading layer for the Zi Wei Dou Shu chart: a simple, open tally of the traditional rules
// (star brightness, lucky and malefic stars, the Four Transformations, Xun and Jie, the three directions and
// four corners), the life-area profile, a timeline of the 10-year periods, a month-by-month outlook, and the
// flying transformations of each palace. The tally is a reading aid, not a prediction.

import { PALACES, MAJOR_STARS } from "./data/ziwei.js";

export const BR_PTS = { Exalted: 3, Prosperous: 2, Favorable: 1, Neutral: 0, Weak: -2 };
export const TR_PTS = { "Hua Lu": 2, "Hua Quan": 1, "Hua Ke": 1, "Hua Ji": -2 };
const LUCKY = ["Left Assistant", "Right Assistant", "Literary Glory", "Literary Melody", "Celestial Leader", "Celestial Halberd", "Prosperity", "Celestial Horse"];
const MALEFIC = ["Sword Ram", "Spinning Top", "Fire Star", "Bell Star", "Earthly Void", "Earthly Robber"];
const VOID_FACTOR = 0.6;
// How much each palace of the "three directions and four corners" counts: the palace itself, its opposite
// palace and its two trine palaces.
export const DIR_W = { 0: 1, 6: 0.5, 4: 0.25, 8: 0.25 };
// Raw tallies are centered on the typical palace and scaled so that nearly all palaces land between −10 and +10
// (calibrated on 36,000 palaces of 3,000 random charts: 0 is the median palace).
const CENTER = 2.5, SCALE = 0.8;

export const short = (n) => n.replace(" Palace", "").replace("Friends/Subordinates", "Friends").replace("Fortune/Virtue", "Fortune");
export const AREA = { "Life Palace": "you and your direction", Siblings: "siblings and peers", Spouse: "your partner and marriage", Children: "children and creative projects", Wealth: "money", Health: "health and stamina", Travel: "travel and life outside", "Friends/Subordinates": "friends, colleagues and staff", Career: "career", Property: "home and property", "Fortune/Virtue": "inner peace and enjoyment", Parents: "parents, bosses and paperwork" };
// Short labels for charts and lists, in everyday words.
export const LABEL = { "Life Palace": "Self", Siblings: "Siblings", Spouse: "Partner", Children: "Children", Wealth: "Money", Health: "Health", Travel: "Travel", "Friends/Subordinates": "Friends", Career: "Career", Property: "Home", "Fortune/Virtue": "Inner life", Parents: "Parents" };
const BODY_TEXT = {
  "Life Palace": "Your Body palace shares the Life palace, so the person you are at the start is largely who you stay: your own choices drive the story.",
  Spouse: "Your Body palace is the Spouse palace: a partner and close relationships shape the second half of life.",
  Wealth: "Your Body palace is the Wealth palace: earning and managing money becomes a central theme as you mature.",
  Travel: "Your Body palace is the Travel palace: moves, travel and life away from home shape who you become.",
  Career: "Your Body palace is the Career palace: work and achievement are how you grow into yourself.",
  "Fortune/Virtue": "Your Body palace is the Fortune palace: contentment, interests and an inner life matter more with age.",
};
const FLY_VERB = { "Hua Lu": "brings opportunity and ease to", "Hua Quan": "brings drive and control to", "Hua Ke": "brings a good name and helpful people to", "Hua Ji": "brings worry, and your closest attention, to" };
const firstSentence = (t) => (t || "").split(/(?<=\.)\s/)[0];
const round1 = (x) => Math.round(x * 10) / 10;

/** The points a palace earns on its own, item by item. */
export function ownTally(ch, i, { borrow = true } = {}) {
  const P = ch.palaces[i], parts = [];
  const majors = P.stars.filter((s) => s.kind === "major");
  if (majors.length) for (const s of majors) parts.push([`${s.name} (${(s.brightness || "no brightness").toLowerCase()})`, BR_PTS[s.brightness] ?? 0]);
  else if (borrow) for (const s of ch.palaces[(i + 6) % 12].stars.filter((x) => x.kind === "major")) parts.push([`${s.name}, borrowed from the opposite palace (${(s.brightness || "no brightness").toLowerCase()})`, (BR_PTS[s.brightness] ?? 0) * 0.5]);
  for (const s of P.stars) {
    if (s.transformation) parts.push([`natal ${s.transformation} on ${s.name}`, TR_PTS[s.transformation] ?? 0]);
    if (s.kind === "minor" && LUCKY.includes(s.name)) parts.push([s.name, 1]);
    if (s.kind === "minor" && MALEFIC.includes(s.name)) parts.push([s.name, -1]);
  }
  let sum = parts.reduce((a, [, v]) => a + v, 0);
  const voided = P.tuan || P.triet;
  if (voided) sum *= VOID_FACTOR;
  return { parts, sum, voided };
}

/** A palace read with its three directions and four corners: its own tally plus the weighted tallies of its opposite and trine palaces. */
export function palaceScore(ch, i) {
  const by = [0, 6, 4, 8].map((d) => { const k = (i + d) % 12; return { d, k, w: DIR_W[d], t: ownTally(ch, k, { borrow: d === 0 }) }; });
  const raw = by.reduce((a, x) => a + x.w * x.t.sum, 0);
  return { score: norm(raw), raw, by };
}
const clamp = (x) => Math.max(-10, Math.min(10, round1(x)));
const norm = (raw) => clamp((raw - CENTER) / SCALE);

export function band(score) {
  if (score >= 4) return { key: "strong", word: "Strong" };
  if (score >= 1.5) return { key: "good", word: "Supportive" };
  if (score > -1.5) return { key: "mixed", word: "Mixed" };
  if (score > -4.5) return { key: "care", word: "Needs care" };
  return { key: "hard", word: "Testing" };
}

/** Points from transformations (or stars) that land in palace k, as seen from palace i (same, opposite or trine). */
function dirWeight(i, k) { return DIR_W[(((k - i) % 12) + 12) % 12] ?? 0; }
function layerPts(i, trs, stars = []) {
  const parts = [];
  for (const t of trs) if (t.palaceIndex != null) { const w = dirWeight(i, t.palaceIndex); if (w) parts.push([`${t.type} on ${t.star} in ${short(t.palace)}`, TR_PTS[t.type] * w]); }
  for (const s of stars) { const w = dirWeight(i, s.k); if (w && s.pts) parts.push([s.label, s.pts * w]); }
  return parts;
}

/** Score of a 10-year period: its palace, plus the period's own Four Transformations around it. */
export function decadeScore(ch, d, trs) {
  const base = palaceScore(ch, d.palaceIndex), parts = layerPts(d.palaceIndex, trs);
  const raw = base.raw + parts.reduce((a, [, v]) => a + v, 0);
  return { score: norm(raw), base, parts };
}

/** Yearly stars as point items with their palace (lucky +1, malefic −1; the yearly transformations are handled apart). */
export function yearlyStarItems(yearly) {
  const out = [];
  yearly.forEach((list, k) => list.forEach((y) => { if (y.kind === "star" && y.group) out.push({ k, label: `yearly ${y.name}`, pts: y.group === "auspicious" ? 1 : -1 }); }));
  return out;
}

/** Score of a palace in a given year (used for the year palace and the month palaces). */
export function yearLayerScore(ch, i, yl, yStars) {
  const base = palaceScore(ch, i), parts = layerPts(i, yl.transformations, yStars);
  const raw = base.raw + parts.reduce((a, [, v]) => a + v, 0);
  return { score: norm(raw), base, parts };
}

/** Flying transformations of palace i: where the four transformations of its stem land. */
export function flying(TV, ch, i) {
  try { return TV.flyingTransformations(ch, i) || []; } catch { return []; }
}
export function flyingSentence(ch, i, f) {
  const from = ch.palaces[i];
  if (f.palaceIndex == null) return `${f.type} goes to ${f.star}, which is not in the chart.`;
  if (f.self) return `${f.type} lands back in this palace (self-transformation, ${f.type === "Hua Ji" ? "自化忌" : f.type === "Hua Lu" ? "自化祿" : f.type === "Hua Quan" ? "自化權" : "自化科"}): ${f.type === "Hua Ji" ? "what it gains here tends to slip away, so it needs steady attention" : "it gives freely of what it has, but the benefit can be short-lived"}.`;
  return `${f.type} flies to ${f.star} in ${short(f.palace)}: from ${AREA[from.name] || `the ${short(from.name)} palace`}, it ${FLY_VERB[f.type]} ${AREA[f.palace] || `the ${short(f.palace)} palace`}.`;
}

/** Arrows from palace i to where its flying transformations land, drawn on the same 100 × 100 frame as the triangle lines. */
const ANCHOR = { 5: [0, 0], 6: [25, 0], 7: [75, 0], 8: [100, 0], 9: [100, 25], 10: [100, 75], 11: [100, 100], 0: [75, 100], 1: [25, 100], 2: [0, 100], 3: [0, 75], 4: [0, 25] };
const TR_CLS = { "Hua Lu": "lu", "Hua Quan": "quan", "Hua Ke": "ke", "Hua Ji": "ji" };
export function flyingSvg(i, fl) {
  const [x0, y0] = ANCHOR[i], seen = {};
  const marks = fl.filter((f) => f.palaceIndex != null).map((f) => {
    const cls = TR_CLS[f.type];
    if (f.self) { const n = (seen[i] = (seen[i] || 0) + 1); return `<circle cx="${x0}" cy="${y0}" r="${3 + n * 2.2}" class="fly ${cls}"/>`; }
    const [x1, y1] = ANCHOR[f.palaceIndex], n = (seen[f.palaceIndex] = (seen[f.palaceIndex] || 0) + 1);
    // Bend each arrow a little through the middle so arrows to the same palace stay apart.
    const mx = 50 + (x0 + x1 - 100) * 0.15 + (n - 1) * 4, my = 50 + (y0 + y1 - 100) * 0.15 + (n - 1) * 4;
    return `<path d="M${x0},${y0} Q${mx},${my} ${x1},${y1}" class="fly ${cls}"/><circle cx="${x1}" cy="${y1}" r="2.2" class="fly-end ${cls}"/>`;
  }).join("");
  return `<svg class="tv-lines tv-fly" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${marks}</svg>`;
}

/** The "chart at a glance" summary: a handful of plain-English findings. */
export function glance(ch, { scores, decade, decScore, yl, yearScore, viewYear, pats, facts }) {
  const L = ch.palaces[ch.lifePalace], B = ch.palaces[ch.bodyPalace];
  const lm = L.stars.filter((s) => s.kind === "major"), opp = ch.palaces[(ch.lifePalace + 6) % 12];
  const read = lm.length ? lm : opp.stars.filter((s) => s.kind === "major");
  const core = read.length
    ? `${lm.length ? "" : `Your Life palace has no major star, so it borrows from the opposite ${short(opp.name)} palace. `}${read.map((s) => `<b>${s.name}</b>${s.brightness ? ` (${s.brightness.toLowerCase()})` : ""}: ${firstSentence(MAJOR_STARS[s.name]?.text)}`).join(" ")}`
    : "Your Life palace and its opposite palace hold no major star, so the trine palaces and minor stars carry more weight.";
  const order = scores.map((s, k) => ({ k, s: s.score })).sort((a, b) => b.s - a.s);
  const top = order.slice(0, 3), low = order.slice(-2).reverse();
  const nm = (k) => LABEL[ch.palaces[k].name];
  const natal = [];
  for (const P of ch.palaces) for (const s of P.stars) if (s.transformation) natal.push({ t: s.transformation, star: s.name, P });
  const ORDER = ["Hua Lu", "Hua Quan", "Hua Ke", "Hua Ji"];
  natal.sort((a, b) => ORDER.indexOf(a.t) - ORDER.indexOf(b.t));
  const lu = yl.transformations.find((t) => t.type === "Hua Lu"), ji = yl.transformations.find((t) => t.type === "Hua Ji");
  const items = [
    ["Your core", core],
    ["How you grow", BODY_TEXT[B.name] || `Your Body palace is the ${short(B.name)} palace.`],
    ["Strongest areas", `${top.map((x) => `<b>${nm(x.k)}</b> (${fmt(x.s)})`).join(", ")}. These palaces and the palaces around them gather the most bright stars, helpers and good transformations.`],
    ["Handle with care", `${low.map((x) => `<b>${nm(x.k)}</b> (${fmt(x.s)})`).join(" and ")}. Here the tally leans toward weak stars, malefic stars or Hua Ji: areas that reward patience and planning rather than ones to fear.`],
    ["Birth-year transformations", natal.length ? natal.map((n) => `${n.t} on ${n.star} (${short(n.P.name)}) ${FLY_VERB[n.t]} ${AREA[n.P.name] || `the ${short(n.P.name)} palace`}.`).join(" ") : "—"],
  ];
  if (decade) items.push(["This 10-year period", `Ages ${decade.fromAge}–${decade.toAge} (${decade.fromYear}–${decade.toYear}) run through your <b>${short(decade.palace)}</b> palace, so the focus is on ${AREA[ch.palaces[decade.palaceIndex].name]}. Overall: <b>${band(decScore.score).word.toLowerCase()}</b> (${fmt(decScore.score)}).`]);
  if (yearScore == null) items.push([`The year ${viewYear}`, `Before birth: this chart starts in lunar year ${ch.lunar.year}. Choose ${ch.lunar.year} or a later year to read a year.`]);
  else items.push([`The year ${viewYear}`, `The year sits in your <b>${short(yl.yearPalace.palace)}</b> palace (${band(yearScore.score).word.toLowerCase()}, ${fmt(yearScore.score)}).${lu?.palace && ji?.palace ? ` The year's Hua Lu falls in ${short(lu.palace)}, where doors open more easily; its Hua Ji falls in ${short(ji.palace)}, the area to watch.` : lu?.palace ? ` The year's Hua Lu falls in ${short(lu.palace)}, where doors open more easily.` : ji?.palace ? ` The year's Hua Ji falls in ${short(ji.palace)}, the area to watch.` : ""}`]);
  if (facts) items.push(["Your element", `${facts.lifeEl} life in ${/^[AEIOU]/.test(facts.bureauEl) ? "an" : "a"} ${facts.bureauEl} bureau.`]);
  if (pats.length) items.push(["Named patterns", pats.map((x) => `${x.name} (${short(x.palace)})`).join(", ") + "."]);
  return items;
}
export const fmt = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(1);

/** Diverging bar rows (HTML) for the life-area profile. */
export function profileBars(ch, scores, sel) {
  const rows = scores.map((s, k) => ({ k, s: s.score })).sort((a, b) => b.s - a.s);
  return `<div class="zr-bars" role="group" aria-label="Life areas">${rows.map(({ k, s }) => {
    const P = ch.palaces[k], b = band(s), w = Math.min(50, Math.abs(s) * 5);
    return `<button type="button" class="zr-row${k === sel ? " on" : ""}" data-pal="${k}" data-tip="${esc2(tipFor(ch, k, scores[k]))}">
      <span class="zr-lab">${LABEL[P.name]}${LABEL[P.name] !== short(P.name) ? `<small>${short(P.name)} palace</small>` : ""}</span>
      <span class="zr-track"><span class="zr-mid"></span><span class="zr-bar ${s >= 0 ? "pos" : "neg"}" style="${s >= 0 ? `left:50%` : `right:50%`};width:${w}%"></span></span>
      <span class="zr-val">${fmt(s)}</span><span class="zr-word zr-${b.key}">${b.word}</span></button>`;
  }).join("")}</div>`;
}
const esc2 = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export function tipFor(ch, k, sc) {
  const own = sc.by[0].t;
  const lines = own.parts.map(([l, v]) => `${l}: ${fmt(v)}`);
  if (own.voided) lines.push(`Xun/Jie: own total × ${VOID_FACTOR}`);
  const around = sc.by.slice(1).map((x) => `${short(ch.palaces[x.k].name)} ${x.d === 6 ? "(opposite)" : "(trine)"} ${fmt(x.t.sum)} × ${x.w}`);
  return `${short(ch.palaces[k].name)} palace · ${fmt(sc.score)}\n${lines.join("\n") || "No scoring stars of its own"}\nAround it: ${around.join(", ")}`;
}

/** Diverging columns (HTML) for a timeline: items {label, sub, score, on, tip, data}. */
export function columns(items, cls, aria) {
  return `<div class="zr-cols ${cls}" role="group" aria-label="${aria}">${items.map((it) => {
    const h = Math.min(40, Math.abs(it.score) * 4);
    return `<button type="button" class="zr-col${it.on ? " on" : ""}" ${it.data || ""} data-tip="${esc2(it.tip)}"><span class="sr-only">${esc2(it.aria)}. </span>
      <span class="zr-ctrack"><span class="zr-cmid"></span><span class="zr-cbar ${it.score >= 0 ? "pos" : "neg"}" style="${it.score >= 0 ? "bottom:50%" : "top:50%"};height:${h}%"></span><span class="zr-cval ${it.score >= 0 ? "up" : "down"}" style="${it.score >= 0 ? `bottom:calc(50% + ${h}% + 2px)` : `top:calc(50% + ${h}% + 2px)`}">${fmt(it.score)}</span></span>
      <span class="zr-clab">${it.label}</span><span class="zr-csub">${it.sub}</span>${it.on ? `<span class="zr-now">${it.nowText || "Now"}</span>` : ""}</button>`;
  }).join("")}</div>`;
}

export { PALACES };
