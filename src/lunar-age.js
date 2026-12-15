// Lunar (East Asian) age, lunar birthdays and the Chinese gender chart lookup.
// Shared by the browser tools and the site generator.
import * as AL from "@nhatnguyet/am-lich";
import { newYearOf, addDays, parseIso, ordinal } from "./core.js";
import { genderOf } from "./data/gender.js";

/** Whole years between two ISO dates (the usual "international" age). */
export function westernAge(birth, on) {
  const b = parseIso(birth), t = parseIso(on);
  return t.y - b.y - (t.m < b.m || (t.m === b.m && t.d < b.d) ? 1 : 0);
}

/**
 * Ages of someone born on `birth`, on the date `on`, in the given calendar (CN, VN or KR).
 * lunar: traditional Chinese/Vietnamese count (1 at birth, +1 at every Lunar New Year).
 * korean: traditional Korean count (1 at birth, +1 every January 1).
 */
export function agesOn(birth, on, country = "CN") {
  const lb = AL.toLunar(birth, { country }), lo = AL.toLunar(on, { country });
  const b = parseIso(birth), t = parseIso(on);
  const nextNewYear = newYearOf(lo.year + 1, country);
  return { lunarBirth: lb, lunarOn: lo, lunar: lo.year - lb.year + 1, korean: t.y - b.y + 1, western: westernAge(birth, on), nextNewYear };
}

/**
 * Gregorian date of a lunar birthday in lunar year `ly`. Rules, in order (the usual custom):
 * the same month and day; for a birthday on the 30th, the 29th of the same month when that month is short;
 * for a leap-month birthday, the regular month of the same number when the year has no such leap month.
 * Returns { date, used: { month, day, leap }, note } or null. `note` explains any substitution.
 */
export function lunarBirthday(lb, ly, country = "CN") {
  const tries = [[lb.month, lb.day, lb.leap, ""]];
  if (lb.day === 30) tries.push([lb.month, 29, lb.leap, `this ${lb.leap ? "leap " : ""}month has only 29 days this year, so the 29th is used`]);
  if (lb.leap) {
    tries.push([lb.month, lb.day, false, `this year has no leap ${ordinal(lb.month)} month, so the regular ${ordinal(lb.month)} month is used`]);
    if (lb.day === 30) tries.push([lb.month, 29, false, `this year has no leap ${ordinal(lb.month)} month and the regular one has only 29 days, so the 29th of the regular month is used`]);
  }
  for (const [month, day, leap, note] of tries) {
    try { return { date: AL.toSolar({ year: ly, month, day, leap }, { country }).date, used: { month, day, leap }, note }; } catch { /* try the next rule */ }
  }
  return null;
}

/** The next lunar birthday on or after `on`. */
export function nextLunarBirthday(birth, on, country = "CN") {
  const lb = AL.toLunar(birth, { country }), lo = AL.toLunar(on, { country });
  for (const ly of [lo.year, lo.year + 1]) {
    if (ly <= lb.year) continue;
    const r = lunarBirthday(lb, ly, country);
    if (r && r.date >= on) return { ...r, lunarYear: ly, age: ly - lb.year + 1 };
  }
  return null;
}

/**
 * Chinese gender chart reading. `mother` = mother's birth date, `conception` = conception date (ISO).
 * The chart uses the Chinese calendar: the mother's lunar age at conception and the lunar month of conception
 * (a leap month counts as the month it repeats).
 */
export function genderReading(mother, conception, country = "CN") {
  const lm = AL.toLunar(mother, { country }), lc = AL.toLunar(conception, { country });
  const age = lc.year - lm.year + 1, month = lc.month;
  return { age, month, leap: lc.leap, lunarConception: lc, lunarMother: lm, result: genderOf(age, month) };
}

/**
 * Other chart cells that a conception a few days earlier or later would use (real dates, so the lunar year,
 * the mother's lunar age and leap months are all recalculated). Returns the nearest differing date on each side.
 */
export function genderNeighbors(mother, conception, days = 3, country = "CN") {
  const base = genderReading(mother, conception, country), out = [];
  for (const dir of [-1, 1]) {
    for (let k = 1; k <= days; k++) {
      const d = addDays(conception, dir * k);
      if (d < "1901-01-01" || d > "2099-12-31" || d <= mother) break;
      const g = genderReading(mother, d, country);
      if (g.age !== base.age || g.month !== base.month) { out.push({ date: d, dir, ...g }); break; }
    }
  }
  return out;
}

/** Conception date estimated from a due date (38 weeks earlier) or from the first day of the last period (2 weeks later). */
export const conceptionFromDue = (due) => addDays(due, -266);
export const conceptionFromLmp = (lmp) => addDays(lmp, 14);
