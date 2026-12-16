// The calendar library, with corrections for the Korean calendar.
//
// The library computes every calendar (Chinese UTC+8, Vietnamese UTC+7, Korean UTC+9) from the same new-moon and
// solar-term formulas. They agree with official tables for the Chinese and Vietnamese calendars over the site's range,
// but for the Korean calendar two modern stretches differ from the Korea Astronomy and Space Science Institute (KASI):
//   - December 2005: the new moon fell 1.5 minutes after midnight Korea time, so month 11 began on December 2;
//   - June–August 2017: Korea's leap month was the 5th (June 24 – July 22), not the 6th.
// Before 1912 Korea kept a different time zone; those years are not corrected.
// Every other function passes through unchanged.
import * as AL from "@nhatnguyet/am-lich";

export * from "@nhatnguyet/am-lich";

// [first solar day, last solar day, lunar year, lunar month, leap, lunar day on the first solar day]
const KR_MONTHS = [
  ["2005-12-01", "2005-12-01", 2005, 10, false, 30],
  ["2005-12-02", "2005-12-30", 2005, 11, false, 1],
  ["2017-06-24", "2017-07-22", 2017, 5, true, 1],
  ["2017-07-23", "2017-08-21", 2017, 6, false, 1],
];
const isKorea = (opts) => (opts && opts.country ? String(opts.country).toUpperCase() === "KR" : false);
const dayMs = 864e5;
const isoAdd = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * dayMs).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / dayMs);

export function toLunar(date, opts = {}) {
  const r = AL.toLunar(date, opts);
  if (!isKorea(opts)) return r;
  const row = KR_MONTHS.find(([a, b]) => r.solarDate >= a && r.solarDate <= b);
  if (!row) return r;
  const [a, , year, month, leap, first] = row;
  // Name the month by the same rule the library uses (a leap month takes the name of the month it repeats).
  const named = AL.toLunar(AL.toSolar({ year, month, day: 1, leap: false }, { country: "CN" }).date, { ...opts, country: "CN" });
  return { ...r, year, month, leap, day: first + daysBetween(a, r.solarDate), monthName: named.monthName };
}

export function toSolar(lunar, opts = {}) {
  if (!isKorea(opts) || !lunar) return AL.toSolar(lunar, opts);
  const leap = lunar.leap === true;
  const row = KR_MONTHS.find(([, , y, m, l]) => y === lunar.year && m === lunar.month && l === leap);
  if (row && lunar.day >= row[5]) {
    const [a, b, , , , first] = row, date = isoAdd(a, lunar.day - first);
    if (date > b) throw new RangeError(`no such lunar date: ${lunar.year}-${lunar.month}${leap ? " (leap)" : ""}-${lunar.day} (the month has only ${first + daysBetween(a, b)} days)`);
    const [y, m, d] = date.split("-").map(Number);
    return { day: d, month: m, year: y, date };
  }
  // Months the library places where KASI has none: 2017 has no leap 6th month in Korea.
  if (leap && lunar.year === 2017 && lunar.month === 6) throw new RangeError("no such lunar date: 2017 has no leap month 6 in the Korean calendar (its leap month is month 5)");
  return AL.toSolar(lunar, opts);
}
