import * as AL from "./al.js";
import * as IC from "@nhatnguyet/iching";
import * as AE from "astronomy-engine";
import { SPIRITS, SPIRIT_BY_PINYIN, AZURE_DRAGON_START, OFFICERS, LUCKY_MANSIONS, SAN_NIANG, YUE_JI, FESTIVALS, TERM_MEANING, ACTIVITIES, lunarFestivalName } from "./data/almanac.js";
import { STEMS, BRANCHES, STEM_ELEMENT, ANIMALS } from "./data/bazi.js";
import { SIGNS, PLANETS, ASPECTS } from "./data/astro.js";

export const pad = (n) => String(n).padStart(2, "0");
export const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
export const parseIso = (s) => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
export function addDays(s, n) { const { y, m, d } = parseIso(s); const t = new Date(Date.UTC(y, m - 1, d + n)); return iso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }
export function weekday(s) { const { y, m, d } = parseIso(s); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** Today's date on the visitor's own clock. */
export function todayIso() { const t = new Date(); return iso(t.getFullYear(), t.getMonth() + 1, t.getDate()); }
export function inRange(s) { const y = parseIso(s).y; return y >= 1901 && y <= 2099; }
/** A real Gregorian date "YYYY-MM-DD" (rejects 2026-02-30, month 13 and so on). */
export function isValidIso(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); if (!m) return false;
  const y = +m[1], mo = +m[2], d = +m[3];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= new Date(Date.UTC(y, mo, 0)).getUTCDate();
}
export const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function ordinal(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
export const fmtLong = (s) => { const { y, m, d } = parseIso(s); return `${MONTHS[m - 1]} ${d}, ${y}`; };
export const fmtShort = (s) => { const { y, m, d } = parseIso(s); return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`; };
/** When the current solar term began, relative to day s: "Began today at 04:50 (UTC+8)" or "Since Dec 22". */
export const termSince = (t, s) => t.date === s ? `Began today at ${t.time} (UTC+${t.timeZone})` : `Since ${MONTHS[+t.date.slice(5, 7) - 1].slice(0, 3)} ${+t.date.slice(8, 10)}`;
export const fmtWeekdayLong = (s) => `${WEEKDAYS[weekday(s)]}, ${fmtLong(s)}`;
export const lunarMonthName = (L) => `${L.leap ? "leap " : ""}${ordinal(L.month)} lunar month`;
export const lunarText = (L) => `day ${L.day} of the ${lunarMonthName(L)}`;

// ---------- Years ----------
export function yearInfo(y) {
  const si = ((y - 4) % 10 + 10) % 10, bi = ((y - 4) % 12 + 12) % 12, yp = AL.yearPillar(y, { lang: "en" });
  const element = STEM_ELEMENT[si], animal = ANIMALS[bi];
  return { y, si, bi, label: `${STEMS[si]} ${BRANCHES[bi]}`, element, animal, polarity: si % 2 ? "Yin" : "Yang",
    title: `${element} ${animal.name}`, naYin: yp.naYin, naYinElement: yp.naYinElement };
}
export function newYearOf(y, country = "CN") { return AL.toSolar({ year: y, month: 1, day: 1, leap: false }, { country }).date; }
export function leapMonthOf(y, country = "CN") { for (let m = 1; m <= 12; m++) { try { AL.toSolar({ year: y, month: m, day: 1, leap: true }, { country }); return m; } catch { /* none */ } } return 0; }

// ---------- Days ----------
const monthBranchCache = new Map();
/**
 * Branch of the solar month (used by the 12 day officers). A solar month begins on the day of its "jie" solar term
 * in China time (UTC+8), and that whole day already belongs to the new month: the almanac rule that makes the
 * term day repeat the previous day's officer.
 */
function jieStarts(y) {
  if (!monthBranchCache.has(y)) monthBranchCache.set(y, AL.solarTerms(y, { lang: "en", country: "CN" }).filter((t) => t.kind === "jie").map((t) => [t.date, ((t.longitude + 45) % 360 / 30 + 2) % 12]));
  return monthBranchCache.get(y);
}
function solarMonthBranch(s) {
  const y = +s.slice(0, 4); let b = null;
  for (const [d, br] of [...jieStarts(y - 1), ...jieStarts(y)]) if (d <= s) b = br;
  return b;
}
/**
 * Month pillar of the solar month, as Chinese almanacs and BaZi write it: the branch from solarMonthBranch and the
 * stem from the year that starts at Start of Spring (Jia and Ji years open with a Bing Yin month, and so on).
 */
function solarMonthPillar(s, b) {
  const y = +s.slice(0, 4), m = +s.slice(5, 7);
  const Y = m <= 2 && b <= 1 ? y - 1 : y;
  const yearStem = (((Y - 4) % 10) + 10) % 10;
  return AL.pillarFromIndex(((yearStem % 5) * 2 + 2 + (b - 2 + 12) % 12) % 10, b, "en");
}
const termFestCache = new Map();
function termFestivals(y, country) {
  const k = y + country;
  if (!termFestCache.has(k)) { const m = {}; for (const t of AL.solarTerms(y, { lang: "en", country })) if (FESTIVALS.terms[t.longitude]) m[t.date] = FESTIVALS.terms[t.longitude]; termFestCache.set(k, m); }
  return termFestCache.get(k);
}
export function festivalsOf(s, lunar, country = "CN") {
  const { y, m, d } = parseIso(s), out = [];
  const lk = `${lunar.day}/${lunar.month}`;
  if (!lunar.leap && FESTIVALS.lunar[lk]) out.push(lunarFestivalName(lk, country));
  if (lunar.month === 12 && lunar.day >= 29 && !lunar.leap) { const n = AL.toLunar(addDays(s, 1), { country }); if (n.month === 1 && n.day === 1 && !n.leap) out.push(lunarFestivalName("eve", country)); }
  const tf = termFestivals(y, country)[s]; if (tf) out.push(tf);
  if (FESTIVALS.solar[`${d}/${m}`]) out.push(FESTIVALS.solar[`${d}/${m}`]);
  return out;
}

const infoCache = new Map();
export function dayInfo(s, country = "CN") {
  const key = s + country;
  if (infoCache.has(key)) return infoCache.get(key);
  const { y, m, d } = parseIso(s);
  const lunar = AL.toLunar(s, { lang: "en", country });
  const dp = AL.dayPillar(s, { lang: "en" });
  // Both the Yellow/Black Path spirits and the 12 officers follow the solar month, as in Chinese almanacs.
  const monthBranch = solarMonthBranch(s);
  const spirit = SPIRITS[(dp.branchIndex - AZURE_DRAGON_START[monthBranch] + 12) % 12];
  const officerIdx = (dp.branchIndex - monthBranch + 12) % 12;
  const mn = AL.saoCuaNgay(d, m, y);
  const info = {
    date: s, y, m, d, wd: weekday(s), lunar, dp, mp: solarMonthPillar(s, monthBranch), spirit,
    officer: { idx: officerIdx, ...OFFICERS[officerIdx] },
    mansion: { name: mn.tenEn, group: mn.chomEn, lucky: LUCKY_MANSIONS.has(mn.tenEn) },
    sanNiang: SAN_NIANG.has(lunar.day), yueJi: YUE_JI.has(lunar.day),
    clash: ANIMALS[(dp.branchIndex + 6) % 12],
    fest: festivalsOf(s, lunar, country),
  };
  infoCache.set(key, info);
  return info;
}

export function dayDetail(s, country = "CN") {
  const info = dayInfo(s, country);
  const hours = AL.auspiciousHours(s, { lang: "en" }).hours.map((h) => ({ ...h, animal: ANIMALS[h.index].name, spiritName: SPIRIT_BY_PINYIN[h.spirit]?.name || h.spirit }));
  const term = AL.solarTermOn(s, { lang: "en", country });
  return { ...info, hours, term, termMeaning: TERM_MEANING[term.current.longitude] || "", hex: IC.dailyHexagram(s, { lang: "en" }) };
}

const ACT = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));
/** Score one day for one activity. Returns the score and the reasons. */
export function scoreDay(info, act, yearBranch = null) {
  let s = 0; const why = [];
  const add = (n, t) => { s += n; why.push({ n, t }); };
  const low = ACT[act].short.toLowerCase(), O = info.officer;
  info.spirit.good ? add(2, `Yellow Path (auspicious) day of the ${info.spirit.name}`) : add(-2, `Black Path (inauspicious) day of the ${info.spirit.name}`);
  if (O.good.includes(act)) add(2, `The ${O.name} (${O.pinyin}) officer favors ${low}`);
  else if (O.bad.includes(act)) add(-3, `The ${O.name} (${O.pinyin}) officer is unfavorable for ${low}`);
  else add(0, `The ${O.name} (${O.pinyin}) officer: ${O.meaning}`);
  info.mansion.lucky ? add(1, `Lucky lunar mansion: ${info.mansion.name}`) : add(-1, `Unlucky lunar mansion: ${info.mansion.name}`);
  if (info.sanNiang) add(act === "wedding" || act === "groundbreaking" || act === "travel" ? -3 : -1, "San Niang Sha day (lunar 3, 7, 13, 18, 22, 27)");
  if (info.yueJi) add(-2, "Moon taboo day (lunar 5, 14, 23)");
  if (yearBranch != null && (info.dp.branchIndex - yearBranch + 12) % 12 === 6) add(-3, `Clashes with your zodiac sign (${ANIMALS[yearBranch].name})`);
  return { s, why };
}
export function verdict(s) {
  if (s >= 4) return { t: "Very good", c: "good2" };
  if (s >= 2) return { t: "Good", c: "good" };
  if (s >= 0) return { t: "Neutral", c: "mid" };
  if (s >= -3) return { t: "Poor", c: "bad" };
  return { t: "Avoid", c: "bad2" };
}
export function findDays(from, n, act, yearBranch, country = "CN") {
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = addDays(from, i); if (!inRange(s)) break;
    const info = dayInfo(s, country); out.push({ info, ...scoreDay(info, act, yearBranch) });
  }
  return out;
}

// ---------- Western astrology ----------
const norm = (x) => ((x % 360) + 360) % 360;
export function signOf(lon) { const i = Math.floor(norm(lon) / 30); return { i, ...SIGNS[i], deg: norm(lon) - i * 30 }; }
export function fmtDeg(lon) { const s = signOf(lon); const d = Math.floor(s.deg); const mi = Math.floor((s.deg - d) * 60); return `${d}°${pad(mi)}′ ${s.name}`; }
function bodyLon(id, t) {
  if (id === "Sun") return AE.SunPosition(t).elon;
  if (id === "Moon") return AE.EclipticGeoMoon(t).lon;
  return AE.Ecliptic(AE.GeoVector(AE.Body[id], t, true)).elon;
}
/** Natal chart. utc: Date; lat/lon in degrees; houses "whole" | "equal". */
export function natalChart(utc, lat, lon, houses = "whole") {
  const t = AE.MakeTime(utc), t2 = AE.MakeTime(new Date(utc.getTime() + 864e5));
  const planets = PLANETS.map((p) => {
    const L = norm(bodyLon(p.id, t)); let d = norm(bodyLon(p.id, t2)) - L; if (d > 180) d -= 360; if (d < -180) d += 360;
    return { ...p, lon: L, retro: p.id !== "Sun" && p.id !== "Moon" && d < 0 };
  });
  let asc = null, mc = null, cusps = null;
  if (lat != null && lon != null) {
    const T = t.tt / 36525, eps = (23.4392911 - 0.0130042 * T) * Math.PI / 180;
    const ramc = norm(AE.SiderealTime(t) * 15 + lon) * Math.PI / 180, phi = lat * Math.PI / 180;
    asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180 / Math.PI);
    mc = norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * 180 / Math.PI);
    const start = houses === "equal" ? asc : Math.floor(asc / 30) * 30;
    cusps = Array.from({ length: 12 }, (_, i) => norm(start + 30 * i));
    for (const p of planets) p.house = Math.floor(norm(p.lon - cusps[0]) / 30) + 1;
  }
  const aspects = [];
  for (let i = 0; i < planets.length; i++) for (let j = i + 1; j < planets.length; j++) {
    let d = Math.abs(planets[i].lon - planets[j].lon); if (d > 180) d = 360 - d;
    for (const a of ASPECTS) if (Math.abs(d - a.angle) <= a.orb) aspects.push({ a: planets[i], b: planets[j], type: a, orb: Math.abs(d - a.angle) });
  }
  return { planets, asc, mc, cusps, aspects };
}
/** Check the Ascendant by converting to horizon coordinates (used by the self-test). */
export function ascCheck(utc, lat, lon, ascLon) {
  const t = AE.MakeTime(utc), obs = new AE.Observer(lat, lon, 0);
  const T = t.tt / 36525, eps = (23.4392911 - 0.0130042 * T) * Math.PI / 180, L = ascLon * Math.PI / 180;
  const ra = Math.atan2(Math.sin(L) * Math.cos(eps), Math.cos(L)) * 12 / Math.PI, dec = Math.asin(Math.sin(eps) * Math.sin(L)) * 180 / Math.PI;
  const hor = AE.Horizon(t, obs, norm(ra * 15) / 15, dec, null);
  return { altitude: hor.altitude, azimuth: hor.azimuth };
}
/** Local clock time (tz hours from UTC) to a UTC Date. */
export function toUtc(dateIso, time, tz) {
  const { y, m, d } = parseIso(dateIso); const [hh, mm] = (time || "12:00").split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - tz * 3600e3);
}
/**
 * A local clock time in an IANA time zone. Returns the UTC offset in hours, rounded to the minute (historical
 * local mean times such as Kolkata's +5:53:28 in 1901 are therefore within 30 seconds), and a status:
 *   "ok"        the clock time happened once;
 *   "gap"       it never happened (clocks jumped forward, e.g. 02:30 on a spring daylight-saving day);
 *   "ambiguous" it happened twice (clocks went back); `offsets` lists both, earlier moment first.
 * For a gap, `offset` reads the time with the offset in force just before the jump, which equals the same
 * clock reading moved forward by the size of the jump (see gapClock); for an ambiguous time it picks the first occurrence.
 */
export function zoneTimeInfo(zone, dateIso, time = "12:00") {
  try {
    const { y, m, d } = parseIso(dateIso); const [hh, mm] = (time || "12:00").split(":").map(Number);
    const local = Date.UTC(y, m - 1, d, hh, mm);
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    const offAt = (ms) => { const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(ms / 60000) * 60000) / 60000) / 60; };
    const before = offAt(local - 864e5), after = offAt(local + 864e5);
    const valid = [...new Set([before, after])].filter((o) => offAt(local - o * 3600e3) === o).sort((a, b) => b - a);
    if (valid.length === 1) return { offset: valid[0], status: "ok", offsets: valid };
    if (valid.length === 2) return { offset: valid[0], status: "ambiguous", offsets: valid };
    return { offset: before, status: "gap", offsets: [], before, after };
  } catch { return null; }
}
/**
 * For a clock time inside a gap: the date and time the clocks actually showed at that moment, i.e. the entered time
 * moved forward by the size of the jump (30 minutes at Lord Howe Island, a whole day in Samoa on December 30, 2011).
 */
export function gapClock(dateIso, time, info) {
  const { y, m, d } = parseIso(dateIso); const [hh, mm] = (time || "12:00").split(":").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d, hh, mm) + Math.round((info.after - info.before) * 60) * 60000);
  return { date: t.toISOString().slice(0, 10), time: t.toISOString().slice(11, 16), offset: info.after, jump: info.after - info.before };
}
/** UTC offset in hours of an IANA time zone at a given local date and time (handles DST and history). */
export function zoneOffset(zone, dateIso, time = "12:00") {
  const r = zoneTimeInfo(zone, dateIso, time);
  return r ? r.offset : null;
}

/** Month grid, Sunday first. */
export function monthGrid(y, m) {
  const wd0 = weekday(iso(y, m, 1)), dim = daysIn(y, m), cells = [];
  for (let i = 0; i < wd0; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(iso(y, m, d));
  while (cells.length % 7) cells.push(null);
  return cells;
}
