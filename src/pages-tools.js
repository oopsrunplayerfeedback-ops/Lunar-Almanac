// Lunar age calculator and Chinese gender calendar (light calendar bundle).
import * as AL from "@nhatnguyet/am-lich";
import { todayIso, inRange, isValidIso, lunarMonthName, yearInfo, ordinal } from "./core.js";
import { CALENDARS } from "./data/almanac.js";
import { ANIMALS } from "./data/bazi.js";
import { GENDER_AGE_MIN, GENDER_AGE_MAX } from "./data/gender.js";
import { agesOn, nextLunarBirthday, genderReading, genderNeighbors, conceptionFromDue, conceptionFromLmp } from "./lunar-age.js";
import { TC, $, esc, fmtDate, activeProfile, calendarCountry, store, dayHref, CAL_NAMES } from "./ui.js";

const RANGE = "Enter dates between January 1, 1901 and December 31, 2099.";
const long = (s) => fmtDate(s, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
const mdy = (s) => fmtDate(s, { month: "long", day: "numeric", year: "numeric" });
const calSelect = (id, c) => `<select id="${id}" aria-label="Calendar">${CALENDARS.map(([k, n]) => `<option value="${k}" ${k === c ? "selected" : ""}>${n}</option>`).join("")}</select>`;
const animalHref = (bi) => (TC ? `${TC.base}chinese-zodiac/${ANIMALS[bi].slug}/` : "#zodiac");
const lunarLabel = (L) => `${L.month}${L.leap ? " (leap)" : ""}/${L.day}`;
// A date inside 1901–2099 links to its calendar page; later dates (e.g. New Year 2100) are plain text.
const dateLink = (s, c) => (inRange(s) ? `<a href="${dayHref(s, c)}">${long(s)}</a>` : long(s));
const okDate = (s) => !!s && isValidIso(s) && inRange(s);

// ---------- Lunar age ----------
// Dates entered stay in memory while the visitor switches calendar or the page redraws.
const LA = { b: null, on: null };
export function pageLunarAge() {
  const p = activeProfile(), c = calendarCountry();
  const b = LA.b ?? p?.date ?? "", on = LA.on ?? todayIso();
  return { html: `
    <h1>Lunar age calculator</h1>
    <div class="card form-inline">
      <label>Date of birth<input type="date" id="la-b" value="${esc(b)}" min="1901-01-01" max="2099-12-31"></label>
      <label>Age on<input type="date" id="la-on" value="${esc(on)}" min="1901-01-01" max="2099-12-31"></label>
      <label>Calendar ${calSelect("la-cal", c)}</label>
    </div>
    <div id="la-out" aria-live="polite"></div>`,
  mount(root) {
    const run = () => {
      const b = $("#la-b", root).value, on = $("#la-on", root).value, c = $("#la-cal", root).value, o = $("#la-out", root);
      LA.b = b; LA.on = on;
      if (!b) { o.innerHTML = `<p class="muted">Enter a date of birth to see the lunar age.</p>`; return; }
      if (!okDate(b) || !okDate(on)) { o.innerHTML = `<div class="warn">${RANGE}</div>`; return; }
      if (on < b) { o.innerHTML = `<div class="warn">The “age on” date is before the date of birth.</div>`; return; }
      const A = agesOn(b, on, c), Y = yearInfo(A.lunarBirth.year), nb = nextLunarBirthday(b, on, c), diff = A.lunar - A.western;
      const used = nb && nb.used, usedLabel = used ? `${used.month}${used.leap ? " (leap)" : ""}/${used.day}` : "";
      o.innerHTML = `<div class="card result-card">
        <p class="small muted">Calendar: ${esc(CAL_NAMES[c] || c)}</p>
        <div class="facts"><div><span>Lunar age</span><b>${A.lunar}</b></div><div><span>Western age</span><b>${A.western}</b></div><div><span>Traditional Korean age (changes Jan 1)</span><b>${A.korean}</b></div></div>
        <p>Born on ${mdy(b)}, which is <b>lunar ${lunarLabel(A.lunarBirth)}</b> (day ${A.lunarBirth.day} of the ${lunarMonthName(A.lunarBirth)}) in the ${A.lunarBirth.yearName} year: the <a href="${animalHref(Y.bi)}">Year of the ${Y.title}</a>.</p>
        <p>On ${mdy(on)} the lunar age is <b>${A.lunar}</b>, ${diff === 0 ? "the same as the Western age" : `${diff === 1 ? "one year" : `${diff} years`} more than the Western age`}: the lunar count starts at 1 at birth and goes up at Lunar New Year, not on the birthday. It goes up to <b>${A.lunar + 1}</b> at the next Lunar New Year, on ${dateLink(A.nextNewYear, c)}.</p>
        ${nb ? `<p><b>Next lunar birthday:</b> ${long(nb.date)} (lunar ${usedLabel})${nb.note ? `. The birthday is lunar ${lunarLabel(A.lunarBirth)}, but ${esc(nb.note)}` : ""}.</p>` : ""}
        <p class="muted small">Lunar age counts 1 at birth and adds a year at every Lunar New Year (the Chinese and Vietnamese custom), so it can be up to 3 years more than the Western age. The traditional Korean age adds a year every January 1; since June 2023 South Korea uses Western age for legal purposes.</p></div>`;
    };
    ["#la-b", "#la-on"].forEach((s) => ($(s, root).oninput = run));
    // Switching calendar only redraws the result, so the dates and the keyboard focus stay where they are.
    $("#la-cal", root).onchange = () => { store.set("calendar", $("#la-cal", root).value); run(); };
    run();
  } };
}

// ---------- Chinese gender calendar ----------
// Each input mode remembers its own date, so switching mode never gives a date a different meaning.
const GC = { m: null, mode: "conc", d: { conc: "", due: "", lmp: "" } };
const LABEL = { conc: "Conception date", due: "Due date", lmp: "First day of the last period" };
export function pageGender() {
  const p = activeProfile(), mother = GC.m ?? (p && p.gender === "female" ? p.date : "");
  return { html: `
    <h1>Chinese gender calendar</h1>
    <div class="card">
      <p class="fun-note"><b>For fun only.</b> This is a folk chart, not a medical test.</p>
      <div class="row2"><label>Mother's date of birth<input type="date" id="gc-m" value="${esc(mother)}" min="1901-01-01" max="2099-12-31"></label>
      <label>I know<select id="gc-mode">${Object.entries({ conc: "the conception date", due: "the due date", lmp: "the first day of the last period" }).map(([k, t]) => `<option value="${k}" ${k === GC.mode ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
      <label><span id="gc-dl">${LABEL[GC.mode]}</span><input type="date" id="gc-d" value="${esc(GC.d[GC.mode])}" min="1901-01-01" max="2099-12-31"></label>
      <p class="muted small">The chart uses the Chinese calendar. Dates are converted for you; nothing you enter leaves your browser.</p>
    </div>
    <div id="gc-out" aria-live="polite"></div>`,
  mount(root) {
    const word = (r) => (r === "B" ? "Boy" : "Girl");
    const clearCell = () => document.querySelectorAll("#gchart td.hl").forEach((td) => { td.classList.remove("hl"); td.removeAttribute("aria-current"); td.querySelector(".sr-only")?.remove(); });
    const run = () => {
      const m = $("#gc-m", root).value, mode = $("#gc-mode", root).value, d = $("#gc-d", root).value, o = $("#gc-out", root);
      GC.m = m; GC.mode = mode; GC.d[mode] = d;
      clearCell();
      if (!m || !d) { o.innerHTML = `<p class="muted">Enter the mother's date of birth and the ${LABEL[mode].toLowerCase()} to read the chart.</p>`; return; }
      if (!okDate(m) || !okDate(d)) { o.innerHTML = `<div class="warn">${RANGE}</div>`; return; }
      const conc = mode === "due" ? conceptionFromDue(d) : mode === "lmp" ? conceptionFromLmp(d) : d;
      if (!okDate(conc)) { o.innerHTML = `<div class="warn">The estimated conception date (${mdy(conc)}) is outside 1901–2099.</div>`; return; }
      if (conc <= m) { o.innerHTML = `<div class="warn">The conception date must be after the mother's date of birth.</div>`; return; }
      const G = genderReading(m, conc, "CN"), lc = G.lunarConception, est = mode !== "conc";
      const estLine = est ? `<p>Estimated conception date: <b>${long(conc)}</b> (${mode === "due" ? "38 weeks before the due date" : "2 weeks after the first day of the last period"}). This is only an estimate, so the result below may change by a few days.</p>` : "";
      if (!G.result) { o.innerHTML = `<div class="card">${estLine}<p>The mother's lunar age at conception is <b>${G.age}</b>. The traditional chart only covers lunar ages ${GENDER_AGE_MIN} to ${GENDER_AGE_MAX}, so it gives no reading.</p></div>`; return; }
      // Real dates a few days either side: near a lunar month or Lunar New Year the cell (month and even age) can change.
      const near = genderNeighbors(m, conc, est ? 7 : 3, "CN");
      o.innerHTML = `<div class="card gc-res gc-${G.result.toLowerCase()}"><p class="small muted gc-label">Chart result</p><div class="gc-word">${word(G.result)}</div>
        <p>The traditional chart reads <b>${word(G.result).toLowerCase()}</b> for a mother of lunar age <b>${G.age}</b> conceiving in the <b>${ordinal(G.month)} lunar month</b>.</p>${estLine}
        <ul><li>Mother's lunar age at conception: ${G.age} (born in the lunar year ${G.lunarMother.year}, conception in the lunar year ${lc.year}).</li>
        <li>Conception on ${mdy(conc)} is lunar ${lunarLabel(lc)}: the ${lunarMonthName(lc)}${lc.leap ? " (a leap month is read as the month it repeats)" : ""}.</li></ul>
        ${near.map((n) => `<p class="note small">If conception was on ${mdy(n.date)} (${Math.abs((Date.parse(n.date) - Date.parse(conc)) / 864e5)} day${Math.abs((Date.parse(n.date) - Date.parse(conc)) / 864e5) === 1 ? "" : "s"} ${n.dir < 0 ? "earlier" : "later"}), the chart would use lunar age ${n.age} and the ${ordinal(n.month)} lunar month: <b>${n.result ? word(n.result).toLowerCase() : "no reading"}</b>.</p>`).join("")}
        <p class="muted small">Just for fun: a study of 2.8 million births found the chart right about half the time, like tossing a coin. An ultrasound scan or a blood test (NIPT) is the reliable way to know.</p></div>`;
      const cell = document.querySelector(`#gchart td[data-k="${G.age}-${G.month}"]`);
      if (cell) { cell.classList.add("hl"); cell.setAttribute("aria-current", "true"); cell.insertAdjacentHTML("beforeend", `<span class="sr-only"> (your result)</span>`); }
    };
    $("#gc-mode", root).onchange = () => { const mode = $("#gc-mode", root).value; $("#gc-dl", root).textContent = LABEL[mode]; $("#gc-d", root).value = GC.d[mode] || ""; run(); };
    ["#gc-m", "#gc-d"].forEach((s) => ($(s, root).oninput = run));
    run();
  } };
}
