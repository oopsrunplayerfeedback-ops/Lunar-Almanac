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

/** A simple strength estimate of the Day Master and the elements that help or strain it. */
export function balance(bz) {
  const dm = bz.dayMaster.element, res = PARENT[dm], help = [dm, res];
  // Visible stems count 1, branches 1 and the month branch (the season) 2.5; the Day Master's own stem is left out.
  let sup = 0, tot = 0;
  const count = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  for (const [k, ws, wb] of [["year", 1, 1], ["month", 1, 2.5], ["day", 0, 1], ["hour", 1, 1]]) {
    const P = bz.pillars[k]; if (!P) continue;
    if (ws) { tot += ws; count[P.stemElement] += ws; if (help.includes(P.stemElement)) sup += ws; }
    tot += wb; count[P.branchElement] += wb; if (help.includes(P.branchElement)) sup += wb;
  }
  const r = tot ? sup / tot : 0.5, out = GENERATES[dm], wealth = CONTROLS[dm], officer = CONTROLLER[dm];
  if (r > 0.55) return { kind: "strong", ratio: r, good: [out, wealth, officer], bad: [res, dm],
    text: `Your ${dm} Day Master is well supported (${Math.round(r * 100)}% of the weighted chart is ${dm} or ${res}). Textbooks then favor elements that use that strength: ${out} (expression), ${wealth} (wealth) and ${officer} (discipline). More ${dm} and ${res} adds to what is already plentiful.` };
  if (r < 0.45) return { kind: "weak", ratio: r, good: [res, dm], bad: [officer, wealth, out],
    text: `Your ${dm} Day Master has little support (${Math.round(r * 100)}% of the weighted chart is ${dm} or ${res}). Textbooks then favor ${res} (support) and ${dm} (allies); ${officer}, ${wealth} and ${out} make heavier demands on you.` };
  const els = Object.keys(count), lo = Math.min(...els.map((e) => count[e])), hi = Math.max(...els.map((e) => count[e]));
  const good = els.filter((e) => count[e] === lo), bad = els.filter((e) => count[e] === hi && !good.includes(e));
  return { kind: "balanced", ratio: r, good, bad,
    text: `Your ${dm} Day Master is about balanced (${Math.round(r * 100)}% support). Periods swing less for balanced charts; ${good.length > 1 ? `the scarcest elements (${good.join(" and ")}) are the ones` : `the scarcest element (${good[0]}) is the one`} usually worth adding.` };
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
export function balanceCard(bz) {
  const B = balance(bz);
  return `<h3>Chart balance and favorable elements</h3><p>${B.text}</p>
    <p><b>Helpful:</b> ${B.good.map(elSpan).join(", ") || "—"} · <b>Demanding:</b> ${B.bad.map(elSpan).join(", ") || "—"}</p>
    <p class="muted small">A simple weighted count, not a full classical strength analysis: masters also weigh roots, combinations and seasonal adjustments, and can disagree on the favorable element. Read it as a starting point.</p>`;
}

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
