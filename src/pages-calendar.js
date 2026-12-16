import * as AL from "./al.js";
import { pad, dayDetail, dayInfo, monthGrid, todayIso, WEEKDAYS, MONTHS, iso, parseIso, scoreDay, verdict, findDays, inRange, daysIn, ordinal, lunarMonthName, yearInfo, newYearOf, zoneOffset, zoneTimeInfo, gapClock, isValidIso, termSince } from "./core.js";
import { ACTIVITIES, MAIN_ACTIVITIES, CALENDARS } from "./data/almanac.js";
import { ANIMALS, TRINES, TRINE_NAMES, SIX_HARMONY, SIX_HARM, FOUR_CLASHES, GENERATES, CONTROLS, ELEMENTS } from "./data/bazi.js";
import { HEX_GIST } from "./data/iching.js";
import { googleCalendarUrl, icsDataUrl } from "./ics.js";
import { CITIES, ZONES } from "./data/astro.js";
import { TC, go, PATHS, esc, $, $$, store, activeProfile, saveProfile, quickProfile, mountQuickProfile, deleteProfile, profiles, profileSummary, cityOptions, fmtDate, toast, profileBar, mountProfileBar, calendarCountry, fmtTz, setCalendar, dayHref, CAL_NAMES, defaultCountry } from "./ui.js";
import { importNotice, syncPanel, mountSync } from "./sync.js";

const ACT = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));
const calName = (c) => (CALENDARS.find(([k]) => k === c) || CALENDARS[0])[1];
const calSelect = (id, c) => `<select id="${id}" aria-label="Calendar">${CALENDARS.map(([k, n]) => `<option value="${k}" ${k === c ? "selected" : ""}>${n}</option>`).join("")}</select>`;
function yearBranchOfProfile() { const p = activeProfile(); return p ? yearInfo(AL.toLunar(p.date, { country: calendarCountry() }).year).bi : null; }
const lunarShort = (L) => `${L.month}${L.leap ? "L" : ""}/${L.day}`;

// ---------- Day card (shared by Today and the month calendar) ----------
export function dayCard(s, big = false) {
  const c = calendarCountry(), D = dayDetail(s, c), L = D.lunar, O = D.officer;
  const yb = yearBranchOfProfile(), prof = activeProfile();
  const good = ACTIVITIES.filter((a) => O.good.includes(a.id)).map((a) => a.short), bad = ACTIVITIES.filter((a) => O.bad.includes(a.id)).map((a) => a.short);
  const clashYou = yb != null && (D.dp.branchIndex - yb + 12) % 12 === 6;
  const gh = D.hours.filter((h) => h.auspicious);
  const drags = [!D.spirit.good && "it is a Black Path day", !D.mansion.lucky && "the lunar mansion is unlucky", D.sanNiang && "it is a San Niang Sha day", D.yueJi && "it is a moon taboo day"].filter(Boolean);
  const Y = yearInfo(L.year);
  const static_ = TC && c === defaultCountry() && D.y >= TC.y0 && D.y <= TC.y1;
  return `
  <div class="daycard ${big ? "dc-big" : ""}">
    <div class="dc-verdict ${D.spirit.good ? "good" : "bad"}"><b>${D.spirit.good ? "Auspicious day" : "Inauspicious day"}</b><span>${D.spirit.good ? "Yellow Path (Huang Dao)" : "Black Path (Hei Dao)"} · ${D.spirit.name} <span class="han">${D.spirit.han}</span></span></div>
    <div class="dc-top">
      <div class="dc-solar"><div class="dc-wd">${WEEKDAYS[D.wd]}</div><div class="dc-num">${D.d}</div><div class="dc-my">${MONTHS[D.m - 1]} ${D.y}</div></div>
      <div class="dc-lunar"><div class="dc-wd">Lunar date</div><div class="dc-num lunar">${L.day}</div><div class="dc-my">${lunarMonthName(L)}, year of the ${Y.animal.name}</div></div>
    </div>
    <div class="dc-cal muted small">${D.dp.label} day · ${D.mp.label} month · ${L.yearName} year · ${CAL_NAMES[c] || CAL_NAMES.CN}</div>
    ${D.fest.length ? `<div class="dc-le">🎉 ${D.fest.map(esc).join(" · ")}</div>` : ""}
    <div class="dc-row"><b>Lucky hours:</b> ${gh.map((h) => `${h.animal} (${h.range.replace("-", "–")})`).join(", ")}</div>
    ${!D.spirit.good ? `<div class="dc-row dc-note">A Black Path day still has six lucky (Yellow Path) hours. If you must act today, the almanac suggests starting in one of them.</div>` : ""}
    <div class="dc-row"><b>The ${O.name} officer favors:</b> ${good.length ? good.join(", ") : "everyday tasks"}</div>
    <div class="dc-row"><b>Think twice about:</b> ${bad.length ? bad.join(", ") : "nothing major"}</div>
    ${drags.length >= 2 && good.length ? `<div class="dc-row dc-note"><b>Note:</b> ${drags.join(", ")}, so big events still deserve caution even where the officer is favorable.</div>` : ""}
    <div class="dc-grid">
      <div><span>Day pillar</span><b>${D.dp.label}</b><em>${D.dp.naYin}</em></div>
      <div><span>Month pillar</span><b>${D.mp.label}</b></div>
      <div><span>Year</span><b>${L.yearName}</b><em>${Y.title}</em></div>
      <div><span>Current solar term</span><b>${D.term.current.name}</b><em>${termSince(D.term.current, D.date)}. ${esc(D.termMeaning)}</em></div>
    </div>
    <div class="dc-tags">
      <span class="tag">${O.name} officer <span class="han">${O.han}</span></span>
      <span class="tag ${D.mansion.lucky ? "good" : "bad"}">Mansion: ${D.mansion.name}</span>
      ${D.sanNiang ? `<span class="tag bad">San Niang Sha</span>` : ""}${D.yueJi ? `<span class="tag bad">Moon taboo day</span>` : ""}
      <span class="tag">Clashes with ${D.clash.name}</span>
      ${clashYou ? `<span class="tag bad">Clashes with ${esc(prof.name || "your")} sign</span>` : ""}
    </div>
    ${big ? `<div class="dc-row"><b>Next solar term:</b> ${D.term.next.name} on ${fmtDate(D.term.next.date)} at ${D.term.next.time} (UTC+${D.term.next.timeZone})</div>
    <div class="dc-row"><b>Hexagram of the day:</b> <span class="hexsym">${D.hex.hexagram.symbol}</span> ${D.hex.hexagram.number}. ${D.hex.hexagram.name} – ${HEX_GIST[D.hex.hexagram.number]}</div>` : ""}
    ${static_ ? `<div class="dc-row"><a href="${dayHref(s, c)}">Full page for ${fmtDate(s, { month: "long", day: "numeric", year: "numeric" })} →</a></div>` : ""}
  </div>`;
}

function activityTable(info, yb) {
  const rows = ACTIVITIES.map((a) => ({ a, ...scoreDay(info, a.id, yb) }));
  return `<div class="acts">${rows.map((x) => { const v = verdict(x.s); return `<details class="act ${v.c} ${MAIN_ACTIVITIES.includes(x.a.id) ? "main" : ""}"><summary><span class="act-i" aria-hidden="true">${x.a.icon}</span><b>${x.a.name}</b><span class="pill ${v.c}">${v.t}</span></summary>
    <ul class="dr-why">${x.why.map((w) => `<li class="${w.n > 0 ? "p" : w.n < 0 ? "n" : ""}">${w.n > 0 ? "+" : w.n < 0 ? "−" : "·"} ${esc(w.t)}</li>`).join("")}</ul>
    <a class="small" href="#lucky-days?activity=${x.a.id}">Find better days for ${x.a.short.toLowerCase()} →</a></details>`; }).join("")}</div>`;
}

export function pageToday() {
  const s = todayIso(), c = calendarCountry();
  const D = inRange(s) ? dayDetail(s, c) : null;
  const nowIdx = Math.floor(((new Date().getHours() + 1) % 24) / 2);
  const yb = yearBranchOfProfile();
  // On the home page the Today card above already has the calendar switch and the time-zone note, so they are not repeated.
  const hasHero = typeof document !== "undefined" && !!document.getElementById("tc-hero");
  return { html: `
    <h1>Today</h1>
    ${hasHero ? "" : `<div class="cal-pick"><label>Calendar ${calSelect("cal-country", c)}</label><span class="muted small">Date follows your device's local time · ${CAL_NAMES[c]}</span></div>`}
    ${D ? (TC ? `<details class="today-more"><summary><span>More about today <small>pillars, officer, mansion, hexagram</small></span></summary>${dayCard(s, true)}</details>` : dayCard(s, true)) : "<p>Outside the supported range (1901–2099).</p>"}
    ${D ? `<h2>Is today good for…</h2>${activityTable(D, yb)}
    ${yb == null ? quickProfile("Add your birth date to flag days that clash with your zodiac sign, here and in every tool.") : `<p class="muted small">Scores include days that clash with the zodiac sign of your active profile.</p>`}
    <h2>The 12 double hours</h2>
    <div class="hours">${D.hours.map((h, i) => `<div class="hour ${h.auspicious ? "good" : ""} ${i === nowIdx ? "now" : ""}">${i === nowIdx ? `<i class="nowtag">Now</i>` : ""}<b>${h.animal}</b><span>${h.range.replace("-", "–")}</span><em>${h.spiritName}</em></div>`).join("")}</div>
    <p class="muted small">Highlighted hours are Yellow Path (lucky) hours. The double hours follow local clock time wherever you are.</p>` : ""}
    ${TC ? "" : `<div class="quick">
      <a href="#convert" class="qbtn"><i>⇄</i>Convert a lunar date</a><a href="#calendar" class="qbtn"><i>曆</i>Look up another date</a>
      <a href="#lucky-days" class="qbtn"><i>吉</i>Lucky days by activity</a><a href="#zi-wei" class="qbtn"><i>紫</i>Zi Wei Dou Shu chart</a>
    </div>`}`,
  mount(root) { const sel = $("#cal-country", root); if (sel) sel.onchange = () => setCalendar(sel.value); mountQuickProfile(root); } };
}

// ---------- Month calendar ----------
let calState = null;
export function pageCalendar(params = new URLSearchParams()) {
  const want = params.get("d");
  if (want && isValidIso(want) && inRange(want) && (!calState || calState.from !== want)) { const t = parseIso(want); calState = { y: t.y, m: t.m, sel: want, from: want }; }
  else if (want && (!calState || calState.from !== want)) {
    // A link with an impossible or out-of-range date: explain it and show today instead of failing.
    const t = parseIso(todayIso());
    calState = { y: t.y, m: t.m, sel: todayIso(), from: want, note: isValidIso(want) ? `${want} is outside the supported range (1901–2099), so today is shown instead.` : `“${want}” is not a valid date, so today is shown instead.` };
  }
  if (!calState) { const t = parseIso(todayIso()); calState = { y: t.y, m: t.m, sel: todayIso() }; }
  const render = () => {
    const { y, m, sel } = calState, c = calendarCountry(), today = todayIso();
    const cells = monthGrid(y, m);
    return `
    <h1>Chinese calendar</h1>${calState.note ? `<div class="card warn" role="status">${esc(calState.note)}</div>` : ""}
    <div class="calbar">
      <button class="btn ghost" data-nav="-1" aria-label="Previous month">‹</button>
      <select id="cal-m" aria-label="Month">${MONTHS.map((n, i) => `<option ${i + 1 === m ? "selected" : ""} value="${i + 1}">${n}</option>`).join("")}</select>
      <input id="cal-y" type="number" min="1901" max="2099" value="${y}" aria-label="Year">
      <button class="btn ghost" data-nav="1" aria-label="Next month">›</button>
      <button class="btn ghost" id="cal-today">Today</button>
      ${calSelect("cal-country", c)}
    </div>
    <div class="cal">
      ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<div class="cal-h">${d}</div>`).join("")}
      ${cells.map((s) => {
        if (!s) return `<div class="cal-c empty"></div>`;
        const I = dayInfo(s, c), L = I.lunar, first = L.day === 1;
        return `<button class="cal-c ${s === today ? "today" : ""} ${s === sel ? "sel" : ""} ${I.wd === 0 ? "sun" : ""}" data-d="${s}" aria-label="${fmtDate(s, { month: "long", day: "numeric" })}, lunar ${lunarShort(L)}">
          <span class="cs">${I.d}</span><span class="cl ${first ? "first" : ""} ${L.day === 15 ? "full" : ""}">${first ? lunarShort(L) : L.day}</span>
          ${I.spirit.good ? `<i class="dot"></i>` : ""}${I.fest.length ? `<i class="le" title="${esc(I.fest.join(", "))}">★</i>` : ""}
        </button>`; }).join("")}
    </div>
    <p class="muted small">Gold dot: auspicious (Yellow Path) day. ★: festival. Small number: lunar day; on the 1st it shows month/day (“L” = leap month). ${calName(c)}.</p>
    <div id="cal-detail">${dayCard(sel, true)}</div>`;
  };
  const mount = (root) => {
    const rer = () => { root.innerHTML = render(); mount(root); };
    // Keep the selected day inside the month on screen (same day number, clamped to the month length).
    const setMonth = (y, m) => { if (y < 1901 || y > 2099) return; const d = Math.min(parseIso(calState.sel).d, daysIn(y, m)); calState = { ...calState, note: "", y, m, sel: iso(y, m, d) }; rer(); };
    $$("[data-nav]", root).forEach((b) => b.onclick = () => { let { y, m } = calState; m += +b.dataset.nav; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } setMonth(y, m); });
    $("#cal-m", root).onchange = (e) => setMonth(calState.y, +e.target.value);
    $("#cal-y", root).onchange = (e) => { const v = +e.target.value; if (v >= 1901 && v <= 2099) setMonth(v, calState.m); };
    $("#cal-today", root).onclick = () => { const t = parseIso(todayIso()); calState = { ...calState, note: "", y: t.y, m: t.m, sel: todayIso() }; rer(); };
    $("#cal-country", root).onchange = (e) => setCalendar(e.target.value);
    $$(".cal-c[data-d]", root).forEach((b) => b.onclick = () => { calState.sel = b.dataset.d; $$(".cal-c.sel", root).forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); $("#cal-detail", root).innerHTML = dayCard(b.dataset.d, true); $("#cal-detail", root).scrollIntoView({ behavior: "smooth", block: "nearest" }); });
  };
  return { html: render(), mount };
}

// ---------- Converter ----------
const RANGE_MSG = "Outside the supported range: January 1, 1901 to December 31, 2099 (lunar 11/11/1900 to 11/20/2099).";
/** Lunar date to Gregorian with clear errors: invalid input, a date that does not exist, or outside the supported range. */
export function lunarToSolar(year, month, day, leap, country) {
  if (![year, month, day].every(Number.isInteger) || month < 1 || month > 12 || day < 1 || day > 30) return { error: "Enter a whole number for the day (1–30), month (1–12) and year." };
  if (year < 1900 || year > 2099) return { error: RANGE_MSG };
  let r;
  try { r = AL.toSolar({ year, month, day, leap }, { country }); }
  catch (e) { return { error: /leap/i.test(e.message) ? `The lunar year ${year} has no leap ${ordinal(month)} month.` : /only 29/.test(e.message) ? `The ${leap ? "leap " : ""}${ordinal(month)} lunar month of ${year} has only 29 days.` : "That lunar date does not exist." }; }
  return inRange(r.date) ? { date: r.date } : { error: RANGE_MSG };
}
export function pageConvert() {
  const t = todayIso(), c = calendarCountry(), l = AL.toLunar(t, { country: c });
  return { html: `
    <h1>Lunar date converter</h1>
    <div class="two">
      <div class="card"><h2 class="h3">Gregorian → lunar</h2>
        <label>Gregorian date<input type="date" id="cv-d" value="${t}" min="1901-01-01" max="2099-12-31"></label>
        <label>Calendar ${calSelect("cv-c1", c)}</label>
        <div id="cv-o1" class="result" aria-live="polite"></div></div>
      <div class="card"><h2 class="h3">Lunar → Gregorian</h2>
        <div class="row3"><label>Lunar day<input type="number" id="cv-ld" min="1" max="30" value="${l.day}"></label><label>Lunar month<input type="number" id="cv-lm" min="1" max="12" value="${l.month}"></label><label>Lunar year<input type="number" id="cv-ly" min="1900" max="2099" value="${l.year}"></label></div>
        <label class="chk"><input type="checkbox" id="cv-leap"> Leap month</label>
        <label>Calendar ${calSelect("cv-c2", c)}</label>
        <div id="cv-o2" class="result" aria-live="polite"></div></div>
    </div>
    <p class="muted small">The Chinese, Vietnamese and Korean calendars follow the same rules in different time zones, so New Year's Day occasionally differs (for example 1985, 2007, 2027 in Korea and 2030). Supported range: January 1, 1901 to December 31, 2099 (lunar 11/11/1900 to 11/20/2099).</p>`,
  mount(root) {
    const f1 = () => { const s = $("#cv-d", root).value, o = $("#cv-o1", root); if (!s || !inRange(s)) { o.innerHTML = `<div class="warn">${RANGE_MSG}</div>`; return; }
      const L = AL.toLunar(s, { lang: "en", country: $("#cv-c1", root).value }), Y = yearInfo(L.year);
      o.innerHTML = `<div class="big">Day ${L.day}, ${lunarMonthName(L)}</div><div>Lunar year ${L.year} · ${L.yearName}, Year of the ${Y.title}</div><div>Day pillar ${L.dayName} · month pillar ${dayInfo(s, $("#cv-c1", root).value).mp.label}</div><div class="muted">Solar term: ${L.solarTerm}</div>`; };
    const f2 = () => {
      const o = $("#cv-o2", root), r = lunarToSolar(+$("#cv-ly", root).value, +$("#cv-lm", root).value, +$("#cv-ld", root).value, $("#cv-leap", root).checked, $("#cv-c2", root).value);
      o.innerHTML = r.date ? `<div class="big">${fmtDate(r.date, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>` : `<div class="warn">${r.error}</div>`;
    };
    ["cv-d", "cv-c1"].forEach((id) => $("#" + id, root).oninput = f1);
    ["cv-ld", "cv-lm", "cv-ly", "cv-leap", "cv-c2"].forEach((id) => $("#" + id, root).oninput = f2);
    f1(); f2();
  } };
}

// ---------- Auspicious days by activity ----------
export function pageLuckyDays(params = new URLSearchParams()) {
  const st = store.get("luckydays", { act: "wedding", from: todayIso(), n: 60, age: true });
  const fromUrl = params.get("activity"); if (fromUrl && ACT[fromUrl]) st.act = fromUrl;
  // A saved start date outside 1901–2099 (or not a date) is replaced by today, with a short note; a past date moves to today.
  const today = todayIso(), badSaved = st.from && !(isValidIso(st.from) && inRange(st.from)) ? String(st.from) : "";
  const start = badSaved || !st.from || st.from < today ? today : st.from;
  return { html: `
    <h1>Auspicious days</h1>
    ${profileBar()}
    <div class="quickpick" role="group" aria-label="Quick pick">${MAIN_ACTIVITIES.map((id) => `<button class="qp ${id === st.act ? "on" : ""}" data-act="${id}"><span aria-hidden="true">${ACT[id].icon}</span>${ACT[id].short}</button>`).join("")}</div>
    <div class="card form-inline">
      <label>Activity<select id="ld-act">${ACTIVITIES.map((a) => `<option value="${a.id}" ${a.id === st.act ? "selected" : ""}>${a.name}</option>`).join("")}</select></label>
      <label>From<span class="ld-from"><input type="date" id="ld-from" value="${start}" min="1901-01-01" max="2099-12-31"><button type="button" class="btn ghost" id="ld-today">Today</button></span></label>
      <label>Within<select id="ld-n">${[30, 60, 90, 180].map((n) => `<option ${n === st.n ? "selected" : ""} value="${n}">${n} days</option>`).join("")}</select></label>
      <label>Calendar ${calSelect("cal-country", calendarCountry())}</label>
      <label class="chk"><input type="checkbox" id="ld-age" ${st.age ? "checked" : ""}> Exclude zodiac clashes from recommendations</label>
    </div>
    ${badSaved ? `<p class="note small" id="ld-reset">The saved start date (${esc(badSaved)}) was outside the supported range, January 1, 1901 to December 31, 2099, so the list starts today instead.</p>` : ""}
    <div id="ld-out" aria-live="polite"></div>
    <p class="small muted"><button type="button" class="linkish" id="ld-how-btn">How days are scored ↓</button></p>`,
  mount(root) {
    const hb = $("#ld-how-btn", root); if (hb) hb.onclick = () => document.getElementById("ld-how")?.scrollIntoView({ behavior: "smooth" });
    mountProfileBar(root, () => location.reload());
    const c = calendarCountry(), csel = $("#cal-country", root); if (csel) csel.onchange = () => setCalendar(csel.value);
    const run = () => {
      const act = $("#ld-act", root).value, from = $("#ld-from", root).value || todayIso(), age = $("#ld-age", root).checked;
      let n = +$("#ld-n", root).value;
      // The almanac covers 1901–2099: refuse other start dates (and do not save them) and stop the list at December 31, 2099.
      if (!isValidIso(from) || !inRange(from)) { store.set("luckydays", { act, from: todayIso(), n, age }); $("#ld-out", root).innerHTML = `<div class="warn">${RANGE_MSG} <button type="button" class="btn ghost" id="ld-fix">Use today</button></div>`; const fx = $("#ld-fix", root); if (fx) fx.onclick = () => { $("#ld-from", root).value = todayIso(); run(); }; return; }
      store.set("luckydays", { act, from, n, age });
      const room = Math.round((Date.parse("2099-12-31T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 864e5) + 1, cut = room < n;
      if (cut) n = room;
      $$(".qp", root).forEach((b) => b.classList.toggle("on", b.dataset.act === act));
      const yb = age ? yearBranchOfProfile() : null;
      const all = findDays(from, n, act, yb, c);
      const clashes = (x) => yb != null && (x.info.dp.branchIndex - yb + 12) % 12 === 6;
      const best = [...all].filter((x) => !clashes(x)).sort((a, b) => b.s - a.s || a.info.date.localeCompare(b.info.date)).filter((x) => x.s >= 2).slice(0, 12).sort((a, b) => a.info.date.localeCompare(b.info.date));
      const nClash = all.filter(clashes).length;
      const ageNote = age && yb == null ? quickProfile("No birth profile yet, so no day is skipped. Add your birth date to skip days that clash with your sign.")
        : age ? `<p class="muted small">${nClash} day${nClash === 1 ? "" : "s"} that clash with the ${ANIMALS[yb].name} (your sign) ${nClash === 1 ? "is" : "are"} left out of the best days and marked below (−3 points, the same as on the Today page).</p>`
        : `<p class="muted small">Your zodiac sign is not taken into account.</p>`;
      $("#ld-out", root).innerHTML = `
        <h2>Best days for ${ACT[act].short.toLowerCase()}</h2>${ageNote}${cut ? `<p class="note small">The almanac on this site ends on December 31, 2099, so the list stops there (${n} day${n === 1 ? "" : "s"}).</p>` : ""}
        ${best.length ? `<div class="daylist">${best.map((x) => dayRow(x, true, false, act, c)).join("")}</div>` : emptyBest(n, cut, all.filter((x) => clashes(x) && x.s >= 2).length)}
        <details id="ld-all"><summary>Show all ${all.length} days</summary><div class="daylist compact"></div></details>`;
      // The full list (up to 180 rows) is built only when it is opened, so changing the range or activity stays quick.
      const det = $("#ld-all", root);
      det.ontoggle = () => { const box = det.lastElementChild; if (det.open && !box.childElementCount) box.innerHTML = all.map((x) => dayRow(x, false, clashes(x))).join(""); };
      mountQuickProfile(root);
      $$("[data-ld-n]", root).forEach((bt) => bt.onclick = () => { $("#ld-n", root).value = bt.dataset.ldN; run(); });
      const inc = $("#ld-inc", root); if (inc) inc.onclick = () => { $("#ld-age", root).checked = false; run(); };
    };
    $$("#ld-act,#ld-from,#ld-n,#ld-age", root).forEach((e) => e.onchange = run);
    $$(".qp", root).forEach((b) => b.onclick = () => { $("#ld-act", root).value = b.dataset.act; run(); });
    $("#ld-today", root).onclick = () => { $("#ld-from", root).value = todayIso(); const r = $("#ld-reset", root); if (r) r.remove(); run(); };
    run();
  } };
}
/** No "Good" day in the range: offer a longer range (unless the list already stops at 2099), and the good days that were
 * left out only because they clash with the user's sign. */
function emptyBest(n, cut, goodClashes) {
  const longer = cut ? [] : [60, 90, 180].filter((x) => x > n);
  return `<div class="card ld-empty"><p><b>No day reaches “Good” within ${n} days.</b> Good days for some activities are rare, especially in short ranges.</p>
    ${longer.length ? `<p class="ld-more">${longer.map((x) => `<button type="button" class="btn ghost" data-ld-n="${x}">Search ${x} days</button>`).join(" ")}</p>` : ""}
    ${goodClashes ? `<p class="small">${goodClashes} good day${goodClashes === 1 ? " was" : "s were"} left out because ${goodClashes === 1 ? "it clashes" : "they clash"} with your sign. <button type="button" class="linkish" id="ld-inc">Show ${goodClashes === 1 ? "it" : "them"} anyway</button></p>` : ""}</div>`;
}
/** "Add to calendar" links for one lucky day: Google Calendar and an .ics file (Apple Calendar, Outlook). */
export function addToCalendar(I, act, hours, url, country = calendarCountry()) {
  const cal = (CALENDARS.find(([k]) => k === country) || CALENDARS[0])[1];
  const ev = { date: I.date, title: `Auspicious day: ${ACT[act].short} (Chinese almanac)`, uid: `${I.date}-${act}-${country}@luckyalmanac.com`,
    details: `A good day for ${ACT[act].name.toLowerCase()} by the Chinese almanac (${I.spirit.good ? "Yellow Path" : "Black Path"} day, lunar ${lunarShort(I.lunar)} in the ${cal}, ${I.dp.label} day, clashes with ${I.clash.name}).${hours ? ` Lucky hours: ${hours}.` : ""}`, url };
  const what = `${fmtDate(I.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} (${ACT[act].short.toLowerCase()})`;
  return `<span class="addcal"><a href="${esc(googleCalendarUrl(ev))}" target="_blank" rel="noopener nofollow" aria-label="Add ${esc(what)} to Google Calendar">Add to Google Calendar</a> · <a href="${esc(icsDataUrl(ev))}" download="lucky-day-${I.date}.ics" rel="nofollow" aria-label="Download ${esc(what)} as an .ics file for Apple Calendar or Outlook">Download .ics</a></span>`;
}
function dayRow(x, withHours, skipped = false, act = null, country = calendarCountry()) {
  const v = verdict(x.s), I = x.info;
  const hours = withHours ? AL.auspiciousHours(I.date, { lang: "en" }).hours.filter((h) => h.auspicious).map((h) => h.range.replace("-", "–")).join(", ") : "";
  const link = act ? new URL(dayHref(I.date, country), location.href).href : "";
  return `<div class="dayrow ${v.c} ${skipped ? "skipped" : ""}"><div class="dr-date"><b>${fmtDate(I.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</b>${skipped ? `<span class="tag bad">Skipped: clashes with your sign</span>` : ""}<span>Lunar ${lunarShort(I.lunar)} · ${I.dp.label} · clashes with ${I.clash.name}</span>${hours ? `<span class="small">Lucky hours: ${hours}</span>` : ""}${act ? addToCalendar(I, act, hours, link, country) : ""}</div>
    <div class="dr-score"><span class="pill ${v.c}">${v.t}</span><small>${x.s > 0 ? "+" : ""}${x.s} pts</small></div>
    <ul class="dr-why">${x.why.map((w) => `<li class="${w.n > 0 ? "p" : w.n < 0 ? "n" : ""}">${w.n > 0 ? "+" : w.n < 0 ? "−" : "·"} ${esc(w.t)}</li>`).join("")}</ul></div>`;
}

// ---------- Zodiac & compatibility ----------
function relation(a, b) {
  const out = [];
  if (a.bi === b.bi) out.push(["mid", "Same sign"]);
  const th = TRINES.findIndex((g) => g.includes(a.bi) && g.includes(b.bi)); if (th >= 0 && a.bi !== b.bi) out.push(["good", `Trine: ${TRINE_NAMES[th]}`]);
  if (SIX_HARMONY[a.bi] === b.bi) out.push(["good", "Six Harmony (secret friends)"]);
  if ((a.bi - b.bi + 12) % 12 === 6) out.push(["bad", "Direct clash (opposite signs)"]);
  else if (FOUR_CLASHES.some((g) => g.includes(a.bi) && g.includes(b.bi)) && a.bi !== b.bi) out.push(["mid", "Same clash group"]);
  if (SIX_HARM[a.bi] === b.bi) out.push(["bad", "Six Harm"]);
  const ha = a.naYinElement, hb = b.naYinElement;
  if (ha === hb) out.push(["mid", `Same Na Yin element (${ha})`]);
  else if (GENERATES[ha] === hb || GENERATES[hb] === ha) out.push(["good", `Elements support each other: ${GENERATES[ha] === hb ? ha + " feeds " + hb : hb + " feeds " + ha}`]);
  else if (CONTROLS[ha] === hb || CONTROLS[hb] === ha) out.push(["bad", `Elements conflict: ${CONTROLS[ha] === hb ? ha + " controls " + hb : hb + " controls " + ha}`]);
  return out;
}
export function pageZodiac() {
  const p = activeProfile(); const y0 = p ? AL.toLunar(p.date, { country: calendarCountry() }).year : 1990;
  return { html: `
    <h1>Chinese zodiac & compatibility</h1>
    <div class="card"><label>Lunar birth year<input type="number" id="cg-y" min="1901" max="2099" value="${y0}"></label><div id="cg-o" aria-live="polite"></div>
    <p class="muted small">The zodiac year starts on Chinese New Year, not January 1. If you were born in January or early February, check the date of that year's New Year below.</p></div>
    <div class="card"><h2 class="h3">Compare two people</h2><div class="row2"><label>First person's lunar birth year<input type="number" id="cg-a" min="1900" max="2099" step="1" value="${y0}"></label><label>Second person's lunar birth year<input type="number" id="cg-b" min="1900" max="2099" step="1" value="${y0 + 2}"></label></div><div id="cg-r" aria-live="polite"></div></div>`,
  mount(root) {
    // Only whole years in range are calculated; anything else clears the old result and explains why.
    const yearOf = (id, lo) => { const raw = $(id, root).value.trim(), y = Number(raw); return raw !== "" && Number.isInteger(y) && y >= lo && y <= 2099 ? y : null; };
    const f = () => { const y = yearOf("#cg-y", 1901); if (y == null) { $("#cg-o", root).innerHTML = `<p class="muted">Enter a whole year between 1901 and 2099.</p>`; return; } const F = yearInfo(y), nY = newYearOf(y, calendarCountry());
      const th = TRINES.find((g) => g.includes(F.bi)), cl = (F.bi + 6) % 12;
      $("#cg-o", root).innerHTML = `<div class="result"><div class="big">${y}: ${F.label}, Year of the ${F.title}</div><p>${F.animal.trait}</p>
      <p><b>New Year that year:</b> ${fmtDate(nY, { month: "long", day: "numeric", year: "numeric" })} · <b>Na Yin element:</b> ${F.naYin} (<span class="elem" style="--c:${ELEMENTS[F.naYinElement].color}">${F.naYinElement}</span>)</p>
      <p><b>Best matches:</b> ${th.filter((i) => i !== F.bi).map((i) => ANIMALS[i].name).join(", ")} (trine) and ${ANIMALS[SIX_HARMONY[F.bi]].name} (six harmony) · <b>Clash:</b> ${ANIMALS[cl].name}</p></div>`; };
    const g = () => { const ya = yearOf("#cg-a", 1900), yb = yearOf("#cg-b", 1900);
      if (ya == null || yb == null) { $("#cg-r", root).innerHTML = `<p class="muted">Enter both lunar birth years as whole numbers between 1900 and 2099. (Someone born in January or early February 1901 belongs to the lunar year 1900.)</p>`; return; }
      const a = yearInfo(ya), b = yearInfo(yb);
      $("#cg-r", root).innerHTML = `<p>${a.label} (${a.animal.name}, ${a.naYin}) and ${b.label} (${b.animal.name}, ${b.naYin})</p><div class="dc-tags">${relation(a, b).map(([cl, t]) => `<span class="tag ${cl}">${t}</span>`).join("")}</div>${TC ? `<p><a href="${TC.base}chinese-zodiac-compatibility/${[a.bi, b.bi].sort((x, y) => x - y).map((i) => ANIMALS[i].slug).join("-and-")}/">Read the full ${ANIMALS[Math.min(a.bi, b.bi)].name} and ${ANIMALS[Math.max(a.bi, b.bi)].name} compatibility →</a></p>` : ""}<p class="muted small">Compared by the earthly branches of the two signs and the Na Yin elements of the two exact birth years, the popular way of matching people. The pair pages compare the signs only. For cultural reference only.</p>`; };
    $("#cg-y", root).oninput = f; $("#cg-a", root).oninput = g; $("#cg-b", root).oninput = g; f(); g();
  } };
}

// ---------- Birth profile ----------
export function pageProfile(params) {
  const editId = params.get("edit"), back = params.get("back"), ps = profiles();
  const backKey = back && back in PATHS && back !== "profile" ? back : null;
  const p = ps.find((x) => x.id === editId) || (params.get("new") || !ps.length ? null : undefined);
  const form = (p) => {
    const L = p ? AL.toLunar(p.date, { country: calendarCountry() }) : null;
    return `<form class="card" id="pf" novalidate>
      <h2 class="h3">${p ? "Edit profile" : "New profile"}</h2>
      <div class="row2"><label>Name<input name="name" value="${esc(p?.name || "")}" placeholder="Alex Chen" autocomplete="name"></label>
      <label>Gender<select name="gender"><option value="male" ${p?.gender !== "female" ? "selected" : ""}>Male</option><option value="female" ${p?.gender === "female" ? "selected" : ""}>Female</option></select></label></div>
      <p class="muted small">Zi Wei Dou Shu and BaZi use gender to set the direction of the luck periods.</p>
      <div class="seg"><label><input type="radio" name="cal" value="greg" checked> Gregorian birth date</label><label><input type="radio" name="cal" value="lunar"> Lunar birth date</label></div>
      <div id="pf-greg"><label>Birth date<input type="date" name="date" value="${p?.date || "1990-01-01"}" min="1901-01-01" max="2099-12-31"></label></div>
      <div id="pf-lunar" hidden><div class="row3"><label>Day<input type="number" name="ld" min="1" max="30" value="${L?.day || 1}"></label><label>Month<input type="number" name="lm" min="1" max="12" value="${L?.month || 1}"></label><label>Year<input type="number" name="ly" min="1900" max="2099" value="${L?.year || 1990}"></label></div><label class="chk"><input type="checkbox" name="leap" ${L?.leap ? "checked" : ""}> Leap month</label></div>
      <div class="row2"><label>Birth time (local clock)<input type="time" name="time" value="${p?.time || ""}"></label>
      <label class="chk" style="align-self:end"><input type="checkbox" name="notime" ${p && !p.time ? "checked" : ""}> I don't know my birth time</label></div>
      <div class="row2"><label>Birth place<select name="place">${cityOptions(p?.place ?? "")}</select></label>
      <label>UTC offset at birth<span class="tzrow"><select name="tzmode" aria-label="How the UTC offset is set"><option value="auto">Automatic</option><option value="manual">Manual</option></select><input type="number" step="any" min="-12" max="14" name="tz" value="${Number.isFinite(p?.tz) ? p.tz : ""}" aria-label="UTC offset in hours"></span></label></div>
      <div id="pf-ll" ${p?.place === "custom" ? "" : "hidden"}><div class="row3"><label>Latitude<input type="number" step="0.0001" name="lat" value="${p?.lat ?? ""}"></label><label>Longitude<input type="number" step="0.0001" name="lon" value="${p?.lon ?? ""}"></label>
      <label>Time zone<select name="zone"><option value="">— choose —</option>${ZONES.map((z) => `<option ${p?.zone === z ? "selected" : ""}>${z}</option>`).join("")}</select></label></div></div>
      <p class="muted small" id="pf-tzinfo"></p><button type="button" class="btn ghost" id="pf-usedev" hidden></button>
      <div id="pf-fold" class="warn" hidden><label>This clock time happened twice that night, because the clocks went back. Which one was it?<select name="tzfold"></select></label></div>
      <div id="pf-gap" class="warn" hidden role="status"><p id="pf-gap-msg"></p><label id="pf-gap-ok" class="chk gap-ok"><input type="checkbox" name="gapok"> <span></span></label></div>
      <p class="muted small"><b>Automatic</b> works out the offset from the birth place, date and time, including daylight saving time and historical changes, and updates when you change them. Choose <b>Manual</b> to type your own value (0 means UTC+0).</p>
      <div id="pf-err" class="warn" hidden role="alert"></div>
      <div class="btns"><button class="btn" type="submit">Save profile</button>${p ? `<button class="btn ghost danger" type="button" id="pf-del">Delete profile</button>` : ""}<a class="btn ghost" href="#${backKey || "profile"}">Cancel</a></div>
    </form>`;
  };
  const list = () => `<div class="plist">${ps.map((x) => `<div class="pitem ${activeProfile()?.id === x.id ? "act" : ""}"><div><b>${esc(x.name || "Unnamed")}</b><div class="muted small">${profileSummary(x)}</div></div><div class="btns"><button class="btn ghost" data-use="${x.id}">Use</button><a class="btn ghost" href="#profile?edit=${x.id}${backKey ? "&back=" + backKey : ""}">Edit</a></div></div>`).join("")}</div><a class="btn" href="#profile?new=1${backKey ? "&back=" + backKey : ""}">+ Add a profile</a>`;
  return { html: `<h1>Birth profiles</h1><p class="muted">Profiles are stored only in this browser and are never sent anywhere.</p>${importNotice()}${p === undefined ? list() + syncPanel() : form(p) + (!ps.length ? syncPanel() : "")}`,
  mount(root) {
    mountSync(root, () => window.dispatchEvent(new HashChangeEvent("hashchange")));
    $$("[data-use]", root).forEach((b) => b.onclick = () => { store.set("active", b.dataset.use); toast("Profile selected"); go(backKey || "today"); });
    const f = $("#pf", root); if (!f) return;
    const zoneNow = () => (f.place.value === "custom" ? f.zone.value : f.place.value === "" ? "" : (CITIES[f.place.value] || [])[3]) || "";
    // A profile saved in Automatic mode without a birth place keeps the zone it was saved with, even when it is edited
    // on a device set to another zone; switching to this device's zone is an explicit choice (#pf-usedev).
    const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
    let savedZone = p && (p.place ?? "") === "" && p.tzMode !== "manual" && p.zoneUsed ? p.zoneUsed : null;
    const zoneFor = () => zoneNow() || savedZone || deviceZone();
    const date = () => { if (f.cal.value !== "lunar") return f.date.value; const r = lunarToSolar(+f.ly.value, +f.lm.value, +f.ld.value, f.leap.checked, calendarCountry()); return r.date || ""; };
    const timeNow = () => (f.notime.checked ? "12:00" : f.time.value || "12:00");
    const tzInfo = () => { const d = date(); return d ? zoneTimeInfo(zoneFor(), d, timeNow()) : null; };
    // Offset for the entered clock time; for a time that happened twice, the occurrence chosen in the form (or saved earlier).
    const computed = () => { const r = tzInfo(); if (!r) return null; if (r.status === "ambiguous") { const i = +(f.tzfold.value || 0); return r.offsets[i] ?? r.offset; } return r.offset; };
    // Old profiles have no saved mode: treat them as automatic only if the saved value matches the automatic one.
    let mode = p?.tzMode;
    if (!mode) mode = !p || !Number.isFinite(p.tz) ? "auto" : Math.abs(zoneOffset(zoneFor(), p.date, p.time || "12:00") - p.tz) < 0.13 ? "auto" : "manual";
    // Older Automatic profiles with no birth place and no saved zone: if this device's zone gives a different offset,
    // keep the saved offset (as Manual) instead of silently moving the moment of birth.
    if (p && mode === "auto" && !savedZone && (p.place ?? "") === "" && Number.isFinite(p.tz) && Math.abs((zoneOffset(deviceZone(), p.date, p.time || "12:00") ?? p.tz) - p.tz) > 0.01) mode = "manual";
    f.tzmode.value = mode;
    const autoTz = () => {
      const r = tzInfo(), auto = f.tzmode.value === "auto", fold = $("#pf-fold", root), gap = $("#pf-gap", root);
      // Daylight-saving edge cases: a time that happened twice gets a choice; a time that never existed gets a warning.
      if (r && r.status === "ambiguous" && !f.notime.checked) {
        const keep = f.tzfold.value || (p && p.tzFold != null ? String(p.tzFold) : "0");
        f.tzfold.innerHTML = r.offsets.map((o, i) => `<option value="${i}">${i ? "The second time" : "The first time"} (${fmtTz(o)})</option>`).join("");
        f.tzfold.value = keep; fold.hidden = false;
      } else { fold.hidden = true; f.tzfold.innerHTML = ""; }
      if (r && r.status === "gap" && !f.notime.checked) {
        // A clock time that never existed: say how far the clocks jumped and which real time would be used.
        const g = gapClock(date(), timeNow(), r), mins = Math.round(g.jump * 60);
        const size = mins % 1440 === 0 ? `${mins / 1440} day${mins === 1440 ? "" : "s"}` : mins % 60 === 0 ? `${mins / 60} hour${mins === 60 ? "" : "s"}` : `${mins} minutes`;
        const used = `${g.time} on ${fmtDate(g.date, { month: "long", day: "numeric", year: "numeric" })} (${fmtTz(g.offset)})`;
        $("#pf-gap-msg", root).textContent = `${f.time.value} on ${fmtDate(date(), { month: "long", day: "numeric", year: "numeric" })} did not exist in ${zoneFor()}: the clocks jumped forward ${size}, from ${fmtTz(r.before)} to ${fmtTz(r.after)}. Please check the birth time.`;
        // The confirmation belongs to this exact date, time, zone and mode; any change clears it.
        const key = `${date()} ${f.time.value} ${zoneFor()} ${f.tzmode.value}`;
        if (f.gapok.dataset.key !== key) { f.gapok.checked = false; f.gapok.dataset.key = key; }
        $("#pf-gap-ok span", root).textContent = `Keep it and use the time the clocks showed at that moment: ${used}.`;
        $("#pf-gap-ok", root).hidden = !auto;
        gap.hidden = false;
      } else { gap.hidden = true; f.gapok.checked = false; f.gapok.dataset.key = ""; }
      const off = computed(), info = $("#pf-tzinfo", root);
      f.tz.readOnly = auto;
      if (auto && off != null) f.tz.value = off;
      if (off == null) { info.textContent = ""; return; }
      const where = zoneNow() ? zoneFor() : savedZone ? `${savedZone} (saved with this profile; choose a birth place to change it)` : `${zoneFor()} (your device; choose a birth place for accuracy)`;
      const useDev = $("#pf-usedev", root);
      useDev.hidden = !(auto && !zoneNow() && savedZone && savedZone !== deviceZone());
      useDev.textContent = `Use this device's time zone instead (${deviceZone()})`;
      info.textContent = `${where} on that date: ${fmtTz(off)}.${!auto && f.tz.value !== "" && Number(f.tz.value) !== off ? " Your manual value is used instead." : ""}`;
    };
    const sync = () => { const lunar = f.cal.value === "lunar"; $("#pf-lunar", root).hidden = !lunar; $("#pf-greg", root).hidden = lunar; $("#pf-ll", root).hidden = f.place.value !== "custom"; f.time.disabled = f.notime.checked; autoTz(); };
    $$("input[name=cal]", f).forEach((r) => r.onchange = sync);
    ["notime", "place", "zone", "date", "time", "ld", "lm", "ly", "leap", "tzmode", "tzfold"].forEach((n) => f[n].addEventListener("change", sync));
    ["date", "time", "ld", "lm", "ly"].forEach((n) => f[n].addEventListener("input", sync));
    f.tz.addEventListener("input", autoTz);
    $("#pf-usedev", root).onclick = () => { savedZone = null; sync(); };
    sync();
    const del = $("#pf-del", root); if (del) del.onclick = () => { if (!del.dataset.sure) { del.dataset.sure = "1"; del.textContent = "Click again to delete for good"; return; } deleteProfile(editId); toast("Profile deleted"); go("profile", backKey ? "back=" + backKey : ""); };
    f.onsubmit = (e) => {
      e.preventDefault(); const err = $("#pf-err", root); err.hidden = true;
      const d = date();
      if (!d) { err.textContent = f.cal.value === "lunar" ? lunarToSolar(+f.ly.value, +f.lm.value, +f.ld.value, f.leap.checked, calendarCountry()).error : "Enter a birth date."; err.hidden = false; return; }
      if (!inRange(d)) { err.textContent = "The birth date must be between 1901 and 2099."; err.hidden = false; return; }
      if (!f.notime.checked && !f.time.value) { err.textContent = "Enter a birth time or tick “I don't know my birth time”."; err.hidden = false; return; }
      const auto = f.tzmode.value === "auto", tzRaw = f.tz.value.trim(), tz = auto ? computed() ?? 0 : tzRaw === "" ? NaN : Number(tzRaw);
      if (!auto && !(Number.isFinite(tz) && tz >= -12 && tz <= 14)) { err.textContent = "Enter a manual UTC offset between −12 and 14 (0 means UTC+0), or choose Automatic."; err.hidden = false; return; }
      const lat = f.lat.value === "" ? null : +f.lat.value, lon = f.lon.value === "" ? null : +f.lon.value;
      if (f.place.value === "custom" && (lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180)) { err.textContent = "Enter a valid latitude (−90 to 90) and longitude (−180 to 180)."; err.hidden = false; return; }
      // Automatic mode and a clock time that never existed: ask for a real time, or save the time the clocks showed.
      let saveDate = d, saveTime = f.notime.checked ? "" : f.time.value, saveTz = tz;
      const gi = auto && !f.notime.checked ? zoneTimeInfo(zoneFor(), d, f.time.value) : null;
      if (gi && gi.status === "gap") {
        if (!f.gapok.checked) { err.textContent = "This birth time did not exist in that place (the clocks jumped forward). Change the time, or tick the box above to use the time the clocks showed."; err.hidden = false; return; }
        const g = gapClock(d, f.time.value, gi); saveDate = g.date; saveTime = g.time; saveTz = g.offset;
      }
      const prof = { id: editId || "p" + Date.now().toString(36), name: f.name.value.trim(), gender: f.gender.value, date: saveDate, time: saveTime,
        place: f.place.value, lat, lon, zone: f.place.value === "custom" ? f.zone.value || null : null, tz: saveTz, tzMode: auto ? "auto" : "manual", zoneUsed: auto ? zoneFor() : null, tzFold: $("#pf-fold", root).hidden ? null : +(f.tzfold.value || 0) };
      saveProfile(prof); toast("Profile saved"); go(backKey || "zi-wei");
    };
  } };
}
