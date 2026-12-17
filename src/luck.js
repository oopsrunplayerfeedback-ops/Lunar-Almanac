// A closer reading of each 10-year luck period and each year inside it, for BaZi and Zi Wei Dou Shu.
// The rules are the common textbook ones, kept simple and explained on the page: Ten Gods for the theme of a period,
// a simple day-master strength estimate for its tone, branch interactions with the birth chart for the events,
// and for Zi Wei the palace a period runs through and the Four Transformations of that palace's stem.
import { ZW_SCHOOLS } from "./zw-extra.js";
import { STEMS, STEMS_HAN, BRANCHES, BRANCHES_HAN, STEM_ELEMENT, ELEMENTS, GENERATES, CONTROLS, TEN_GODS, SIX_HARMONY, SIX_HARM, TRINES, PUNISHMENT, ANIMALS } from "./data/bazi.js";
import { PALACES, MAJOR_STARS, TRANSFORMATIONS } from "./data/ziwei.js";
import { esc } from "./ui.js";

// ---------- BaZi ----------
// Main hidden stem of each branch (its "main qi"), used for the branch's Ten God and element.
const BRANCH_MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];
const PARENT = Object.fromEntries(Object.entries(GENERATES).map(([a, b]) => [b, a]));
const CONTROLLER = Object.fromEntries(Object.entries(CONTROLS).map(([a, b]) => [b, a]));

export function tenGodOf(dm, s) {
  const a = STEM_ELEMENT[dm], b = STEM_ELEMENT[s], same = dm % 2 === s % 2;
  if (a === b) return same ? "Friend" : "Rob Wealth";
  if (GENERATES[a] === b) return same ? "Eating God" : "Hurting Officer";
  if (CONTROLS[a] === b) return same ? "Indirect Wealth" : "Direct Wealth";
  if (CONTROLS[b] === a) return same ? "Seven Killings" : "Direct Officer";
  return same ? "Indirect Resource" : "Direct Resource";
}

const LUCK_THEME = {
  "Friend": "Independence and peers. You lean on yourself, team up with equals and meet competition. Good for building your own path; money tends to be shared, so keep joint finances clear.",
  "Rob Wealth": "Boldness and rivalry. Courage and energy run high, and so do spending and competition. Partnerships work best with clear terms in writing.",
  "Eating God": "Talent and enjoyment. An easier, creative stretch for learning a craft, making things and sharing them; the books also link it with children.",
  "Hurting Officer": "Brilliance and restlessness. Ideas, performance and self-expression rise, and so does friction with rules and bosses. Strong for creative or independent work; mind your words.",
  "Indirect Wealth": "Opportunity and moving money. Business, side ventures, travel and a wide circle of contacts. Gains can come quickly and leave just as quickly.",
  "Direct Wealth": "Steady earning and responsibility. Salary, savings, property and careful planning. For men the books also link it with marriage.",
  "Seven Killings": "Pressure that builds strength. Demanding roles, competition and authority; hard work pays off when you stay disciplined and pick your battles.",
  "Direct Officer": "Structure, status and recognition. A stable post, promotion and a good name. For women the books also link it with marriage.",
  "Indirect Resource": "Unusual learning and inner work. Research, spiritual interests and unconventional skills; sometimes solitude or a change of field.",
  "Direct Resource": "Support and study. Qualifications, mentors, a protective boss or parent, and documents or property in your name. A calmer stretch for learning.",
};
const PILLAR_AREA = { year: "family background, elders and your wider circle", month: "career, parents and your working environment", day: "your personal life, partner and home", hour: "children, plans and later years" };
const PILLAR_NAME = { year: "year", month: "month", day: "day", hour: "hour" };
const REL_TEXT = {
  same: (p, a) => `repeats your ${p} branch: the themes of ${a} come to the fore.`,
  clash: (p, a) => `clashes with your ${p} branch: movement and change in ${a}, such as a move, a new job or a shake-up. Unsettling, but it often clears the way.`,
  combine: (p, a) => `combines with your ${p} branch (six harmony): new ties and support in ${a}.`,
  trine: (p, a) => `forms a three-harmony pair with your ${p} branch: cooperation and help in ${a}.`,
  harm: (p, a) => `harms your ${p} branch: small frictions and misunderstandings in ${a}.`,
  punish: (p, a) => `punishes your ${p} branch: pressure, rules or disputes around ${a}; read contracts and paperwork carefully.`,
};
export function branchRel(a, b) {
  const out = [];
  if (a === b) out.push("same");
  if ((a + 6) % 12 === b) out.push("clash");
  if (SIX_HARMONY[a] === b) out.push("combine");
  if (a !== b && TRINES.some((g) => g.includes(a) && g.includes(b))) out.push("trine");
  if (SIX_HARM[a] === b) out.push("harm");
  if (a !== b && PUNISHMENT.some((g) => g.includes(a) && g.includes(b))) out.push("punish");
  return out;
}

// ---------- Day Master strength and the Useful God (用神) ----------
// The weights are the common textbook ones, kept open so a reader can follow them:
// visible stems count 1 each (the Day Master's own stem is left out); each branch counts 1, the month branch 2.5,
// shared among its hidden stems (one: 100%; two: 70/30; three: 60/30/10); then every element is scaled by its state in
// the season of the month branch (旺相休囚死: at its peak ×1.2, rising ×1.1, resting ×1, confined ×0.9, at its lowest ×0.8).
const SHARES = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };
const SEASON_EL = ["Water", "Earth", "Wood", "Wood", "Earth", "Fire", "Fire", "Earth", "Metal", "Metal", "Earth", "Water"];
const SEASON_NAME = ["winter", "late winter", "spring", "spring", "late spring", "summer", "summer", "late summer", "autumn", "autumn", "late autumn", "winter"];
const STATES = [["at its peak", "旺", 1.2], ["rising", "相", 1.1], ["resting", "休", 1], ["confined", "囚", 0.9], ["at its lowest", "死", 0.8]];
/** The state of an element in a season: the season's own element is at its peak, the element it produces rising,
 *  the element that produces it resting, the element that controls it confined and the element it controls at its lowest. */
function stateOf(el, season) {
  if (el === season) return STATES[0];
  if (GENERATES[season] === el) return STATES[1];
  if (GENERATES[el] === season) return STATES[2];
  if (CONTROLS[el] === season) return STATES[3];
  return STATES[4];
}
const ROLE = { companion: "Companion", resource: "Resource", output: "Output", wealth: "Wealth", officer: "Officer" };
const PILLAR_KEYS = ["year", "month", "day", "hour"];
const HE_TU = { Water: "1 and 6", Fire: "2 and 7", Wood: "3 and 8", Metal: "4 and 9", Earth: "5 and 10" };
const DIRECTION = { Wood: "east", Fire: "south", Earth: "the center (and northeast and southwest)", Metal: "west", Water: "north" };
const SEASON_OF = { Wood: "spring", Fire: "summer", Earth: "the last weeks of each season", Metal: "autumn", Water: "winter" };

/** Day Master strength and the five element roles of the support-and-control method (扶抑), with a climate check (调候). */
export function balance(bz) {
  const dm = bz.dayMaster.element, res = PARENT[dm], out = GENERATES[dm], wealth = CONTROLS[dm], officer = CONTROLLER[dm];
  const godOf = { [dm]: "companion", [res]: "resource", [out]: "output", [wealth]: "wealth", [officer]: "officer" };
  const mb = bz.pillars.month.branchIndex, season = SEASON_EL[mb];
  const raw = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  for (const k of PILLAR_KEYS) {
    const P = bz.pillars[k]; if (!P) continue;
    if (k !== "day") raw[P.stemElement] += 1;
    const hs = P.hiddenStems || [], sh = SHARES[hs.length] || [1], wb = k === "month" ? 2.5 : 1;
    if (!hs.length) raw[P.branchElement] += wb;
    hs.forEach((h, i) => { raw[h.element] += wb * sh[i]; });
  }
  const adj = {}; for (const e in raw) adj[e] = raw[e] * stateOf(e, season)[2];
  const total = Object.values(adj).reduce((a, b) => a + b, 0) || 1;
  const pct = {}; for (const e in adj) pct[e] = Math.round((adj[e] / total) * 100);
  const r = (adj[dm] + adj[res]) / total;

  // The three classic tests: season (得令), roots (得地) and helpers among the stems (得势).
  const dmState = stateOf(dm, season), inSeason = dmState[2] >= 1.1;
  const roots = PILLAR_KEYS.filter((k) => bz.pillars[k]?.hiddenStems?.some((h) => h.element === dm));
  const resRoots = PILLAR_KEYS.filter((k) => !roots.includes(k) && bz.pillars[k]?.hiddenStems?.some((h) => h.element === res));
  const helpers = ["year", "month", "hour"].filter((k) => bz.pillars[k] && [dm, res].includes(bz.pillars[k].stemElement));

  // Two of the five elements support the Day Master, so an even chart scores 40%: that is the balance point.
  const kind = r < 0.18 ? "very weak" : r < 0.33 ? "weak" : r <= 0.47 ? "balanced" : r <= 0.65 ? "strong" : "very strong";
  const strongSide = r >= 0.4;
  let useful, favorable, unfavorable, hostile, idle, why;
  if (strongSide) {
    if (adj[res] > adj[dm]) {
      useful = wealth; favorable = out;
      why = `Most of your support comes from ${res}, your Resource element. ${wealth} (Wealth) keeps ${res} in check and gives your strength something to work on, and ${out} (Output) feeds ${wealth}.`;
    } else if (raw[officer] >= 1) {
      useful = officer; favorable = wealth;
      why = `Most of your support comes from ${dm} itself, your Companion element. ${officer} (Officer) disciplines that excess into direction, and ${wealth} (Wealth) feeds ${officer}.`;
    } else {
      useful = out; favorable = wealth;
      why = `Most of your support comes from ${dm} itself, and the chart has little ${officer} to restrain it, so the gentler outlet is ${out} (Output): talent and expression. ${wealth} (Wealth) carries that output on into results.`;
    }
    unfavorable = useful === wealth ? dm : adj[dm] >= adj[res] ? dm : res;
    hostile = unfavorable === dm ? res : dm;
  } else {
    const drain = [out, wealth, officer].reduce((a, b) => (adj[b] > adj[a] ? b : a));
    if (drain === wealth) {
      useful = dm; favorable = res;
      why = `The heaviest weight on your Day Master is ${wealth} (Wealth). ${dm} (Companions) shares that load, and ${res} (Resource) supports you.`;
    } else if (drain === officer) {
      useful = res; favorable = dm;
      why = `The heaviest weight on your Day Master is ${officer} (Officer), the element that controls you. ${res} (Resource) turns that pressure into support, since ${officer} feeds ${res} and ${res} feeds you, and ${dm} (Companions) adds allies.`;
    } else {
      useful = res; favorable = dm;
      why = `The heaviest drain on your Day Master is ${out} (Output). ${res} (Resource) restrains ${out} and restores you, and ${dm} (Companions) adds allies.`;
    }
    unfavorable = CONTROLLER[useful];
    const rest = [out, wealth, officer].filter((e) => e !== unfavorable && e !== useful && e !== favorable);
    hostile = adj[rest[0]] >= adj[rest[1]] ? rest[0] : rest[1];
  }
  idle = Object.keys(raw).find((e) => ![useful, favorable, unfavorable, hostile].includes(e));

  // Climate (调候): a chart born in the heat of summer wants Water, one born in the cold of winter wants Fire.
  let climate = null;
  const hot = [5, 6, 7].includes(mb), cold = [11, 0, 1].includes(mb);
  if (hot || cold) {
    const need = hot ? "Water" : "Fire", lacks = adj[need] / total < 0.12, kindWord = hot ? "summer" : "winter";
    if (lacks) {
      if (need === useful || need === favorable) climate = { need, agree: true, text: `Born in ${kindWord} with little ${need}, the chart is ${hot ? "hot and dry" : "cold"}. The climate method would also call for ${need}, so both methods agree.` };
      else if (need === idle) {
        [favorable, idle] = [need, favorable];
        climate = { need, agree: true, text: `Born in ${kindWord} with little ${need}, the chart is ${hot ? "hot and dry" : "cold"}. The climate method calls for ${need} to ${hot ? "cool and moisten" : "warm"} it, and ${need} also suits your Day Master's strength, so it is listed as the favorable element.` };
      } else climate = { need, agree: false, text: `Born in ${kindWord} with little ${need}, the chart is ${hot ? "hot and dry" : "cold"}. The climate method would add ${need} to ${hot ? "cool" : "warm"} it, while the support-and-control method points away from it. This is a classic point where readers differ; some use ${need} lightly, in surroundings and timing, rather than as the main element.` };
    } else climate = { need, agree: true, text: `Born in ${kindWord}, but the chart already holds some ${need} to ${hot ? "cool" : "warm"} it, so the climate needs no special correction.` };
  }

  // Extreme charts: the classical "follow" (从格) and "dominant" (专旺) patterns reverse the usual advice.
  let special = null;
  if (r < 0.12 && !roots.length) special = `Your Day Master has very little support and no root in the branches. Classical texts call some charts like this "follow" charts (从格): the Day Master gives way to the dominant element, and the usual advice reverses. Only a careful reading can tell; read the roles below with caution.`;
  else if (r > 0.8) special = `Your Day Master is overwhelmingly supported. Classical texts call some charts like this "dominant" charts (专旺): the chart goes with its strength, and the usual advice reverses. Only a careful reading can tell; read the roles below with caution.`;

  const g = (e) => `${e} (${ROLE[godOf[e]]})`;
  const roleWhy = {
    useful: `${g(useful)} balances your chart best.`,
    favorable: `${g(favorable)} ${GENERATES[favorable] === useful ? `feeds ${useful}` : `works alongside ${useful}`}.`,
    unfavorable: strongSide ? `${g(unfavorable)} adds to what is already plentiful${CONTROLS[unfavorable] === useful ? ` and holds back ${useful}` : ""}.` : `${g(unfavorable)} ${CONTROLS[unfavorable] === useful ? `controls ${useful}, the element you need most` : "wears down a Day Master that needs support"}.`,
    hostile: strongSide ? `${g(hostile)} also adds to the excess${GENERATES[hostile] === unfavorable ? ` and feeds ${unfavorable}` : ""}.` : `${g(hostile)} is another drain on a Day Master that needs support.`,
    idle: `${g(idle)} has little effect either way in this chart.`,
  };
  if (climate && climate.need === favorable && favorable !== useful && GENERATES[favorable] !== useful) roleWhy.favorable = `${g(favorable)} ${climate.need === "Water" ? "cools" : "warms"} the chart and suits your Day Master's strength.`;
  const good = [useful, favorable], bad = [unfavorable, hostile];
  const lean = kind === "balanced" ? `, leaning slightly ${strongSide ? "strong" : "weak"}` : "";
  const text = `Your ${dm} Day Master is ${kind}${lean} (${Math.round(r * 100)}% of the weighted chart is ${dm} or ${res}). ${kind === "balanced" ? "A balanced chart swings less, so these roles are milder than usual. " : ""}${why}`;
  return { kind, ratio: r, strongSide, pct, raw, adj, season, seasonName: SEASON_NAME[mb], dmState, inSeason, roots, resRoots, helpers,
    useful, favorable, unfavorable, hostile, idle, good, bad, godOf, climate, special, why, roleWhy, text };
}
const rateEl = (B, el) => (B.good.includes(el) ? 1 : B.bad.includes(el) ? -1 : 0);
function tone(B, stemEl, branchEl) {
  const s = rateEl(B, stemEl) + 1.5 * rateEl(B, branchEl);
  return s >= 1.5 ? { c: "good", t: "Supportive" } : s <= -1.5 ? { c: "bad", t: "Demanding" } : { c: "mid", t: "Mixed" };
}
const tonePill = (t) => `<span class="pill lk-${t.c}">${t.t}</span>`;
const elSpan = (el) => `<b class="el-tag"><i style="background:${ELEMENTS[el].color}" aria-hidden="true"></i>${el}</b>`;
const natalBranches = (bz) => ["year", "month", "day", "hour"].filter((k) => bz.pillars[k]).map((k) => [k, bz.pillars[k].branchIndex]);

/** Tone of every luck pillar, for the row of pillars. */
export function luckTones(bz) { const B = balance(bz); return bz.luck.pillars.map((L) => tone(B, L.stemElement, L.branchElement)); }

function yearRows(bz, B, from, to, now) {
  const dm = STEMS.indexOf(bz.dayMaster.stem), yb = bz.pillars.year.branchIndex, db = bz.pillars.day.branchIndex;
  const rows = [];
  for (let y = from; y <= to; y++) {
    const s = (((y - 4) % 10) + 10) % 10, b = (((y - 4) % 12) + 12) % 12, tg = tenGodOf(dm, s), t = tone(B, STEM_ELEMENT[s], STEM_ELEMENT[BRANCH_MAIN[b]]);
    const notes = [];
    if (b === yb) notes.push("Your own animal year (Ben Ming Nian): traditionally a year to move carefully.");
    if ((b + 6) % 12 === yb) notes.push("Clashes with your birth-year animal (Tai Sui): changes around family and your wider circle.");
    if ((b + 6) % 12 === db && db !== yb) notes.push("Clashes with your day branch: change at home or in a relationship.");
    if (SIX_HARMONY[b] === db) notes.push("Combines with your day branch: a warm year for relationships.");
    if (SIX_HARMONY[b] === yb && SIX_HARMONY[b] !== db) notes.push("Combines with your year branch: help from family and friends.");
    rows.push(`<tr${y === now ? ' class="hl"' : ""}><td>${y}</td><td>${STEMS[s]} ${BRANCHES[b]} <span class="han">${STEMS_HAN[s]}${BRANCHES_HAN[b]}</span><br><small class="muted">${ANIMALS[b].name}</small></td><td>${tg}</td><td>${tonePill(t)}</td><td class="small">${notes.join(" ") || "—"}</td></tr>`);
  }
  return rows.join("");
}

/** The full reading of one luck pillar. */
export function luckDetail(bz, i, now = new Date().getFullYear()) {
  const L = bz.luck.pillars[i], B = balance(bz), dm = STEMS.indexOf(bz.dayMaster.stem);
  const btg = tenGodOf(dm, BRANCH_MAIN[L.branchIndex]), t = tone(B, L.stemElement, L.branchElement);
  const rels = natalBranches(bz).flatMap(([k, nb]) => branchRel(L.branchIndex, nb).map((r) => `<li>The ${L.branch} branch ${REL_TEXT[r](PILLAR_NAME[k], PILLAR_AREA[k])}</li>`));
  const span = L.fromYear != null ? `${L.fromYear}–${L.toYear}` : "";
  const cur = L.fromYear != null && now >= L.fromYear && now <= L.toYear;
  return `<div class="lk-detail">
    <h4>${cur ? "Now: " : ""}${L.label} <span class="han">${STEMS_HAN[L.stemIndex]}${BRANCHES_HAN[L.branchIndex]}</span> · ages ${L.fromAge}–${L.fromAge + 9}${span ? ` · ${span}` : ""} ${tonePill(t)}</h4>
    <p><b>Theme: ${L.tenGod}.</b> ${LUCK_THEME[L.tenGod] || ""}</p>
    <p><b>Underneath: ${btg}.</b> The branch carries ${elSpan(L.branchElement)}; its main hidden stem is your ${btg.toLowerCase()}, which shapes the second half of the period most. ${esc(TEN_GODS[btg] || "")}</p>
    <p class="small"><b>Tone:</b> stem ${elSpan(L.stemElement)} is ${rateEl(B, L.stemElement) > 0 ? "helpful" : rateEl(B, L.stemElement) < 0 ? "demanding" : "neutral"} for your chart; branch ${elSpan(L.branchElement)} is ${rateEl(B, L.branchElement) > 0 ? "helpful" : rateEl(B, L.branchElement) < 0 ? "demanding" : "neutral"}. The branch counts for more, as the books read it. Life stage of your Day Master in this branch: ${esc(L.stage || "—")}.</p>
    ${rels.length ? `<h5>With your birth chart</h5><ul class="small">${rels.join("")}</ul>` : `<p class="small muted">The ${L.branch} branch has no clash, combination or harm with your birth branches: a steadier period.</p>`}
    ${L.fromYear != null ? `<h5>Year by year</h5><div class="tscroll" tabindex="0" role="region" aria-label="Years in this luck period"><table class="tbl lk-years"><tr><th>Year</th><th>Pillar</th><th>Theme</th><th>Tone</th><th>Notes</th></tr>${yearRows(bz, B, L.fromYear, L.toYear, now)}</table></div>
    <p class="muted xs">Each BaZi year begins at Start of Spring, around February 4. The theme is the Ten God of the year's stem; the tone uses the year's stem and the main element of its branch.</p>` : ""}
  </div>`;
}
const PNAME = { year: "year", month: "month", day: "day", hour: "hour" };
const listAnd = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const ROLE_ROWS = [["useful", "Useful God", "用神"], ["favorable", "Favorable God", "喜神"], ["unfavorable", "Unfavorable God", "忌神"], ["hostile", "Hostile God", "仇神"], ["idle", "Idle God", "闲神"]];

export function balanceCard(bz, now = new Date().getFullYear(), base = null) {
  const B = balance(bz), dm = bz.dayMaster.element, pctR = Math.round(B.ratio * 100);
  const seasonTest = `Born in the ${bz.pillars.month.branch} (${ANIMALS[bz.pillars.month.branchIndex].name}) month (${B.seasonName}, ${B.season === "Earth" ? "an" : "a"} ${B.season} season), where ${dm} is ${B.dmState[0]} (${B.dmState[1]}). ${B.inSeason ? "In season: a strong start." : B.dmState[2] === 1 ? "Neither in nor out of season." : "Out of season: a weaker start."}`;
  const res = PARENT[dm], NUM = ["No", "One", "Two", "Three"];
  const resIn = PILLAR_KEYS.filter((k) => bz.pillars[k]?.hiddenStems?.some((h) => h.element === res));
  const branchList = (ks) => `${listAnd(ks.map((k) => PNAME[k]))} branch${ks.length > 1 ? "es" : ""}`;
  const rootTest = (B.roots.length ? `${dm} has a root in the ${branchList(B.roots)}${B.roots.some((k) => k === "day" || k === "month") ? ", where roots count most" : ""}.` : `No ${dm} root in any branch${resIn.length ? "" : `: a "floating" Day Master, a sign of weakness`}.`)
    + (resIn.length ? ` Its Resource element, ${res}, sits in the ${branchList(resIn)}.` : "");
  const others = bz.pillars.hour ? 3 : 2;
  const helpTest = B.helpers.length ? `${NUM[B.helpers.length]} of the other ${others === 3 ? "three" : "two"} stems (the ${listAnd(B.helpers.map((k) => PNAME[k]))} stem${B.helpers.length > 1 ? "s" : ""}) ${B.helpers.length > 1 ? "are" : "is"} ${dm} or ${res}.` : `None of the other ${others === 3 ? "three" : "two"} stems is ${dm} or ${res}.`;
  const goodLuck = bz.luck.pillars.filter((L) => tone(B, L.stemElement, L.branchElement).c === "good");
  const luckLine = goodLuck.length ? `<p class="small"><b>Supportive luck periods:</b> ${goodLuck.map((L) => `${L.label} (${L.fromYear != null ? `${L.fromYear}–${L.toYear}, ` : ""}ages ${L.fromAge}–${L.fromAge + 9})${L.fromYear != null && now >= L.fromYear && now <= L.toYear ? " <b>now</b>" : ""}`).join(" · ")}. These bring ${listAnd(B.good)}, mainly in the branch, which counts most.</p>` : `<p class="small">None of your 10-year periods is clearly supportive, so the yearly pillars matter more for timing: years that bring ${listAnd(B.good)} are the ones to watch.</p>`;
  const U = B.useful, F = B.favorable;
  return `<h3>Useful God (Yong Shen) and favorable elements</h3>
    ${B.special ? `<p class="warn small">${B.special}</p>` : ""}
    <p class="ug-lead">Your Useful God is ${elSpan(U)}, helped by ${elSpan(F)}. Go easy on ${elSpan(B.unfavorable)} and ${elSpan(B.hostile)}.</p>
    <p>${B.text}</p>
    <ul class="ug-roles" aria-label="The five element roles in your chart">
    ${ROLE_ROWS.map(([k, n, h]) => `<li class="ug-${k}"><span class="ug-k">${n} <span class="han">${h}</span></span><span class="ug-e">${elSpan(B[k])}</span><span class="ug-w small">${B.roleWhy[k]}</span></li>`).join("")}
    </ul>
    <h4>How strong is your Day Master?</h4>
    <div class="bar ug-meter"><span>Support</span><div><i style="width:${pctR}%;background:${ELEMENTS[dm].color}"></i></div><b>${pctR}%</b></div>
    <p class="muted xs">Two of the five elements support you, so an even chart scores 40%. Under 18% very weak · 18–33% weak · 33–47% balanced · 47–65% strong · over 65% very strong.</p>
    <ul class="small"><li><b>Season (得令):</b> ${seasonTest}</li><li><b>Roots (得地):</b> ${rootTest}</li><li><b>Helpers (得势):</b> ${helpTest}</li></ul>
    ${B.climate ? `<p class="small"><b>Climate check (调候):</b> ${B.climate.text}</p>` : ""}
    <h4>Using ${U} and ${F}</h4>
    <ul class="small">
      <li><b>Colors:</b> ${ELEMENTS[U].colors} for ${U}; ${ELEMENTS[F].colors} for ${F}.</li>
      <li><b>Directions:</b> ${DIRECTION[U]} for ${U}; ${DIRECTION[F]} for ${F}.</li>
      <li><b>Seasons:</b> ${U} is strongest in ${SEASON_OF[U]}, ${F} in ${SEASON_OF[F]}.</li>
      <li><b>Numbers (He Tu):</b> ${HE_TU[U]} for ${U}; ${HE_TU[F]} for ${F}.</li>
    </ul>
    ${luckLine}
    <p class="muted small">This is the support-and-control method (扶抑) with a climate check, worked out with open weights: stems count 1, each branch 1 (the month branch 2.5) shared among its hidden stems, and every element scaled by its state in the season. Masters also weigh combinations, clashes and special patterns, and can name a different Useful God; read it as a well-reasoned starting point.${base ? ` <a href="${base}methodology/#bazi-useful-god">How we calculate it</a>.` : ""}</p>`;
}

/** Weighted element shares (percent) for the bars on the BaZi page. */
export function elementShares(bz) { return balance(bz).pct; }

// ---------- Zi Wei Dou Shu ----------
const TR_KEYS = [["loc", "Hua Lu"], ["quyen", "Hua Quan"], ["khoa", "Hua Ke"], ["ky", "Hua Ji"]];
const PALACE_AREA = { "Life Palace": "you and your direction", Siblings: "siblings and peers", Spouse: "your partner and marriage", Children: "children and creative projects", Wealth: "money", Health: "health and stamina", Travel: "travel and life outside", "Friends/Subordinates": "friends, colleagues and staff", Career: "career", Property: "home and property", "Fortune/Virtue": "inner peace and enjoyment", Parents: "parents, bosses and paperwork" };
const TR_VERB = { "Hua Lu": "brings opportunity and ease to", "Hua Quan": "brings drive and control to", "Hua Ke": "brings a good name and helpful people to", "Hua Ji": "brings hurdles, worry and your closest attention to" };
const short = (n) => n.replace(" Palace", "").replace("Friends/Subordinates", "Friends").replace("Fortune/Virtue", "Fortune");

/** The Four Transformations of a stem (English stem name), with the natal palace each star sits in. */
export function transformationsOf(ch, TV, stemIdx) {
  const t = TV.tuHoaTheoPhai(stemIdx, ZW_SCHOOLS.transformations); if (!t) return [];
  return TR_KEYS.map(([k, type]) => {
    const vi = t[k]; let star = vi, pal = null;
    for (const P of ch.palaces) { const s = P.stars.find((x) => x.nameVi === vi); if (s) { star = s.name; pal = P; break; } }
    return { type, star, palace: pal ? pal.name : null, palaceIndex: pal ? pal.index : null };
  });
}
const firstSentence = (t) => (t || "").split(/(?<=\.)\s/)[0];

export function zwDecadeDetail(ch, TV, d, now = new Date().getFullYear()) {
  const P = ch.palaces[d.palaceIndex], info = PALACES[P.name] || {}, stem = STEMS.indexOf(P.stemBranch.split(" ")[0]);
  const majors = P.stars.filter((s) => s.kind === "major"), opp = ch.palaces[(d.palaceIndex + 6) % 12];
  const read = majors.length ? majors : opp.stars.filter((s) => s.kind === "major");
  const tr = transformationsOf(ch, TV, stem);
  const tri = [4, 8].map((k) => ch.palaces[(d.palaceIndex + k) % 12]);
  const cur = now >= d.fromYear && now <= d.toYear;
  const years = [];
  for (let y = d.fromYear; y <= d.toYear; y++) {
    const b = (((y - 4) % 12) + 12) % 12, s = (((y - 4) % 10) + 10) % 10, YP = ch.palaces[b], ytr = transformationsOf(ch, TV, s);
    const lu = ytr.find((x) => x.type === "Hua Lu"), ji = ytr.find((x) => x.type === "Hua Ji"), mj = YP.stars.filter((x) => x.kind === "major").map((x) => x.name);
    years.push(`<tr${y === now ? ' class="hl"' : ""}><td>${y}</td><td>${y - ch.lunar.year + 1}</td><td>${short(YP.name)}${mj.length ? `<br><small class="muted">${mj.join(", ")}</small>` : ""}</td><td class="small">${lu ? `${lu.star}${lu.palace ? ` → ${short(lu.palace)}` : ""}` : "—"}</td><td class="small">${ji ? `${ji.star}${ji.palace ? ` → ${short(ji.palace)}` : ""}` : "—"}</td></tr>`);
  }
  return `<div class="lk-detail">
    <h4>${cur ? "Now: " : ""}Ages ${d.fromAge}–${d.toAge} · ${d.fromYear}–${d.toYear} · ${short(P.name)} palace <span class="muted">(${P.stemBranch})</span></h4>
    <p><b>Where this period runs.</b> ${esc(info.text || "")} For ten years this palace acts as your Life palace, so the focus is on ${PALACE_AREA[P.name] || "its themes"}.</p>
    <p><b>${majors.length ? "Stars here" : `No major star here, so the books read the opposite palace (${short(opp.name)})`}:</b> ${read.length ? read.map((s) => `${s.name}${s.brightness ? ` (${s.brightness.toLowerCase()})` : ""}${s.transformation ? `, natal ${s.transformation}` : ""}: ${esc(firstSentence(MAJOR_STARS[s.name]?.text))}`).join(" ") : "—"}</p>
    <h5>The period's Four Transformations (stem ${STEMS[stem]})</h5>
    <ul class="small">${tr.map((x) => `<li><b>${x.type}</b> on ${x.star}${x.palace ? ` in your ${short(x.palace)} palace ${TR_VERB[x.type]} ${PALACE_AREA[x.palace] || "that palace"}.` : "."} <span class="muted">${esc(TRANSFORMATIONS[x.type] || "")}</span></li>`).join("")}</ul>
    <p class="small"><b>Supporting palaces</b> (three-harmony): ${tri.map((q) => `${short(q.name)}${q.stars.some((s) => s.kind === "major") ? ` (${q.stars.filter((s) => s.kind === "major").map((s) => s.name).join(", ")})` : ""}`).join(" and ")}; <b>opposite</b>: ${short(opp.name)}. Their stars also color the period.</p>
    <h5>Year by year</h5><div class="tscroll" tabindex="0" role="region" aria-label="Years in this 10-year period"><table class="tbl lk-years"><tr><th>Year</th><th>Age</th><th>Year palace</th><th>Hua Lu (luck)</th><th>Hua Ji (obstacle)</th></tr>${years.join("")}</table></div>
    <p class="muted xs">Ages by the Chinese count. The year palace is the palace of the year's branch (Tai Sui); the yearly Hua Lu and Hua Ji come from the year's stem and point to the natal palace where that star sits.</p>
  </div>`;
}
