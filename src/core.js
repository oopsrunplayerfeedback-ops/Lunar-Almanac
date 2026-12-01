import * as AL from "@nhatnguyet/am-lich";
import * as BT from "@nhatnguyet/bat-tu";
import * as IC from "@nhatnguyet/iching";
import * as AE from "astronomy-engine";
import { SPIRITS, SPIRIT_BY_PINYIN, AZURE_DRAGON_START, OFFICERS, LUCKY_MANSIONS, SAN_NIANG, YUE_JI, FESTIVALS, TERM_MEANING, ACTIVITIES } from "./data/almanac.js";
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
export const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function ordinal(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
export const fmtLong = (s) => { const { y, m, d } = parseIso(s); return `${MONTHS[m - 1]} ${d}, ${y}`; };
export const fmtShort = (s) => { const { y, m, d } = parseIso(s); return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`; };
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
/** Branch of the solar month (used by the 12 day officers): the month pillar of BaZi at noon. */
function solarMonthBranch(s) {
  if (!monthBranchCache.has(s)) monthBranchCache.set(s, BT.castBaZi({ date: s, time: "12:00", gender: "male" }).pillars.month.branchIndex);
  return monthBranchCache.get(s);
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
  if (!lunar.leap && FESTIVALS.lunar[lk]) out.push(FESTIVALS.lunar[lk]);
  if (lunar.month === 12 && lunar.day >= 29 && !lunar.leap) { const n = AL.toLunar(addDays(s, 1), { country }); if (n.month === 1 && n.day === 1 && !n.leap) out.push("Chinese New Year's Eve"); }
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
  const lunarMonthBranch = (lunar.month + 1) % 12;
  const spirit = SPIRITS[(dp.branchIndex - AZURE_DRAGON_START[lunarMonthBranch] + 12) % 12];
  const officerIdx = (dp.branchIndex - solarMonthBranch(s) + 12) % 12;
  const mn = AL.saoCuaNgay(d, m, y);
  const info = {
    date: s, y, m, d, wd: weekday(s), lunar, dp, spirit,
    officer: { idx: officerIdx, ...OFFICERS[officerIdx] },
    mansion: { name: mn.tenEn, group: mn.chomEn, lucky: LUCKY_MANSIONS.has(mn.ten) },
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
/** UTC offset in hours of an IANA time zone at a given local date and time (handles DST and history). */
export function zoneOffset(zone, dateIso, time = "12:00") {
  try {
    const { y, m, d } = parseIso(dateIso); const [hh, mm] = (time || "12:00").split(":").map(Number);
    const local = Date.UTC(y, m - 1, d, hh, mm);
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    const offAt = (ms) => { const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - ms) / 3600e3; };
    let off = offAt(local); off = offAt(local - off * 3600e3);
    return Math.round(off * 4) / 4;
  } catch { return null; }
}

/** Month grid, Sunday first. */
export function monthGrid(y, m) {
  const wd0 = weekday(iso(y, m, 1)), dim = daysIn(y, m), cells = [];
  for (let i = 0; i < wd0; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(iso(y, m, d));
  while (cells.length % 7) cells.push(null);
  return cells;
}
