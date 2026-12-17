import * as TV from "@nhatnguyet/tu-vi";
import * as BT from "@nhatnguyet/bat-tu";
import * as NS from "@nhatnguyet/than-so-hoc";
import { PALACES, MAJOR_STARS, BRIGHTNESS, TRANSFORMATIONS, MINOR_STARS } from "./data/ziwei.js";
import { usSpelling } from "./us-english.js";
import { DAY_MASTER, TEN_GODS, ELEMENTS, GENERATES, CONTROLS } from "./data/bazi.js";
import { ZW_SCHOOLS, useQuanShuTables, STAR_ELEMENT, BRANCH_ELEMENT, branchPolarity, overlayRoles, yearlyOverlay, chartFacts, relationText, trianglesSvg } from "./zw-extra.js";
import { NUMBERS, PERSONAL_YEAR, SIGNS, HOUSES } from "./data/astro.js";
import { esc, $, $$, store, activeProfile, needProfile, profileBar, mountProfileBar, placeOf, fmtDate, tzOf, fmtTz, TC } from "./ui.js";
import { castBaZiTz } from "./bazi-tz.js";
import { shareBtn } from "./share.js";
import { luckDetail, luckTones, balanceCard, elementShares, balance, zwDecadeDetail, transformationsOf } from "./luck.js";
import { palaceScore, decadeScore, yearLayerScore, yearlyStarItems, glance, profileBars, columns, band, fmt, flying, flyingSentence, flyingSvg, LABEL, BR_PTS, TR_PTS, DIR_W } from "./zw-reading.js";
import { STEMS } from "./data/bazi.js";
import { natalChart, toUtc, fmtDeg, signOf, todayIso, zoneTimeInfo, leapMonthOf } from "./core.js";

const rerender = () => window.dispatchEvent(new HashChangeEvent("hashchange"));
useQuanShuTables(TV);
const YEAR_MIN = 1901, YEAR_MAX = 2099;
let zwFocus = null; // id of the control to focus again after the page re-renders
const GRID = [[5, 6, 7, 8], [4, null, null, 9], [3, null, null, 10], [2, 1, 0, 11]];
const BR_ABBR = { Exalted: "E", Prosperous: "P", Favorable: "F", Neutral: "N", Weak: "W" };
const TR_ABBR = (t) => t.replace("Hua ", "");

// ---------- Zi Wei Dou Shu ----------
export function pageZiWei() {
  const miss = needProfile("a Zi Wei Dou Shu chart", true);
  if (miss) return { html: `<h1>Zi Wei Dou Shu chart</h1>${profileBar()}${miss}`, mount: (r) => mountProfileBar(r, rerender) };
  const p = activeProfile(), tz = tzOf(p);
  const stored = +store.get("zwYear", new Date().getFullYear());
  const viewYear = stored >= YEAR_MIN && stored <= YEAR_MAX ? stored : new Date().getFullYear();
  const ch = TV.castZiWei({ name: p.name, date: p.date, time: p.time, gender: p.gender, viewYear, lang: "en", timeZone: tz, schools: ZW_SCHOOLS });
  const decades = TV.decadeLuck(ch), yl = TV.yearlyLuck(ch), pats = TV.findPatterns(ch);
  const decByPal = Object.fromEntries(decades.map((d) => [d.palaceIndex, d]));
  const sel = ch.lifePalace;
  const curDec = Math.max(0, decades.findIndex((d) => viewYear >= d.fromYear && viewYear <= d.toYear));
  const short = (n) => n.replace(" Palace", "").replace("Friends/Subordinates", "Friends").replace("Fortune/Virtue", "Fortune");
  // Extra layers: yearly stars, decade and year roles of each palace, the month of the year, five-element colors.
  const decIdx = yl.decade ? decades.find((d) => d.fromAge === yl.decade.fromAge)?.palaceIndex : null;
  // A year before the (lunar) birth year has no yearly reading: no yearly stars, roles, months or scores.
  const before = viewYear < ch.lunar.year;
  const roles = overlayRoles(ch, before ? null : decIdx, before ? null : yl.yearPalace.index, short);
  const yearly = before ? Array.from({ length: 12 }, () => []) : yearlyOverlay(TV, ch, viewYear, yl);
  const monthOf = before ? {} : Object.fromEntries(yl.months.map((m) => [m.index, m.month]));
  // A leap month of the year shown is read in the same palace as the month it repeats (as for a birth in a leap month).
  const leapM = before ? 0 : leapMonthOf(viewYear);
  const ordM = (n) => n + ([, "st", "nd", "rd"][n] || "th");
  const nameOf = (vi) => { for (const P of ch.palaces) for (const s of P.stars) if (s.nameVi === vi) return s.name; return vi; };
  const facts = chartFacts(ch, nameOf, GENERATES, CONTROLS);
  const byElement = store.get("zwColors", "luck") === "element";
  const linesMode = store.get("zwLines", "tri") === "fly" ? "fly" : "tri";
  // Reading layer: the open tally of each palace, the 10-year periods, the year and its months.
  const scores = ch.palaces.map((_, i) => palaceScore(ch, i));
  const decTrs = decades.map((d) => transformationsOf(ch, TV, STEMS.indexOf(ch.palaces[d.palaceIndex].stemBranch.split(" ")[0])));
  const decScores = decades.map((d, k) => decadeScore(ch, d, decTrs[k]));
  const yStars = yearlyStarItems(yearly);
  const yearScore = before ? null : yearLayerScore(ch, yl.yearPalace.index, yl, yStars);
  const monthScores = before ? [] : yl.months.map((m) => ({ m, sc: yearLayerScore(ch, m.index, yl, yStars) }));
  let nowMonth = null;
  try { const t = TV.castZiWei({ date: todayIso(), time: "12:00", gender: "male", lang: "en", timeZone: tz }).lunar; if (t.year === viewYear) nowMonth = t.month; } catch {}
  const flyAll = ch.palaces.map((_, i) => flying(TV, ch, i));
  const linesSvg = (i) => linesMode === "fly" ? flyingSvg(i, flyAll[i]) : trianglesSvg(i);
  const elemStyle = (vi) => byElement && STAR_ELEMENT[vi] ? ` style="color:var(--el-${STAR_ELEMENT[vi]})"` : "";
  const starCls = (s) => byElement ? (s.group === "auspicious" ? "star-bold" : "") : s.group === "auspicious" ? "star-lucky" : s.group === "malefic" ? "star-malefic" : s.kind === "year-ring" || s.kind === "scholar" ? "star-ring" : "";

  const cell = (i) => {
    const P = ch.palaces[i], d = decByPal[i], R = roles[i];
    const major = P.stars.filter((s) => s.kind === "major"), ring = P.stars.filter((s) => s.kind === "growth");
    const minor = P.stars.filter((s) => s.kind === "minor" || s.kind === "year-ring" || s.kind === "scholar");
    const isYear = !before && yl.yearPalace.index === i, isDec = !before && yl.decade && d && d.fromAge === yl.decade.fromAge;
    const el = BRANCH_ELEMENT[i];
    return `<button class="tv-cell ${P.isLife ? "life" : ""} ${isYear ? "year" : ""} ${isDec ? "dec" : ""}" data-p="${i}">
      <div class="tv-h"><span class="tv-name"${byElement ? ` style="color:var(--el-${el})"` : ""}>${short(P.name)}${P.isBody ? " · <i>Body</i>" : ""}</span><span class="tv-cc">${P.stemBranch}</span></div>
      <div class="tv-sub"><span title="Element of the palace branch">${branchPolarity(i)}${el}</span>${monthOf[i] ? `<span title="Lunar month ${monthOf[i]}${monthOf[i] === leapM ? ` and the leap ${ordM(leapM)} month` : ""} of ${viewYear} fall${monthOf[i] === leapM ? "" : "s"} here">M${monthOf[i]}${monthOf[i] === leapM ? "+L" : ""}</span>` : ""}</div>
      <div class="tv-major">${major.length ? major.map((s) => `<span class="st-major"${elemStyle(s.nameVi)}>${s.name}<sub>${s.brightness ? BR_ABBR[s.brightness] || "" : ""}</sub>${s.transformation ? `<em class="transf">${TR_ABBR(s.transformation)}</em>` : ""}</span>`).join("") : `<span class="muted small">No major star</span>`}</div>
      <div class="tv-minor">${minor.map((s) => `<span class="${starCls(s)}"${elemStyle(s.nameVi)}>${s.name}${s.transformation ? " · " + TR_ABBR(s.transformation) : ""}</span>`).join("")}</div>
      ${yearly[i].length ? `<div class="tv-yearly">${yearly[i].map((y) => y.kind === "transf" ? `<span class="y-tr" title="Yearly ${y.name} on ${y.star}">Y. ${TR_ABBR(y.name)}</span>` : `<span class="${byElement ? "" : y.group === "auspicious" ? "star-lucky" : y.group === "malefic" ? "star-malefic" : ""}"${elemStyle(y.vi)}>Y. ${y.name}</span>`).join("")}</div>` : ""}
      <div class="tv-roles"><span title="Role in the current 10-year period">${R.decade ? `D·${R.decade}` : ""}</span><span title="Role in ${viewYear}">${R.year ? `Y·${R.year}` : ""}</span></div>
      <div class="tv-f"><span>${ring[0]?.name || ""}</span>${P.tuan ? `<b class="tt" title="Xun Kong (Void)">Xun</b>` : ""}${P.triet ? `<b class="tt" title="Jie Kong (Cut-off)">Jie</b>` : ""}<span>${d ? d.fromAge : ""}</span></div>
    </button>`;
  };
  const center = `<div class="tv-center">
      <div class="tv-title">ZI WEI DOU SHU</div>
      <div><b>${esc(p.name || "—")}</b></div>
      <div>${ch.yinYang}</div>
      <div>Born ${fmtDate(p.date)} at ${p.time} (${fmtTz(tz)})</div>
      <div>Lunar ${ch.lunar.year}, month ${ch.lunar.month}${ch.lunar.leap ? " (leap)" : ""}, day ${ch.lunar.day} · ${ch.hour.name} hour</div>
      <div>Year ${ch.yearPillar} · ${ch.naYin}</div>
      <div><b>${ch.bureau.name} bureau</b></div>
      <div class="small">${facts.lifeEl} life · ${facts.bureauEl} bureau</div>
      <div class="small">Life Master ${facts.lifeMaster} · Body Master ${facts.bodyMaster}</div>
      <div class="small">${facts.bone ? `Bone weight ${facts.bone.text} · ` : ""}Laiyin palace ${facts.laiyin ? short(facts.laiyin.name) : "—"}</div>
      <div class="muted small">${before ? `${viewYear}: before birth (lunar birth year ${ch.lunar.year})` : `${viewYear}: age ${yl.age} (Chinese count), yearly palace ${short(yl.yearPalace.palace)}`}</div>
      <span id="zw-lines">${linesSvg(sel)}</span>
    </div>`;
  const scoreBlock = (i) => {
    const sc = scores[i], b = band(sc.score), own = sc.by[0].t;
    return `<div class="zr-score"><span class="zr-big zr-${b.key}">${fmt(sc.score)}</span><div><b>${b.word}</b> <span class="muted small">on the chart's −10 to +10 scale</span>
      <p class="small">${own.parts.length ? own.parts.map(([l, v]) => `${l} ${fmt(v)}`).join(" · ") : "No scoring stars of its own"}${own.voided ? ` · Xun/Jie softens this palace's own total` : ""}. Around it: ${sc.by.slice(1).map((x) => `${short(ch.palaces[x.k].name)} ${fmt(x.t.sum)}`).join(", ")}.</p></div></div>`;
  };
  const detail = (i) => {
    const P = ch.palaces[i], d = decByPal[i], info = PALACES[P.name] || {};
    const major = P.stars.filter((s) => s.kind === "major"), minor = P.stars.filter((s) => s.kind === "minor"), pp = pats.filter((x) => x.palaceIndex === i);
    return `<h3>${P.name} <span class="muted">(${P.stemBranch})</span></h3>
      <p>${info.text || ""}</p>
      ${d ? `<p class="muted small">10-year period: ages ${d.fromAge}–${d.toAge} (${d.fromYear}–${d.toYear}).</p>` : ""}
      <p class="small">${before ? "" : `In ${viewYear} this palace acts as the <b>${roles[i].year}</b> palace of the year${roles[i].decade ? ` and the <b>${roles[i].decade}</b> palace of the current 10-year period` : ""}${monthOf[i] ? `, and it governs lunar month ${monthOf[i]}${monthOf[i] === leapM ? ` and the leap ${ordM(leapM)} month that follows it` : ""}` : ""}. `}It is read together with its "three directions and four corners", joined by the lines in the center: the trine palaces ${short(ch.palaces[(i + 4) % 12].name)} and ${short(ch.palaces[(i + 8) % 12].name)}, and the opposite palace, ${short(ch.palaces[(i + 6) % 12].name)}.</p>
      ${yearly[i].length ? `<p class="small"><b>Yearly stars here in ${viewYear}:</b> ${yearly[i].map((y) => y.kind === "transf" ? `yearly ${y.name} (on ${y.star})` : y.name).join(", ")}.</p>` : ""}
      ${scoreBlock(i)}
      ${P.tuan || P.triet ? `<p class="small">This palace holds ${[P.tuan && "Xun Kong (Void)", P.triet && "Jie Kong (Cut-off)"].filter(Boolean).join(" and ")}: the books say it weakens the stars here, softening both good and bad.</p>` : ""}
      ${major.length ? major.map((s) => `<div class="star"><b>${s.name}</b> ${s.brightness ? `<span class="pill">${s.brightness}</span>` : ""}${s.transformation ? ` <span class="pill transf">${s.transformation}</span>` : ""}
        <p>${MAJOR_STARS[s.name]?.text || ""}</p>${s.brightness ? `<p class="muted small">${BRIGHTNESS[s.brightness] || ""}</p>` : ""}${s.transformation ? `<p class="muted small">${TRANSFORMATIONS[s.transformation] || ""}</p>` : ""}</div>`).join("")
        : `<p><b>No major star:</b> the books borrow the major stars of the opposite palace (${ch.palaces[(i + 6) % 12].name}) to read this one.</p>`}
      ${minor.length ? `<h4>Minor stars</h4><ul class="minor-list">${minor.map((s) => `<li><b class="${s.group === "auspicious" ? "star-lucky" : s.group === "malefic" ? "star-malefic" : ""}">${s.name}</b>${s.transformation ? ` (${s.transformation})` : ""}: ${MINOR_STARS[s.name] || "—"}</li>`).join("")}</ul>` : ""}
      <h4>Flying transformations</h4><p class="small muted">The stem of this palace (${P.stemBranch.split(" ")[0]}) sends out its own Four Transformations (飛化). They show how this area of life acts on the others.</p>
      <ul class="small fly-list">${flyAll[i].map((f) => `<li><span class="fly-key ${({ "Hua Lu": "lu", "Hua Quan": "quan", "Hua Ke": "ke", "Hua Ji": "ji" })[f.type]}" aria-hidden="true"></span>${flyingSentence(ch, i, f)}</li>`).join("")}</ul>
      ${pp.length ? `<h4>Chart patterns</h4>${pp.map((x) => `<div class="star"><b>${x.name}</b> <span class="muted">${x.nameHan}</span><p>${esc(x.description)}</p><p class="muted small">Condition: ${esc(x.condition)}</p></div>`).join("")}` : ""}`;
  };
  const html = `
    <h1>Zi Wei Dou Shu chart</h1>${profileBar()}
    <div class="card zr-glance"><h2>Your chart at a glance</h2><dl>${glance(ch, { scores, decade: !before && yl.decade ? decades[curDec] : null, decScore: decScores[curDec], yl, yearScore, viewYear, pats, facts }).map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>
      <p class="muted xs">Scores run from −10 to +10, where 0 is a typical palace. They are an open tally of the traditional rules, explained under "How the scores work" below, not a forecast.</p></div>
    <div class="tv-tools"><div class="zr-step" role="group" aria-label="Year to read"><button type="button" class="btn ghost" id="zw-prev" aria-label="Previous year"${viewYear <= YEAR_MIN ? " disabled" : ""}>‹</button><label>Year <input type="number" id="zw-year" value="${viewYear}" min="${YEAR_MIN}" max="${YEAR_MAX}" inputmode="numeric" aria-describedby="zw-year-msg"></label><button type="button" class="btn ghost" id="zw-next" aria-label="Next year"${viewYear >= YEAR_MAX ? " disabled" : ""}>›</button></div>
      <label>Star colors <select id="zw-colors"><option value="luck"${byElement ? "" : " selected"}>Lucky / unlucky</option><option value="element"${byElement ? " selected" : ""}>Five elements</option></select></label>
      <label>Lines <select id="zw-linemode"><option value="tri"${linesMode === "tri" ? " selected" : ""}>Three directions</option><option value="fly"${linesMode === "fly" ? " selected" : ""}>Flying stars</option></select></label>
      <button class="btn ghost" id="zw-svg">Show the chart drawing</button><button class="btn ghost" id="zw-print" type="button">Print the reading</button>${shareBtn(zwCard(ch, yl, viewYear, short, before))}</div>
    <p id="zw-year-msg" class="small zr-ymsg" role="status" aria-live="polite">${before ? `Showing ${viewYear}, before birth: yearly readings start in lunar year ${ch.lunar.year}.` : ""}</p>
    <div class="tv-wrap">
      <p class="tv-hint muted small" aria-hidden="true">Swipe sideways to see the whole chart ↔</p>
      <div class="tv-scroll"><div class="tv-grid">${GRID.map((row, r) => row.map((i, c) => i == null ? (r === 1 && c === 1 ? center : "") : cell(i)).join("")).join("")}</div></div>
      <aside class="card tv-detail" id="zw-detail" aria-live="polite" tabindex="0" aria-label="Palace reading">${detail(sel)}</aside>
    </div>
    <p class="muted small">Brightness: E Exalted, P Prosperous, F Favorable, N Neutral, W Weak. ${byElement ? `Star colors show each star's element: ${Object.keys(ELEMENTS).map((k) => `<b style="color:var(--el-${k})">${k}</b>`).join(", ")}; bold stars are auspicious.` : "Green stars are auspicious, red stars are malefic; the rings of the Grand Duke and the Scholar are in gray."} "Y." marks the yearly (moving) stars and Four Transformations of ${viewYear}. Under the stars, D· is the palace's role in the current 10-year period and Y· its role in ${viewYear}; +Water, −Earth and so on give the polarity and element of the palace branch, and M1–M12 the lunar month of ${viewYear} that falls in each palace. Gold border: Life palace; shaded: the palace of ${viewYear}; dashed border: the current 10-year period. The number at the bottom right is the age at which each 10-year period begins. ${linesMode === "fly" ? `The arrows in the center show where the selected palace's flying transformations land: ${["lu", "quan", "ke", "ji"].map((k) => `<span class="fly-t"><svg class="tv-fly" width="26" height="8" aria-hidden="true"><path d="M1,4 H25" class="fly ${k}"/></svg>${k === "lu" ? "Lu (solid)" : k === "quan" ? "Quan (dashed)" : k === "ke" ? "Ke (dotted)" : "Ji (dash-dot)"}</span>`).join(", ")}; a ring at the palace means a self-transformation.` : "The lines in the center join the selected palace with its trine and opposite palaces, which are also outlined."} Tap a palace to read it.</p>
    <div class="card"><h3>Life areas</h3><p class="small muted">Each area of life is scored with its three directions and four corners. Tap a bar to open that palace in the chart.</p>${profileBars(ch, scores, sel)}</div>
    <div class="card"><h3>Your life timeline</h3><p class="small muted">Each 10-year period, scored from its palace and the period's own Four Transformations. Tap a period to read it below.</p>
      ${columns(decades.map((d, k) => ({ label: `${d.fromAge}–${d.toAge}`, sub: LABEL[ch.palaces[d.palaceIndex].name], score: decScores[k].score, on: k === curDec && !before && !!yl.decade, data: `data-tdec="${k}"`, tip: `Ages ${d.fromAge}–${d.toAge} · ${d.fromYear}–${d.toYear}\n${short(d.palace)} palace: ${fmt(decScores[k].score)} (${band(decScores[k].score).word})\n${decTrs[k].map((t) => `${t.type}: ${t.star}${t.palace ? ` in ${short(t.palace)}` : ""}`).join("\n")}`, aria: `Ages ${d.fromAge} to ${d.toAge}, ${d.fromYear} to ${d.toYear}, ${short(d.palace)} palace: ${fmt(decScores[k].score)}, ${band(decScores[k].score).word}` })), "zr-dec", "10-year periods")}
      <h4>${viewYear} month by month</h4>${before ? "" : `<p class="small muted">Lunar months of ${viewYear}: each month's palace, with the year's transformations and yearly stars around it.${leapM ? ` ${viewYear} has a leap ${ordM(leapM)} month; it is read in the same palace as month ${leapM} (M${leapM}+L).` : ""}</p>`}
      ${before ? `<p class="small zr-before">${viewYear} is before birth: this chart starts in lunar year ${ch.lunar.year}. Choose ${ch.lunar.year} or a later year.</p>` : columns(monthScores.map(({ m, sc }) => ({ label: `M${m.month}${m.month === leapM ? "+L" : ""}`, sub: LABEL[ch.palaces[m.index].name], score: sc.score, on: m.month === nowMonth, nowText: "This month", data: `data-pal="${m.index}"`, tip: `Lunar month ${m.month}${m.month === leapM ? " and leap month " + leapM : ""} · ${short(m.palace)} palace: ${fmt(sc.score)} (${band(sc.score).word})${sc.parts.length ? `\n${sc.parts.map(([l, v]) => `${l} ${fmt(v)}`).join("\n")}` : ""}`, aria: `Lunar month ${m.month}${m.month === leapM ? " and leap month " + leapM : ""}, ${short(m.palace)} palace: ${fmt(sc.score)}, ${band(sc.score).word}` })), "zr-mon", `Months of ${viewYear}`)}
    </div>
    <div class="card"><h3>Chart details</h3><dl class="zw-facts">
      <dt>Life and bureau</dt><dd>Year element (Na Yin) ${facts.lifeEl}, ${ch.bureau.name} bureau. ${relationText(facts)}</dd>
      <dt>Life Master</dt><dd>${facts.lifeMaster}, from the branch of the Life palace (命主). ${facts.lifeMasterByYear !== facts.lifeMaster ? `Some charts take it from the birth-year branch instead, which gives ${facts.lifeMasterByYear}.` : "Counting from the birth-year branch, as some charts do, gives the same star."}</dd>
      <dt>Body Master</dt><dd>${facts.bodyMaster}, from the birth-year branch (身主). The Life Master is read as your nature, the Body Master as how you act later in life.</dd>
      ${facts.bone ? `<dt>Bone weight</dt><dd>${facts.bone.text} (${facts.bone.qian} qian). Yuan Tiangang's folk method adds a weight for the lunar year, month, day and hour of birth; totals run from 2.1 to 7.2 liang, and heavier is traditionally read as more fortunate. It is a separate custom from Zi Wei Dou Shu.</dd>` : ""}
      <dt>Laiyin palace</dt><dd>${facts.laiyin ? `${short(facts.laiyin.name)} (${facts.laiyin.stemBranch}): the palace that carries the birth-year stem, read as the area of life you came into the world to work on.` : "—"}</dd>
    </dl></div>
    <div class="two">
      <div class="card"><h3>10-year periods</h3><div class="tscroll"><table class="tbl"><tr><th>Ages</th><th>Years</th><th>Palace</th><th>Major stars</th></tr>${decades.map((d) => `<tr class="${yl.decade && d.fromAge === yl.decade.fromAge ? "hl" : ""}"><td>${d.fromAge}–${d.toAge}</td><td>${d.fromYear}–${d.toYear}</td><td>${short(d.palace)}</td><td>${d.majorStars.join(", ") || "—"}</td></tr>`).join("")}</table></div></div>
      ${before ? `<div class="card"><h3>The year ${viewYear}</h3>${`<p class="small zr-before">${viewYear} is before birth: this chart starts in lunar year ${ch.lunar.year}. Choose ${ch.lunar.year} or a later year.</p>`}</div>` : `<div class="card"><h3>The year ${viewYear} (${yl.yearPillar})</h3>
        <p>Age ${yl.age} by the Chinese count. The year falls in the <b>${short(yl.yearPalace.palace)}</b> palace, the minor period in <b>${short(yl.minorLimit.palace)}</b> and the 10-year period in <b>${yl.decade ? short(yl.decade.palace) : "—"}</b>.</p>
        <h4>Yearly Four Transformations</h4><ul>${yl.transformations.map((t) => `<li><b>${t.type}</b>: ${t.star} in ${short(t.palace)}. <span class="muted small">${TRANSFORMATIONS[t.type] || ""}</span></li>`).join("")}</ul>
        <h4>Monthly palaces</h4><div class="months">${yl.months.map((m) => `<span>M${m.month}${m.month === leapM ? "+L" : ""}: ${short(m.palace)}</span>`).join("")}</div></div>`}
    </div>
    <div class="card"><h3>Read a 10-year period</h3><div class="chips" role="group" aria-label="10-year periods">${decades.map((d, i) => `<button type="button" class="chip${i === curDec ? " on" : ""}" data-dec="${i}" aria-pressed="${i === curDec}">${d.fromAge}–${d.toAge}</button>`).join("")}</div>
      <div id="zw-dec" aria-live="polite">${zwDecadeDetail(ch, TV, decades[curDec], viewYear)}</div></div>
    ${pats.length ? `<div class="card"><h3>Patterns in this chart</h3>${pats.map((x) => `<div class="star"><b>${x.name}</b> <span class="muted">${x.nameHan} · ${short(x.palace)}</span><p>${esc(x.description)}</p></div>`).join("")}</div>` : ""}
    <details class="card zr-how"><summary><b>How the scores work</b></summary>
      <p class="small">The score is a transparent tally of rules found in the classic manuals, so you can check every point. Each palace earns points on its own:</p>
      <ul class="small"><li>Major stars by brightness: ${Object.entries(BR_PTS).map(([k, v]) => `${k} ${fmt(v)}`).join(", ")}. A palace with no major star borrows the opposite palace's major stars at half weight.</li>
        <li>The Four Transformations on its stars: ${Object.entries(TR_PTS).map(([k, v]) => `${k} ${fmt(v)}`).join(", ")}.</li>
        <li>The six lucky stars, Prosperity and the Celestial Horse +1 each; the six malefic stars −1 each.</li>
        <li>Xun Kong or Jie Kong in the palace multiplies its own total by 0.6, since the books say they soften both good and bad.</li></ul>
      <p class="small">A palace is then read with its "three directions and four corners": its own points, plus the opposite palace × ${DIR_W[6]} and each trine palace × ${DIR_W[4]}. For a 10-year period the period's own Four Transformations are added around its palace; for the year and its months, the year's transformations and yearly stars. Totals are centered on the typical palace (0 is the middle of 36,000 palaces from 3,000 sample charts) and scaled to −10…+10. Bands: Strong from +4, Supportive from +1.5, Mixed, Needs care below −1.5, Testing below −4.5; each holds about a fifth of all palaces.</p>
      <p class="small">What the tally leaves out: star combinations, the meaning of each star in each palace, and the reader's judgment. Read the palace notes for the full picture.</p></details>
    <p class="disclaimer">Zi Wei Dou Shu is a traditional system, not a proven science. Do not use it for health, financial or legal decisions. Stars are placed by the classical rules of the Zi Wei Dou Shu Quan Shu; the lunar date follows the birth time zone (${fmtTz(tz)}). Births from 23:00 to midnight keep the date entered, a leap month counts as the month it repeats, and where schools differ the chart follows the Quan Shu (Geng: Hua Ke on the Moon, Hua Ji on Celestial Blessing; the Fire and Bell stars both count forward). ${TC ? `<a href="${TC.base}methodology/#zi-wei-conventions">Our Zi Wei conventions</a> explain why other charts can differ.` : ""}</p>`;
  return { html: usSpelling(html), mount(root) {
    mountProfileBar(root, rerender);
    const pick = (i, scroll) => {
      $$(".tv-cell", root).forEach((x) => { const k = +x.dataset.p, d = (((k - i) % 12) + 12) % 12; x.classList.toggle("sel", k === i); x.classList.toggle("f-tri", linesMode === "tri" && (d === 4 || d === 8)); x.classList.toggle("f-opp", linesMode === "tri" && d === 6); });
      $$(".zr-row", root).forEach((x) => x.classList.toggle("on", +x.dataset.pal === i));
      $("#zw-lines", root).innerHTML = linesSvg(i); $("#zw-detail", root).innerHTML = usSpelling(detail(i));
      if (scroll === "grid") $(".tv-wrap", root).scrollIntoView({ behavior: "smooth", block: "start" });
      else if (scroll && innerWidth < 900) $("#zw-detail", root).scrollIntoView({ behavior: "smooth" });
    };
    $$(".tv-cell", root).forEach((b) => b.onclick = () => pick(+b.dataset.p, true));
    $$(".zr-row, .zr-mon .zr-col", root).forEach((b) => b.onclick = () => pick(+b.dataset.pal, "grid"));
    pick(sel, false);
    $$("[data-tdec]", root).forEach((b) => b.onclick = () => { $(`[data-dec="${b.dataset.tdec}"]`, root)?.click(); $("#zw-dec", root).scrollIntoView({ behavior: "smooth", block: "start" }); });
    const tip = document.createElement("div"); tip.className = "zr-tip"; tip.setAttribute("role", "tooltip"); tip.hidden = true; root.appendChild(tip);
    const showTip = (el) => { tip.textContent = el.dataset.tip; tip.hidden = false; const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; let x = r.left + r.width / 2 - w / 2, y = r.top - h - 8; if (y < 8) y = r.bottom + 8; x = Math.max(8, Math.min(innerWidth - w - 8, x)); tip.style.left = x + "px"; tip.style.top = y + "px"; };
    addEventListener("scroll", () => tip.hidden = true, { passive: true });
    $$("[data-tip]", root).forEach((el) => { el.addEventListener("pointerenter", () => showTip(el)); el.addEventListener("focus", () => showTip(el)); el.addEventListener("pointerleave", () => tip.hidden = true); el.addEventListener("blur", () => tip.hidden = true); });
    let applied = false;
    const setYear = (v, from) => {
      if (applied) return; // this render is being replaced
      const msg = $("#zw-year-msg", root), inp = $("#zw-year", root);
      if (!Number.isInteger(v) || v < YEAR_MIN || v > YEAR_MAX) { inp.value = viewYear; inp.setAttribute("aria-invalid", "true"); msg.textContent = `Choose a year from ${YEAR_MIN} to ${YEAR_MAX}. Still showing ${viewYear}.`; return; }
      if (v === viewYear) { inp.value = viewYear; return; }
      applied = true; store.set("zwYear", v); zwFocus = from || null; rerender();
    };
    $("#zw-prev", root).onclick = () => setYear(viewYear - 1, viewYear - 1 > YEAR_MIN ? "zw-prev" : "zw-year"); $("#zw-next", root).onclick = () => setYear(viewYear + 1, viewYear + 1 < YEAR_MAX ? "zw-next" : "zw-year");
    $("#zw-linemode", root).onchange = (e) => { store.set("zwLines", e.target.value); zwFocus = "zw-linemode"; rerender(); };
    $("#zw-print", root).onclick = () => { $$("details.zr-how", root).forEach((d) => d.open = true); print(); };
    $$("[data-dec]", root).forEach((b) => b.onclick = () => {
      $$("[data-dec]", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      $("#zw-dec", root).innerHTML = usSpelling(zwDecadeDetail(ch, TV, decades[+b.dataset.dec], viewYear));
    });
    $("#zw-colors", root).onchange = (e) => { store.set("zwColors", e.target.value); zwFocus = "zw-colors"; rerender(); };
    $("#zw-year", root).onchange = (e) => setYear(e.target.value.trim() === "" ? NaN : Number(e.target.value), "zw-year");
    $("#zw-year", root).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); const v = e.target.value; setYear(v.trim() === "" ? NaN : Number(v), "zw-year"); } };
    if (zwFocus) { const f = $("#" + zwFocus, root); zwFocus = null; if (f) f.focus({ preventScroll: true }); }
    $("#zw-svg", root).onclick = () => { const dark = document.documentElement.dataset.theme === "dark"; const m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.innerHTML = `<div class="modal-in"><button class="btn ghost modal-x">Close</button><div class="svgbox">${usSpelling(ch.toSvg(dark ? { theme: "dark" } : {}))}</div><p class="muted small">Take a screenshot to keep it.</p></div>`; m.onclick = (e) => { if (e.target === m || e.target.classList.contains("modal-x")) m.remove(); }; document.body.appendChild(m); };
  } };
}

function zwCard(ch, yl, viewYear, short, before) {
  const L = ch.palaces[ch.lifePalace], Y = ch.palaces[yl.yearPalace.index];
  const stars = (P) => P.stars.filter((s) => s.kind === "major").map((s) => s.name + (s.transformation ? ` (${s.transformation})` : "")).join(", ");
  return { kicker: "Zi Wei Dou Shu chart", title: `Life palace: ${stars(L) || "no major star"}`, subtitle: `${ch.bureau.name} bureau · year ${ch.yearPillar} · ${ch.naYin}`, file: "zi-wei", path: "zi-wei-dou-shu/",
    rows: [["Life palace", `${L.stemBranch} · ${stars(L) || "borrows the stars of the opposite palace"}`], [`The year ${viewYear}`, before ? "Before birth" : `${short(yl.yearPalace.palace)} palace · ${stars(Y) || "no major star"}`], ["10-year period", !before && yl.decade ? `Ages ${yl.decade.fromAge}–${yl.decade.toAge} in the ${short(yl.decade.palace)} palace` : "—"], ["Yearly transformations", before ? "—" : yl.transformations.map((t) => `${t.type}: ${t.star}`).join(" · ")]] };
}

// ---------- BaZi ----------
export function pageBaZi() {
  const miss = needProfile("a BaZi chart");
  if (miss) return { html: `<h1>BaZi (Four Pillars of Destiny)</h1>${profileBar()}${miss}`, mount: (r) => mountProfileBar(r, rerender) };
  const p = activeProfile();
  // Year/month pillars and luck from the exact moment of birth; day/hour pillars from the local clock (see bazi-tz.js).
  // IANA zone for showing later clock times: none in Manual mode (the offset stays fixed); otherwise the zone Automatic
  // mode used when the profile was saved (birth place, chosen zone or the device's zone), else the birth place's zone for
  // older profiles. It is passed only when it agrees with the profile's offset at birth.
  const zn = p.tzMode === "manual" ? null : p.zoneUsed || placeOf(p)?.zone, zi = zn && p.time ? zoneTimeInfo(zn, p.date, p.time) : null;
  const zoneName = zi && [zi.offset, ...(zi.offsets || [])].some((o) => Math.abs(o - tzOf(p)) < 0.02) ? zn : null;
  const bz = castBaZiTz({ date: p.date, time: p.time || null, tz: tzOf(p), zoneName, gender: p.gender, lang: "en" });
  const keys = [["hour", "Hour"], ["day", "Day"], ["month", "Month"], ["year", "Year"]];
  const count = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  for (const [k] of keys) { const P = bz.pillars[k]; if (!P) continue; count[P.stemElement]++; count[P.branchElement]++; }
  const year = new Date().getFullYear(), ml = BT.minorLuck(bz, year);
  const tgs = new Set(); for (const [k] of keys) { const P = bz.pillars[k]; if (!P) continue; if (P.tenGod && P.tenGod !== "Day Master") tgs.add(P.tenGod); P.hiddenStems.forEach((h) => h.tenGod && tgs.add(h.tenGod)); }
  const notes = bz.notes, tones = luckTones(bz), shares = elementShares(bz);
  const curLk = Math.max(0, bz.luck.pillars.findIndex((L) => year >= L.fromYear && year <= L.toYear));
  const html = `
    <h1>BaZi (Four Pillars of Destiny)</h1>${profileBar()}
    <div class="card"><div class="tscroll"><table class="bz">
      <tr><th><span class="sr-only">Part</span></th>${keys.map(([, n]) => `<th>${n} pillar</th>`).join("")}</tr>
      <tr><td class="lbl">Ten God</td>${keys.map(([k]) => `<td>${bz.pillars[k] ? (k === "day" ? "<b>Day Master</b>" : bz.pillars[k].tenGod || "") : ""}</td>`).join("")}</tr>
      <tr class="big"><td class="lbl">Stem</td>${keys.map(([k]) => { const P = bz.pillars[k]; return `<td>${P ? `<span class="elem" style="--c:${ELEMENTS[P.stemElement].color}">${P.stem}</span><small>${P.stemElement}</small>` : "<span class='muted'>?</span>"}</td>`; }).join("")}</tr>
      <tr class="big"><td class="lbl">Branch</td>${keys.map(([k]) => { const P = bz.pillars[k]; return `<td>${P ? `<span class="elem" style="--c:${ELEMENTS[P.branchElement].color}">${P.branch}</span><small>${P.branchElement}</small>` : "<span class='muted'>?</span>"}</td>`; }).join("")}</tr>
      <tr><td class="lbl">Hidden stems</td>${keys.map(([k]) => `<td class="small">${bz.pillars[k]?.hiddenStems.map((h) => `${h.stem} (${h.tenGod || ""})`).join("<br>") || ""}</td>`).join("")}</tr>
      <tr><td class="lbl">Na Yin</td>${keys.map(([k]) => `<td class="small">${bz.pillars[k]?.naYin || ""}</td>`).join("")}</tr>
      <tr><td class="lbl">Life stage</td>${keys.map(([k]) => `<td class="small">${bz.pillars[k]?.stage || ""}</td>`).join("")}</tr>
      <tr><td class="lbl">Symbolic stars</td>${keys.map(([k]) => `<td class="small">${bz.pillars[k]?.stars?.join(", ") || ""}</td>`).join("")}</tr>
    </table></div>${!p.time ? `<p class="warn small">No birth time, so only three pillars are shown.</p>` : ""}<p class="gr-btns">${shareBtn(bzCard(bz, keys, shares))}</p></div>
    <h2 class="sr-only">Your BaZi reading</h2>
    <div class="two">
      <div class="card"><h3>Day Master: ${bz.dayMaster.stem} (${bz.dayMaster.yinYang} ${bz.dayMaster.element})</h3><p>${DAY_MASTER[bz.dayMaster.stem] || ""}</p>
        <h4>Five elements in your chart</h4>
        ${Object.entries(shares).map(([h, n]) => `<div class="bar"><span>${h}</span><div><i style="width:${n}%;background:${ELEMENTS[h].color}"></i></div><b>${n}%</b></div>`).join("")}
        <p class="muted small">Weighted by the season and the hidden stems, as in the Useful God reading below. A plain count of the ${p.time ? "8" : "6"} visible characters: ${Object.entries(count).map(([h, n]) => `${h} ${n}`).join(", ")}.</p></div>
      <div class="card"><h3>Ten Gods in this chart</h3><ul>${[...tgs].map((t) => `<li><b>${t}</b>: ${TEN_GODS[t] || ""}</li>`).join("")}</ul></div>
    </div>
    <div class="card" id="bz-useful">${balanceCard(bz, year, TC ? TC.base : null)}</div>
    <div class="card"><h3>10-year luck pillars</h3><p class="small">${esc(bz.luck.explanation)} Tap a period to read it.</p>
      <div class="luck" role="group" aria-label="10-year luck pillars">${bz.luck.pillars.map((L, i) => `<button type="button" class="lk ${year >= L.fromYear && year <= L.toYear ? "hl" : ""}${i === curLk ? " on" : ""}" data-lk="${i}" aria-pressed="${i === curLk}"><b>${L.label}</b><small>${L.fromYear ?? ""}–${L.toYear ?? ""}</small><small>${L.fromAge != null ? "from age " + L.fromAge : ""}</small><i class="lk-dot lk-${tones[i].c}" title="${tones[i].t}"></i></button>`).join("")}</div>
      <div id="bz-lk" aria-live="polite">${luckDetail(bz, curLk, year)}</div>
      ${ml ? `<p class="small">Minor luck for ${year}: <b>${ml.label}</b>. Before the first luck pillar starts, the books read the minor luck pillar of each year instead.</p>` : ""}</div>
    <p class="disclaimer">The birth time is read as the local clock time at the birthplace. The year pillar changes at Start of Spring (around February 4) and the month pillar at each sectional solar term. ${notes.map(esc).join(" ")} BaZi is a traditional system, for reflection and cultural interest only.</p>`;
  return { html: usSpelling(html), mount(r) {
    mountProfileBar(r, rerender);
    $$("[data-lk]", r).forEach((b) => b.onclick = () => {
      $$("[data-lk]", r).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      $("#bz-lk", r).innerHTML = usSpelling(luckDetail(bz, +b.dataset.lk, year));
    });
  } };
}

const HAN_STEM = "甲乙丙丁戊己庚辛壬癸", HAN_BRANCH = "子丑寅卯辰巳午未申酉戌亥";
function bzCard(bz, keys, shares) {
  const dm = bz.dayMaster, cur = new Date().getFullYear(), L = bz.luck.pillars.find((x) => cur >= x.fromYear && cur <= x.toYear), B = balance(bz);
  // Lighten the element colors by a third so they stand out on the dark card.
  const lit = (c) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.65 + 255 * 0.35).toString(16).padStart(2, "0")).join("");
  return { kicker: "BaZi · Four Pillars of Destiny", title: `Day Master ${dm.stem}: ${dm.yinYang} ${dm.element}`, subtitle: (DAY_MASTER[dm.stem] || "").split(/(?<=\.)\s/)[0], file: "bazi", path: "bazi/",
    pillars: keys.map(([k, n]) => { const P = bz.pillars[k]; return P ? { label: n.toUpperCase(), top: HAN_STEM[P.stemIndex], bottom: HAN_BRANCH[P.branchIndex], c1: lit(ELEMENTS[P.stemElement].color), c2: lit(ELEMENTS[P.branchElement].color), sub: P.label, hi: k === "day" } : { label: n.toUpperCase(), top: "?", bottom: "?", sub: "no time" }; }),
    bars: Object.entries(shares),
    rows: [["Useful God", `${B.useful}, helped by ${B.favorable}`], ...(L ? [["Current 10-year luck", `${L.label} · ${L.fromYear}–${L.toYear}`]] : [])] };
}

// ---------- Numerology ----------
export function pageNumerology() {
  const p = activeProfile();
  const st = store.get("num", { name: p?.name || "", date: p?.date || "1990-01-01" });
  const html = `<h1>Numerology</h1>
    <div class="card form-inline"><label>Full birth name<input id="nm-name" value="${esc(st.name)}" placeholder="Alex Chen" autocomplete="name"></label><label>Birth date<input type="date" id="nm-date" value="${st.date}" min="1800-01-01" max="${todayIso()}"></label>${p ? `<button class="btn ghost" id="nm-fill">Use my profile</button>` : ""}</div>
    <div id="nm-out" aria-live="polite"></div>
    <p class="disclaimer">Pythagorean system: letters A–Z are counted (accents are ignored) and the master numbers 11, 22 and 33 are kept. The Life Path adds every digit of the birth date (for example 26 Dec 1990: 1+2+2+6+1+9+9+0 = 30 → 3). Numerology is a tradition, not a science.</p>`;
  return { html, mount(root) {
    const run = () => {
      const raw = $("#nm-name", root).value.trim(), date = $("#nm-date", root).value, today = todayIso();
      // Only Latin letters count; accents are dropped first (Đặng reads as Dang). A name with none left (digits, Chinese characters) gets no name numbers.
      const latin = raw.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d"), name = /[a-z]/i.test(latin) ? raw : "";
      const nameNote = raw && !name ? `<p class="warn">Enter a name with Latin letters A–Z, or use a romanized spelling.</p>` : "";
      if (!date) { $("#nm-out", root).innerHTML = nameNote + `<p class="muted">Enter a birth date to see your numbers.</p>`; return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < "1800-01-01" || date > today) { $("#nm-out", root).innerHTML = nameNote + `<p class="warn">Enter a real birth date between January 1, 1800 and today.</p>`; return; }
      store.set("num", { name: raw, date }); let n;
      try { n = NS.numerology({ name: name || "A", birthDate: date, today, lang: "en" }); } catch (e) { $("#nm-out", root).innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
      const box = (k, v) => `<div class="nbox"><div class="nnum">${v}</div><div class="nlbl">${n.labels[k]}</div></div>`;
      const core = name ? ["lifePath", "expression", "soulUrge", "personality", "birthday", "attitude", "maturity"] : ["lifePath", "birthday", "attitude"];
      $("#nm-out", root).innerHTML = `${nameNote}
        <div class="nboxes">${core.map((k) => box(k, n[k])).join("")}</div><p class="gr-btns">${shareBtn({ kicker: "Numerology", title: `Life Path ${n.lifePath}: ${NUMBERS[n.lifePath]?.title || ""}`, subtitle: `Personal Year ${n.personalYear} in ${today.slice(0, 4)}`, file: "numerology", path: "numerology/", nums: core.map((k) => [n.labels[k], n[k]]), text: NUMBERS[n.lifePath]?.text || "" })}</p>
        <div class="card"><h2 class="h3">Life Path ${n.lifePath}: ${NUMBERS[n.lifePath]?.title || ""}</h2><p>${NUMBERS[n.lifePath]?.text || ""}</p>
        ${name ? `<h3 class="h4">Expression ${n.expression}: ${NUMBERS[n.expression]?.title || ""}</h3><p>${NUMBERS[n.expression]?.text || ""}</p><h3 class="h4">Soul Urge ${n.soulUrge}</h3><p>What you long for inside: ${NUMBERS[n.soulUrge]?.text || ""}</p>` : `<p class="muted">Enter your full birth name${raw ? " in Latin letters" : ""} to see your Expression, Soul Urge and Personality numbers.</p>`}</div>
        <div class="two">
          <div class="card"><h2 class="h3">Your current cycle</h2><p><b>Personal Year ${n.personalYear}:</b> ${PERSONAL_YEAR[n.personalYear] || ""}</p><p>Personal Month ${n.personalMonth} · Personal Day ${n.personalDay}</p>
            <h3 class="h4">Pinnacles & challenges</h3><div class="tscroll"><table class="tbl"><tr><th>Period</th><th>Pinnacle</th><th>Challenge</th></tr>${n.pinnacles.map((x, i) => `<tr><td>${x.toAge ? "Until age " + x.toAge : "Rest of life"}</td><td>${x.number}</td><td>${n.challenges[i]}</td></tr>`).join("")}</table></div>
            ${n.karmicDebt ? `<p>Karmic debt: <b>${n.karmicDebt}</b></p>` : ""}</div>
          <div class="card"><h2 class="h3">Birth date grid</h2><div class="pgrid">${[3, 6, 9, 2, 5, 8, 1, 4, 7].map((d) => `<div class="${n.grid[d] ? "on" : ""}">${n.grid[d] ? String(d).repeat(n.grid[d]) : ""}</div>`).join("")}</div><p class="muted small">Empty squares are digits missing from your birth date.</p></div>
        </div>`;
    };
    $("#nm-name", root).oninput = run; $("#nm-date", root).onchange = run;
    const fb = $("#nm-fill", root); if (fb) fb.onclick = () => { $("#nm-name", root).value = p.name; $("#nm-date", root).value = p.date; run(); };
    run();
  } };
}

// ---------- Birth chart ----------
function wheelSvg(c) {
  const R = 190, cx = 210, cy = 210, rot = c.asc != null ? 180 - c.asc : 180; // Ascendant on the left
  const pt = (lon, r) => { const a = (lon + rot) * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
  let s = `<svg viewBox="0 0 420 420" class="wheel" role="img" aria-label="Birth chart wheel"><circle cx="${cx}" cy="${cy}" r="${R}" class="w-o"/><circle cx="${cx}" cy="${cy}" r="${R - 32}" class="w-i"/><circle cx="${cx}" cy="${cy}" r="${R - 110}" class="w-c"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = pt(i * 30, R), [x2, y2] = pt(i * 30, R - 32); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="w-l"/>`;
    const [tx, ty] = pt(i * 30 + 15, R - 16); s += `<text x="${tx}" y="${ty}" class="w-sign" text-anchor="middle" dominant-baseline="central">${SIGNS[i].sym}</text>`;
  }
  if (c.cusps) c.cusps.forEach((L, i) => { const [x1, y1] = pt(L, R - 32), [x2, y2] = pt(L, R - 110); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="w-h ${i % 3 === 0 ? "ang" : ""}"/>`; const [tx, ty] = pt(L + 15, R - 100); s += `<text x="${tx}" y="${ty}" class="w-hn" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`; });
  for (const a of c.aspects) { const [x1, y1] = pt(a.a.lon, R - 110), [x2, y2] = pt(a.b.lon, R - 110); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="w-a ${a.type.kind === "good" ? "aspect-good" : a.type.kind === "bad" ? "aspect-bad" : "trung"}"/>`; }
  const placed = [...c.planets].sort((a, b) => a.lon - b.lon); let last = -99, lvl = 0;
  for (const p of placed) { lvl = p.lon - last < 7 ? lvl + 1 : 0; last = p.lon; const r = R - 52 - (lvl % 3) * 18; const [x, y] = pt(p.lon, r); const [x0, y0] = pt(p.lon, R - 32);
    s += `<line x1="${x0}" y1="${y0}" x2="${pt(p.lon, R - 40)[0]}" y2="${pt(p.lon, R - 40)[1]}" class="w-tick"/><text x="${x}" y="${y}" class="w-pl" text-anchor="middle" dominant-baseline="central"><title>${p.name} ${fmtDeg(p.lon)}</title>${p.sym}</text>`; }
  if (c.asc != null) { const [x, y] = pt(c.asc, R + 12); s += `<text x="${x}" y="${y}" class="w-ax" text-anchor="middle" dominant-baseline="central">AC</text>`; const [mx, my] = pt(c.mc, R + 12); s += `<text x="${mx}" y="${my}" class="w-ax" text-anchor="middle" dominant-baseline="central">MC</text>`; }
  return s + `</svg>`;
}
export function pageBirthChart() {
  const p = activeProfile();
  const st = store.get("chart", { houses: "whole" });
  if (!p) return { html: `<h1>Birth chart</h1>${needProfile("your birth chart")}<h2>The 12 zodiac signs</h2>${signsGrid()}` };
  const place = placeOf(p), hasTime = !!p.time, tz = tzOf(p);
  const utc = toUtc(p.date, p.time || "12:00", tz);
  const c = natalChart(utc, place && hasTime ? place.lat : null, place && hasTime ? place.lon : null, st.houses);
  const sun = c.planets[0], moon = c.planets[1], sS = signOf(sun.lon);
  const cusp = sS.deg < 1.2 || sS.deg > 28.8;
  const html = `<h1>Birth chart</h1>${profileBar()}
    <div class="two">
      <div class="card sun-card"><div class="sign-ico">${sS.sym}</div><h3>Sun in ${sS.name}</h3><p>${sS.text}</p><p class="muted small">${sS.element} sign · ruled by ${sS.ruler} · ${sS.from} – ${sS.to}</p>
        ${cusp ? `<p class="warn small">You were born close to a sign change, so the result depends on your exact birth time and time zone.</p>` : ""}
        <p><b>Moon:</b> ${fmtDeg(moon.lon)}${!hasTime ? " <span class='muted small'>(estimated at noon; the Moon moves about 13° a day)</span>" : ""}</p>
        ${c.asc != null ? `<p><b>Ascendant (rising sign):</b> ${fmtDeg(c.asc)} · <b>Midheaven (MC):</b> ${fmtDeg(c.mc)}</p>` : `<p class="muted small">The Ascendant and the 12 houses need a birth time and a birth place. ${!place ? "This profile has no birth place yet." : ""}</p>`}
        <p class="gr-btns">${shareBtn({ kicker: "Birth chart", title: `Sun in ${sS.name}`, subtitle: `${sS.element} sign · ruled by ${sS.ruler}`, file: "birth-chart", path: "birth-chart/", rows: [["Sun", `${sS.sym} ${fmtDeg(sun.lon)}`], ["Moon", fmtDeg(moon.lon) + (hasTime ? "" : " (estimated)")], ...(c.asc != null ? [["Ascendant", fmtDeg(c.asc)], ["Midheaven", fmtDeg(c.mc)]] : [])], text: sS.text })}</p>
        ${c.asc != null ? `<label>House system <select id="bc-h"><option value="whole" ${st.houses === "whole" ? "selected" : ""}>Whole sign</option><option value="equal" ${st.houses === "equal" ? "selected" : ""}>Equal houses</option></select></label>` : ""}
      </div>
      <div class="card center">${wheelSvg(c)}<p class="muted xs">Tropical zodiac · ${place && hasTime ? esc(place.name) : "no birth place/time"} · ${fmtTz(tz)}</p></div>
    </div>
    <div class="card"><h3>Planet positions</h3><div class="tscroll"><table class="tbl"><tr><th>Planet</th><th>Position</th>${c.cusps ? "<th>House</th>" : ""}<th>Meaning</th></tr>
      ${c.planets.map((pl) => `<tr><td><span class="planet-sym">${pl.sym}</span> ${pl.name}${pl.retro ? ' <span class="pill">retrograde</span>' : ""}</td><td>${fmtDeg(pl.lon)}</td>${c.cusps ? `<td title="${HOUSES[pl.house - 1]}">${pl.house}</td>` : ""}<td class="small">${pl.text}${c.cusps ? ` In house ${pl.house}: ${HOUSES[pl.house - 1].toLowerCase()}.` : ""}</td></tr>`).join("")}</table></div></div>
    <div class="card"><h3>Major aspects</h3>${c.aspects.length ? `<ul class="asp">${c.aspects.sort((a, b) => a.orb - b.orb).map((a) => `<li class="${a.type.kind === "good" ? "aspect-good" : a.type.kind === "bad" ? "aspect-bad" : ""}"><b>${a.a.name} ${a.type.sym} ${a.b.name}</b> – ${a.type.name} (orb ${a.orb.toFixed(1)}°): ${a.type.text}</li>`).join("")}</ul>` : "<p>No major aspects.</p>"}</div>
    <h2>The 12 zodiac signs</h2>${signsGrid()}
    <p class="disclaimer">Planet positions are computed with Astronomy Engine (accurate to under one arcminute). Astrology is a traditional system, for reflection only.</p>`;
  return { html, mount(root) { mountProfileBar(root, rerender); const h = $("#bc-h", root); if (h) h.onchange = () => { store.set("chart", { houses: h.value }); rerender(); }; } };
}
function signsGrid() {
  return `<div class="zgrid">${SIGNS.map((s) => `<div class="zc"><b>${s.sym} ${s.name}</b><span>${s.from} – ${s.to}</span><small>${s.element} · ${s.text}</small></div>`).join("")}</div>`;
}
