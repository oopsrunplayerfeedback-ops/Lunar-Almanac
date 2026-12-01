// The "Today" widget on the home page: moon phase from the lunar day, a live clock with the
// current double hour, and a countdown to the next lunar festival. Elements with data-h="..." come from the generator.
import * as AL from "@nhatnguyet/am-lich";
import { dayDetail, todayIso, parseIso, pad, inRange, WEEKDAYS, MONTHS, lunarMonthName, yearInfo } from "./core.js";
import { FESTIVALS } from "./data/almanac.js";
import { calendarCountry, fmtDate, dayHref, CAL_NAMES } from "./ui.js";

/** Draw the Moon for a lunar day (1–30). */
export function moonSvg(lunarDay, size = 132) {
  const p = ((lunarDay - 1) / 29.53) % 1, k = (1 - Math.cos(2 * Math.PI * p)) / 2;
  const r = size / 2 - 6, c = size / 2, rx = Math.max(0.01, r * Math.abs(1 - 2 * k));
  const waxing = p < 0.5, sl = waxing ? 1 : 0, st = (k > 0.5) === waxing ? 1 : 0;
  const lit = `M${c} ${c - r}A${r} ${r} 0 0 ${sl} ${c} ${c + r}A${rx} ${r} 0 0 ${st} ${c} ${c - r}Z`;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="moon" role="img" aria-label="The Moon on lunar day ${lunarDay}">
    <defs><radialGradient id="mg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff8e1"/><stop offset="1" stop-color="#e9cf8e"/></radialGradient>
    <filter id="mglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <circle cx="${c}" cy="${c}" r="${r}" fill="#e9cf8e" opacity=".35" filter="url(#mglow)"/>
    <circle cx="${c}" cy="${c}" r="${r}" fill="#1a2148"/>
    <path d="${lit}" fill="url(#mg)"/>
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="rgba(233,207,142,.55)" stroke-width="1"/></svg>`;
}

function nextFestival(today, country) {
  const y = parseIso(today).y, out = [];
  for (const ly of [y - 1, y, y + 1]) for (const [k, name] of Object.entries(FESTIVALS.lunar)) {
    const [d, m] = k.split("/").map(Number);
    try { const r = AL.toSolar({ year: ly, month: m, day: d, leap: false }, { country }); if (r.date >= today) out.push({ name, date: r.date }); } catch { /* skip */ }
  }
  out.sort((a, b) => a.date.localeCompare(b.date));
  return out[0];
}
const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);

let timer = null;
/** Fill the widget for today; safe to call again after the calendar region changes. */
export function mountHero(el, base, y0, y1) {
  clearInterval(timer);
  const set = (k, v) => el.querySelectorAll(`[data-h="${k}"]`).forEach((n) => { n.innerHTML = v; });
  const s = todayIso();
  if (!inRange(s)) return;
  const country = calendarCountry(), D = dayDetail(s, country), L = D.lunar, Y = yearInfo(L.year);
  set("solar", fmtDate(s, { weekday: "long", year: "numeric", month: "long", day: "numeric" }));
  set("lday", L.day);
  set("lmonth", `${lunarMonthName(L)} · Year of the ${Y.title}`);
  set("cal", `Date follows your device's local time · ${CAL_NAMES[country] || CAL_NAMES.CN}`);
  set("hours", `<b>Lucky hours:</b> ${D.hours.filter((h) => h.auspicious).map((h) => `${h.animal} ${h.range.replace("-", "–")}`).join(" · ")}`);
  set("canchi", `${D.dp.label} day · ${L.monthName} month · ${L.yearName} year`);
  set("verdict", `<b>${D.spirit.good ? "Auspicious day" : "Inauspicious day"}</b> · ${D.spirit.good ? "Yellow Path" : "Black Path"} (${D.spirit.name})`);
  el.querySelectorAll('[data-h="verdict"]').forEach((n) => { n.className = "t-verdict " + (D.spirit.good ? "good" : "bad"); });
  set("than", `<span class="tag">${D.officer.name} officer</span><span class="tag">Clashes with ${D.clash.name}</span><span class="tag">${D.term.current.name}</span>`);
  set("moon", moonSvg(L.day));
  const f = nextFestival(s, country);
  if (f) { const n = daysBetween(s, f.date); set("next", n === 0 ? `Today is <b>${f.name}</b>` : `<b>${n} day${n === 1 ? "" : "s"}</b> to ${f.name} <span>(${fmtDate(f.date)})</span>`); }
  const link = el.querySelector('[data-h="link"]');
  if (link) link.href = dayHref(s, country);
  const tick = () => {
    const t = new Date(), h = t.getHours(), idx = Math.floor(((h + 1) % 24) / 2), H = D.hours[idx];
    set("clock", `${pad(h)}:${pad(t.getMinutes())}<small>:${pad(t.getSeconds())}</small>`);
    if (H) set("hour", `${H.animal} hour (${H.range.replace("-", "–")}) · <span class="${H.auspicious ? "ok" : "no"}">${H.auspicious ? "lucky" : "unlucky"}</span>`);
    if (todayIso() !== s) location.reload();
  };
  tick(); timer = setInterval(tick, 1000);
  el.classList.add("ready");
}
export { WEEKDAYS, MONTHS };
