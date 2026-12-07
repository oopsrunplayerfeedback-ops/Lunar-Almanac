// Moon phases, full moon names, distances and eclipses for one year (used by the site generator).
// Astronomy: Astronomy Engine (MIT, Don Cross), accurate to well under a minute for these events.
import * as AE from "astronomy-engine";

const AU_KM = 149597870.7;
export const PHASES = ["New Moon", "First Quarter", "Full Moon", "Last Quarter"];
// Traditional North American full moon names, by the month of the full moon (US Eastern Time).
export const MOON_NAMES = ["Wolf Moon", "Snow Moon", "Worm Moon", "Pink Moon", "Flower Moon", "Strawberry Moon", "Buck Moon", "Sturgeon Moon", "Corn Moon", "Hunter's Moon", "Beaver Moon", "Cold Moon"];
export const SUPERMOON_KM = 360000, MICROMOON_KM = 405000;

// Times are shown to the minute, rounded to the nearest minute (as almanacs such as the US Naval Observatory do),
// and the same rounded instant is used for every time zone and for grouping by date.
const roundMin = (d) => new Date(Math.round(d.getTime() / 60000) * 60000);
const distanceKm = (date) => { const v = AE.GeoMoon(AE.MakeTime(date)); return Math.hypot(v.x, v.y, v.z) * AU_KM; };
// Calendar date of an instant in an IANA time zone, as YYYY-MM-DD.
export function dateIn(date, zone) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** Every moon quarter whose US Eastern date falls in year y, plus named full moons and eclipses. */
export function moonYear(y) {
  const zone = "America/New_York";
  const phases = [];
  let mq = AE.SearchMoonQuarter(new Date(Date.UTC(y - 1, 11, 20)));
  while (mq.time.date < new Date(Date.UTC(y + 1, 0, 10))) {
    const date = roundMin(mq.time.date), local = dateIn(date, zone);
    if (local.startsWith(String(y))) phases.push({ q: mq.quarter, name: PHASES[mq.quarter], date, local, month: +local.slice(5, 7) });
    mq = AE.NextMoonQuarter(mq);
  }
  // Full moons: names, Harvest and Hunter's Moons, Blue Moons (second full moon in a calendar month), distances.
  const fulls = phases.filter((p) => p.q === 2).map((p) => ({ ...p, km: distanceKm(p.date), name: MOON_NAMES[p.month - 1], tags: [] }));
  const eq = AE.Seasons(y).sep_equinox.date.getTime();
  const harvest = fulls.reduce((best, f) => (!best || Math.abs(f.date - eq) < Math.abs(best.date - eq) ? f : best), null);
  if (harvest) {
    const hi = fulls.indexOf(harvest);
    harvest.name = "Harvest Moon";
    if (harvest.month === 10 && fulls[hi - 1] && fulls[hi - 1].month === 9) fulls[hi - 1].name = "Corn Moon";
    if (fulls[hi + 1]) fulls[hi + 1].name = "Hunter's Moon";
  }
  const seen = {};
  for (const f of fulls) {
    if (seen[f.month]) { if (!/Harvest|Hunter/.test(f.name)) f.name = "Blue Moon"; f.tags.push("Blue Moon: the second full moon in one calendar month"); }
    seen[f.month] = true;
  }
  const closest = fulls.reduce((a, b) => (b.km < a.km ? b : a), fulls[0]), farthest = fulls.reduce((a, b) => (b.km > a.km ? b : a), fulls[0]);
  for (const f of fulls) {
    if (f.km < SUPERMOON_KM) f.tags.push(f === closest ? "Supermoon: the closest full moon of the year" : "Supermoon");
    else if (f === closest) f.tags.push("Closest full moon of the year");
    if (f.km > MICROMOON_KM && f === farthest) f.tags.push("Micromoon: the farthest full moon of the year");
  }
  // Eclipses whose peak falls in year y (UTC).
  const lunar = [], solar = [];
  let le = AE.SearchLunarEclipse(new Date(Date.UTC(y, 0, 1)));
  while (le.peak.date.getUTCFullYear() === y) { lunar.push({ kind: le.kind, date: roundMin(le.peak.date), totalMin: Math.round(le.sd_total * 2), partialMin: Math.round(le.sd_partial * 2) }); le = AE.NextLunarEclipse(le.peak); }
  let se = AE.SearchGlobalSolarEclipse(new Date(Date.UTC(y, 0, 1)));
  while (se.peak.date.getUTCFullYear() === y) { solar.push({ kind: se.kind, date: roundMin(se.peak.date), lat: se.latitude, lon: se.longitude }); se = AE.NextGlobalSolarEclipse(se.peak); }
  return { year: y, phases, fulls, lunar, solar, equinox: new Date(eq) };
}

/** The next full moon and new moon after an instant. */
/** The next `n` full moons and new moons after an instant (the page script picks the first one still ahead). */
export function nextPhases(from = new Date(), n = 4) {
  const full = [], nw = [];
  let mq = AE.SearchMoonQuarter(from);
  while (full.length < n || nw.length < n) {
    const date = roundMin(mq.time.date);
    if (mq.quarter === 2 && full.length < n) full.push({ date, km: distanceKm(date) });
    if (mq.quarter === 0 && nw.length < n) nw.push({ date });
    mq = AE.NextMoonQuarter(mq);
  }
  return { full, new: nw };
}
