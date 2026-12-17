// Time zone and daylight-saving tests for birth times, focused on the US and the UK.
// Run: node scripts/test-time.mjs   (or: npm test). Exits with code 1 if any check fails.
//
// What is checked:
//   - UTC offsets of US and UK zones, today and in historical years (rule changes, war time, the UK's
//     all-year summer time of 1968–71, US year-round DST in 1974, Indiana before 2006, Arizona without DST);
//   - spring-forward clock times that never happened ("gap") and fall-back times that happened twice ("ambiguous");
//   - the clock reading a gap time is moved to;
//   - BaZi year and month pillars that change at the exact solar-term moment, whatever the birth time zone.
import { zoneTimeInfo, zoneOffset, gapClock } from "../src/core.js";
import { castBaZiTz } from "../src/bazi-tz.js";

let fails = 0, count = 0;
const ok = (cond, name, got) => { count++; if (!cond) { fails++; console.log(`FAIL ${name}${got !== undefined ? ` → got ${JSON.stringify(got)}` : ""}`); } };

// ---------- Offsets (hours) ----------
const OFFSETS = [
  ["America/New_York", "2024-01-15", "12:00", -5], ["America/New_York", "2024-07-01", "12:00", -4],
  ["America/Chicago", "2024-07-01", "12:00", -5], ["America/Denver", "2024-07-01", "12:00", -6],
  ["America/Los_Angeles", "2024-07-01", "12:00", -7], ["America/Los_Angeles", "2024-12-01", "12:00", -8],
  ["America/Phoenix", "2024-07-01", "12:00", -7], ["America/Phoenix", "2024-01-15", "12:00", -7], // Arizona: no DST
  ["America/Anchorage", "2024-07-01", "12:00", -8], ["Pacific/Honolulu", "2024-07-01", "12:00", -10],
  ["America/Indiana/Indianapolis", "2005-07-01", "12:00", -5], ["America/Indiana/Indianapolis", "2006-07-01", "12:00", -4], // Indiana adopted DST in 2006
  ["America/New_York", "2006-03-20", "12:00", -5], ["America/New_York", "2007-03-20", "12:00", -4], // 2007: DST starts in March
  ["America/New_York", "1974-02-01", "12:00", -4], // year-round DST during the 1974 energy crisis
  ["America/New_York", "1944-01-15", "12:00", -4], // War Time 1942–45
  ["Europe/London", "2024-01-15", "12:00", 0], ["Europe/London", "2024-07-01", "12:00", 1],
  ["Europe/London", "1970-01-15", "12:00", 1], // British Standard Time, all year 1968–71
  ["Europe/London", "1941-06-15", "12:00", 2], ["Europe/London", "1947-06-15", "12:00", 2], // Double Summer Time
  ["Europe/Dublin", "2024-07-01", "12:00", 1], ["Australia/Sydney", "2024-01-15", "12:00", 11], ["Asia/Kolkata", "2024-07-01", "12:00", 5.5],
];
for (const [z, d, t, want] of OFFSETS) { const got = zoneOffset(z, d, t); ok(got === want, `offset ${z} ${d} ${t} = ${want}`, got); }

// ---------- Spring forward (gap) and fall back (ambiguous) ----------
const SWITCHES = [
  // zone, date, time, status, expected offsets (ambiguous: earlier moment first) or [before, after] (gap)
  ["America/New_York", "2024-03-10", "02:30", "gap", [-5, -4]],
  ["America/New_York", "2024-11-03", "01:30", "ambiguous", [-4, -5]],
  ["America/Los_Angeles", "2025-03-09", "02:15", "gap", [-8, -7]],
  ["America/Los_Angeles", "2025-11-02", "01:45", "ambiguous", [-7, -8]],
  ["America/Chicago", "2006-04-02", "02:30", "gap", [-6, -5]], // old rule: first Sunday of April
  ["America/Chicago", "2006-03-12", "02:30", "ok", [-6]], // the 2007 rule did not apply yet
  ["America/New_York", "1974-01-06", "02:30", "gap", [-5, -4]],
  ["America/Phoenix", "2024-03-10", "02:30", "ok", [-7]],
  ["Europe/London", "2024-03-31", "01:30", "gap", [0, 1]],
  ["Europe/London", "2024-10-27", "01:30", "ambiguous", [1, 0]],
  ["Europe/London", "2024-10-27", "00:59", "ok", [1]],
  ["Europe/London", "2024-10-27", "02:00", "ok", [0]],
];
for (const [z, d, t, status, offs] of SWITCHES) {
  const r = zoneTimeInfo(z, d, t);
  const got = r && (r.status === "gap" ? [r.before, r.after] : r.offsets);
  ok(r && r.status === status && JSON.stringify(got) === JSON.stringify(offs), `${z} ${d} ${t} is ${status} ${JSON.stringify(offs)}`, r);
}
// A time in a gap is moved forward by the size of the jump.
{
  const r = zoneTimeInfo("America/New_York", "2024-03-10", "02:30"), g = gapClock("2024-03-10", "02:30", r);
  ok(g.date === "2024-03-10" && g.time === "03:30" && g.offset === -4, "New York 02:30 on 2024-03-10 becomes 03:30 EDT", g);
  const r2 = zoneTimeInfo("Europe/London", "2024-03-31", "01:15"), g2 = gapClock("2024-03-31", "01:15", r2);
  ok(g2.time === "02:15" && g2.offset === 1, "London 01:15 on 2024-03-31 becomes 02:15 BST", g2);
}

// ---------- BaZi pillars at the exact solar-term moment ----------
// Start of Spring 2024: February 4, 16:27 Beijing time = 08:27 UTC = 03:27 in New York (EST) = 08:27 in London.
const pillar = (c, k) => c.pillars[k].label;
const bz = (date, time, tz) => castBaZiTz({ date, time, tz, gender: "female", lang: "en" });
ok(pillar(bz("2024-02-04", "03:00", -5), "year") === "Gui Mao", "New York 03:00 Feb 4 2024 is still a Gui Mao year", pillar(bz("2024-02-04", "03:00", -5), "year"));
ok(pillar(bz("2024-02-04", "04:00", -5), "year") === "Jia Chen", "New York 04:00 Feb 4 2024 is a Jia Chen year", pillar(bz("2024-02-04", "04:00", -5), "year"));
ok(pillar(bz("2024-02-04", "08:00", 0), "year") === "Gui Mao", "London 08:00 Feb 4 2024 is still a Gui Mao year", pillar(bz("2024-02-04", "08:00", 0), "year"));
ok(pillar(bz("2024-02-04", "09:00", 0), "year") === "Jia Chen", "London 09:00 Feb 4 2024 is a Jia Chen year", pillar(bz("2024-02-04", "09:00", 0), "year"));
ok(pillar(bz("2024-02-04", "09:00", 0), "month") === "Bing Yin", "London 09:00 Feb 4 2024: Bing Yin month", pillar(bz("2024-02-04", "09:00", 0), "month"));
// The day pillar follows the local clock: the same moment is a different date in Los Angeles and in London.
{
  const la = bz("2024-06-30", "20:00", -7), lon = bz("2024-07-01", "04:00", 1);
  ok(pillar(la, "day") !== pillar(lon, "day"), "same moment, different local dates: different day pillars", [pillar(la, "day"), pillar(lon, "day")]);
  ok(pillar(la, "year") === pillar(lon, "year") && pillar(la, "month") === pillar(lon, "month"), "same moment: same year and month pillars");
}
// Luck pillars: the first one starts on a real date after birth, and the explanation names the solar term in local time.
for (const [date, time, tz] of [["1985-07-04", "09:15", -4], ["1999-12-31", "23:30", 0], ["2010-03-14", "03:30", -4]]) {
  const c = castBaZiTz({ date, time, tz, gender: "male", lang: "en" });
  ok(c.luck.startDate > date && /UTC[+−]\d/.test(c.luck.explanation) && !/\d{4}-\d{2}-\d{2}/.test(c.luck.explanation), `luck start for ${date} ${time} UTC${tz}`, c.luck);
}

console.log(`${count - fails} of ${count} time zone checks passed.`);
if (fails) process.exit(1);
