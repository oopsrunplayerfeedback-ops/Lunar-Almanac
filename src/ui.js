import { CITIES } from "./data/astro.js";
import { fmtShort, zoneOffset, parseIso, todayIso } from "./core.js";

// Multi-page site mode: every HTML page sets window.TC = { base, page, y0, y1 }.
export const TC = (typeof window !== "undefined" && window.TC) || null;
export const PATHS = {
  today: "", calendar: "chinese-calendar/", convert: "lunar-date-converter/", "lucky-days": "auspicious-days/",
  "zi-wei": "zi-wei-dou-shu/", bazi: "bazi/", zodiac: "chinese-zodiac-compatibility/", "birth-chart": "birth-chart/",
  numerology: "numerology/", "i-ching": "i-ching/", tarot: "tarot/", palm: "palm-reading/", face: "face-reading/",
  profile: "profile/", about: "about/", "lunar-age": "lunar-age-calculator/", gender: "chinese-gender-calendar/",
};
export function go(key, query = "") {
  if (TC) location.href = TC.base + (PATHS[key] ?? "") + (query ? "?" + query : "");
  else location.hash = "#" + key + (query ? "?" + query : "");
}
/** Key of the tool currently on screen. */
export function currentKey() { return TC ? TC.page : (location.hash.replace(/^#\/?/, "").split("?")[0] || "today"); }

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Browser storage; falls back to memory when storage is blocked. Keys start with "luckyalmanac:".
// (Data saved under the site's original "thienco:" prefix is moved over by the first script in every page's <head>.)
const PREFIX = "luckyalmanac:";
const mem = {};
export const store = {
  get(k, def) { try { const v = localStorage.getItem(PREFIX + k); return v == null ? (k in mem ? mem[k] : def) : JSON.parse(v); } catch { return k in mem ? mem[k] : def; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* ignore */ } },
};
/** Calendar region: the visitor's saved choice, else the site default from site.config.json, else China. */
export const defaultCountry = () => (TC && TC.cal) || "CN";
// A link can carry the calendar region (?cal=VN), so a shared or calendar-event link opens in the same calendar.
try { const q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("cal") : null; if (q && ["CN", "VN", "KR"].includes(q)) localStorage.setItem(PREFIX + "calendar", JSON.stringify(q)); } catch { /* ignore */ }
export const calendarCountry = () => store.get("calendar", defaultCountry());
export const CAL_NAMES = { CN: "Chinese lunar calendar (UTC+8)", VN: "Vietnamese lunar calendar (UTC+7)", KR: "Korean lunar calendar (UTC+9)" };
/** Save a new calendar region and tell every part of the page (hero, tools) to redraw. */
export function setCalendar(c) { store.set("calendar", c); window.dispatchEvent(new CustomEvent("tc:calendar", { detail: c })); }
/** Link to the full page of a date: the static day page when it uses the same calendar, else the calendar tool. */
export function dayHref(s, country = calendarCountry()) {
  if (!TC) return "#calendar?d=" + s;
  const y = +s.slice(0, 4);
  return country === defaultCountry() && y >= TC.y0 && y <= TC.y1 ? `${TC.base}calendar/${s.slice(0, 4)}/${s.slice(5, 7)}/${s.slice(8, 10)}/` : `${TC.base}chinese-calendar/?d=${s}${country !== defaultCountry() ? `&cal=${country}` : ""}`;
}

// Dates are always written in US English ("Jan 15, 2027"), whatever language the visitor's device uses.
// Building a formatter is slow, so one is kept per set of options (a month grid formats dozens of dates).
const DATE_FMT = new Map();
export function fmtDate(s, opts = { year: "numeric", month: "short", day: "numeric" }) {
  try {
    const { y, m, d } = parseIso(s), k = JSON.stringify(opts);
    if (!DATE_FMT.has(k)) DATE_FMT.set(k, new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" }));
    return DATE_FMT.get(k).format(new Date(Date.UTC(y, m - 1, d)));
  } catch { return fmtShort(s); }
}

export function profiles() { return store.get("profiles", []); }
export function activeProfile() { const ps = profiles(); const id = store.get("active", null); return ps.find((p) => p.id === id) || ps[0] || null; }
export function saveProfile(p) {
  const ps = profiles(); const i = ps.findIndex((x) => x.id === p.id);
  if (i >= 0) ps[i] = p; else ps.push(p);
  store.set("profiles", ps); store.set("active", p.id);
}
export function deleteProfile(id) { store.set("profiles", profiles().filter((p) => p.id !== id)); if (store.get("active") === id) store.set("active", null); }
/** UTC offset at birth: the saved number (0 is a valid value) or 0 when unknown. */
export const tzOf = (p) => (Number.isFinite(p?.tz) ? p.tz : 0);
export const fmtTz = (tz) => `UTC${tz >= 0 ? "+" : "−"}${Math.floor(Math.abs(tz))}${Math.abs(tz) % 1 ? ":" + String(Math.round((Math.abs(tz) % 1) * 60)).padStart(2, "0") : ""}`;

export function profileSummary(p) {
  return `${esc(p.name || "Unnamed")} · ${p.gender === "female" ? "Female" : "Male"} · born ${fmtDate(p.date)}${p.time ? " at " + p.time : " (time unknown)"}${placeOf(p) ? " · " + esc(placeOf(p).name) : ""}`;
}

/** A card asking for a birth profile; the link brings the visitor back to this tool after saving. */
export function needProfile(what, needTime = false) {
  const p = activeProfile(), back = encodeURIComponent(currentKey());
  if (!p) return `<div class="card empty"><p>Create a <b>birth profile</b> to see ${what}. It stays in your browser and is never sent anywhere.</p><a class="btn" href="#profile?new=1&back=${back}">Create a profile</a></div>`;
  if (needTime && !p.time) return `<div class="card empty"><p>${what[0].toUpperCase() + what.slice(1)} needs a <b>birth time</b>. The profile “${esc(p.name)}” has no birth time yet.</p><a class="btn" href="#profile?edit=${p.id}&back=${back}">Add the birth time</a></div>`;
  return null;
}
export function profileBar() {
  const p = activeProfile(), ps = profiles();
  if (!p) return "";
  return `<div class="pbar"><span>Profile:</span><select id="pbar-sel" aria-label="Choose a profile">${ps.map((x) => `<option value="${x.id}" ${x.id === p.id ? "selected" : ""}>${esc(x.name || "Unnamed")}</option>`).join("")}</select><span class="muted small">${profileSummary(p)}</span><a class="small" href="#profile?edit=${p.id}&back=${encodeURIComponent(currentKey())}">Edit</a></div>`;
}
export function mountProfileBar(root, rerender) {
  const s = $("#pbar-sel", root); if (s) s.onchange = () => { store.set("active", s.value); rerender(); };
}

export function cityOptions(sel) {
  return `<option value="">— Choose a city —</option>` + CITIES.map(([n], i) => `<option value="${i}" ${String(sel) === String(i) ? "selected" : ""}>${esc(n)}</option>`).join("") + `<option value="custom" ${sel === "custom" ? "selected" : ""}>Other place (enter coordinates)…</option>`;
}
export function placeOf(p) {
  if (!p) return null;
  if (p.place === "custom" && p.lat != null && p.lon != null) return { name: `${p.lat}, ${p.lon}`, lat: +p.lat, lon: +p.lon, zone: p.zone || null };
  if (p.place !== "" && p.place != null && CITIES[p.place]) { const [name, lat, lon, zone] = CITIES[p.place]; return { name, lat, lon, zone }; }
  return null;
}
/** UTC offset of a zone at a birth date/time, or null. */
export const offsetAt = (zone, date, time) => (zone ? zoneOffset(zone, date, time) : null);

export function toast(msg) {
  let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
}
export function randInt(n) { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch { return Math.floor(Math.random() * n); } }

// Quick birth profile: a one-line form (birth date and gender) shown where a profile would personalize the page.
// It saves a minimal profile (no time or place, which can be added later) and redraws the page in place.
export function quickProfile(why) {
  if (activeProfile()) return "";
  return `<form class="qpf" id="qpf" novalidate aria-labelledby="qpf-t"><div class="qpf-t"><b id="qpf-t">Personalize the almanac</b><span>${why}</span></div>
    <div class="qpf-f"><label>Birth date<input type="date" name="d" min="1901-01-01" max="${todayIso()}" required></label>
    <label>Gender<select name="g"><option value="female">Female</option><option value="male">Male</option></select></label>
    <button class="btn" type="submit">Personalize</button></div>
    <p class="small qpf-n">Saved only on this device. Add a birth time and place later for BaZi hours and Zi Wei Dou Shu. <a href="#profile?new=1&back=${encodeURIComponent(currentKey())}">Full profile form</a></p><p class="warn small" id="qpf-err" hidden></p></form>`;
}
export function mountQuickProfile(root) {
  const f = $("#qpf", root); if (!f) return;
  f.onsubmit = (e) => {
    e.preventDefault();
    const d = f.d.value, err = $("#qpf-err", f);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < "1901-01-01" || d > todayIso()) { err.textContent = "Enter a birth date between January 1, 1901 and today."; err.hidden = false; f.d.focus(); return; }
    // Without a birthplace, the offset is the visitor's own time zone on that date (it only affects the birth hour).
    const tz = -new Date(d + "T12:00:00").getTimezoneOffset() / 60;
    saveProfile({ id: "p" + Date.now().toString(36), name: "Me", gender: f.g.value, date: d, time: "", place: "", lat: null, lon: null, zone: null, tz, tzMode: "manual", zoneUsed: null, tzFold: null });
    toast("Saved. The almanac is now personalized for you.");
    window.dispatchEvent(new CustomEvent("tc:calendar", { detail: calendarCountry() }));
  };
}
