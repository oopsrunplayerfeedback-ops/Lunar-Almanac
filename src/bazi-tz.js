// BaZi for any birth time zone.
//
// The BaZi library reads the birth time as UTC+7. For a birth anywhere else that is fine for the day and
// hour pillars (they follow the local clock), but the year pillar, the month pillar and the luck pillars
// depend on the exact moment of birth compared with the solar terms. This module rebuilds the chart the
// same way the library does (same helpers, same rules), taking:
//   - day and hour pillars from the local clock,
//   - year pillar, month pillar and luck timing from the real moment of birth.
// For a birth in UTC+7 the result is identical to the library's own chart.
import * as CAL from "./al.js";
import * as BZ from "@nhatnguyet/bat-tu";

// ---------- Library helpers under English names ----------
// The calculation libraries name their internal helpers in Vietnamese. This block is the only place those
// names appear; the rest of the module uses the English aliases.
const lib = {
  stemIndex: CAL.chiSoCan, // stem name -> 0..9
  branchIndex: CAL.chiSoChi, // branch name -> 0..11
  mod: CAL.mod,
  firstMonthStem: CAL.canThangDan, // year stem -> stem of the first (Tiger) month
  STEMS: CAL.THIEN_CAN, // the ten heavenly stems, in the library's spelling
  normalizeGender: BZ.chuanHoaGioiTinh,
  MissingGenderError: BZ.LoiThieuGioiTinh,
  normalizeSchools: BZ.normalizeBaZiSchools,
  fourPillars: BZ.lapTuTru, // (day, month, year, hour, minute, splitZiHour) -> pillars + solar term
  fullChart: BZ.lapLaSoBatTu, // (day, month, year, hour, minute, gender, schools) -> complete chart
  tenGod: BZ.thapThanCuaCan, // (day master, stem) -> ten god
  lifeStage: BZ.truongSinhCuaCan, // (stem index, branch index) -> twelve life stages
  hiddenStems: BZ.tangCanCuaChi, // (branch index, day master) -> hidden stems
  lifeStageNames: BZ.truongSinhBaThu, // life stage -> { en, zh }
  termNames: BZ.tietKhiBaThu, // solar term -> { en, zh }
  DAY_MASTER_LABEL: BZ.NHAT_CHU_LABEL,
  chineseOf: BZ.zhCua,
  englishOf: BZ.enCua,
  pillarFromIndices: BZ.truTuChiSo, // (stem index, branch index) -> pillar
  symbolicStars: BZ.tinhThanSat,
  localize: BZ.localizeBaZi, // internal chart -> chart in the requested language
};
// The library's own words for these values, looked up from its vocabulary by their English meaning.
const libTerm = (en) => Object.keys(BZ.TU_VUNG_BAT_TU).find((k) => BZ.TU_VUNG_BAT_TU[k][0] === en);
const YANG = libTerm("Yang"), YIN = libTerm("Yin");
const FEMALE = lib.normalizeGender("female");
if (!YANG || !YIN || !FEMALE) throw new Error("bazi-tz: the BaZi library's vocabulary has changed; check its version.");

const LIBRARY_ZONE = 7;
const pad2 = (n) => String(n).padStart(2, "0");
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Move a clock reading by a number of hours; returns the new calendar date and clock time. */
function shiftClock(y, m, d, hh, mi, hours) {
  const t = new Date(Date.UTC(y, m - 1, d, hh, mi) + Math.round(hours * 60) * 60000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes() };
}
const fmtDay = (o) => `${MONTH_NAMES[o.m - 1]} ${o.d}, ${o.y}`;
const offsetLabel = (z) => { const sign = z >= 0 ? "+" : "−", a = Math.abs(z), h = Math.floor(a), mm = Math.round((a - h) * 60); return `UTC${sign}${h}${mm ? ":" + pad2(mm) : ""}`; };

/**
 * Clock reading of a UTC instant (ms) in an IANA zone; falls back to a fixed offset when the zone is missing or unknown.
 * Returns { y, m, d, h, mi, offset, named } where named tells whether the IANA zone was used.
 */
function clockAt(ms, zoneName, fallbackOffset) {
  if (zoneName) {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zoneName, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
        .formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
      const y = +p.year, m = +p.month, d = +p.day, h = +p.hour % 24, mi = +p.minute;
      const offset = Math.round((Date.UTC(y, m - 1, d, h, mi) - Math.floor(ms / 60000) * 60000) / 60000) / 60;
      return { y, m, d, h, mi, offset, named: true };
    } catch { /* unknown zone: use the fixed offset */ }
  }
  const t = new Date(ms + Math.round(fallbackOffset * 60) * 60000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes(), offset: fallbackOffset, named: false };
}

/**
 * Cast a BaZi chart.
 * @param {{date:string, time?:string|null, tz?:number, zoneName?:string|null, gender:string, lang?:string, schools?:object}} input
 *   date "YYYY-MM-DD"; time "HH:MM" local clock (omit when unknown); tz = UTC offset of the birth place in hours at birth;
 *   zoneName = IANA time zone of the birth place (optional). With it, the solar-term time in the luck explanation is shown
 *   in the birth place's clock on that later date (daylight saving time may differ); without it, as an explicit UTC offset.
 */
export function castBaZiTz(input) {
  const { date, time, gender, lang = "en", schools } = input;
  const zone = Number.isFinite(input.tz) ? input.tz : LIBRARY_ZONE;
  const g = String(gender || "").toLowerCase();
  const genderValue = lib.normalizeGender(g === "male" || g === "m" ? "male" : g === "female" || g === "f" ? "female" : gender);
  if (genderValue === "") throw new lib.MissingGenderError();
  const [y, m, d] = String(date).split("-").map(Number);
  const hasTime = typeof time === "string" && /^\d{1,2}:\d{2}$/.test(time);
  const [hh, mi] = hasTime ? time.split(":").map(Number) : [12, 0];
  const schoolChoices = lib.normalizeSchools(schools);

  // Day and hour pillars: local clock. Year and month pillars: the real moment, expressed as a UTC+7 clock for the library.
  const local = lib.fourPillars(d, m, y, hh, mi, hasTime && schoolChoices?.ziHour === "split-at-midnight");
  const v = shiftClock(y, m, d, hh, mi, LIBRARY_ZONE - zone);
  const real = lib.fourPillars(v.d, v.m, v.y, v.h, v.mi);
  // Luck pillars: the library's own computation at the real moment (direction, solar term, days, starting age).
  // (Without a birth time in UTC+7 this is exactly the library's own call, so the result matches it.)
  const realChart = lib.fullChart(v.d, v.m, v.y, hasTime || zone !== LIBRARY_ZONE ? v.h : null, v.mi, genderValue, schools);

  // Field names below (truNam = year pillar, truThang = month, truNgay = day, truGio = hour, can = stem,
  // chi = branch, tietKhi = solar term, ...) are the library's data format, which its localizer expects.
  const yearPillar = real.truNam, monthPillar = real.truThang, dayPillar = local.truNgay, hourPillar = local.truGio;
  const dayMaster = dayPillar.can;
  const dayStem = lib.stemIndex(dayMaster), yearStem = lib.stemIndex(yearPillar.can), yearBranch = lib.branchIndex(yearPillar.chi);
  const monthStem = lib.stemIndex(monthPillar.can), monthBranch = lib.branchIndex(monthPillar.chi), dayBranch = lib.branchIndex(dayPillar.chi);
  const hourBranch = hasTime ? lib.branchIndex(hourPillar.chi) : -1;

  // Same per-pillar details as the library (ten god, hidden stems, life stages) relative to the local day master.
  const pillarDetails = (p) => {
    const stem = lib.stemIndex(p.can), branch = lib.branchIndex(p.chi);
    const god = lib.tenGod(dayMaster, p.can), stage = lib.lifeStage(dayStem, branch), selfStage = lib.lifeStage(stem, branch);
    return {
      ...p,
      thapThanCan: god ? god.ten : "", thapThanCanEn: god ? god.tenEn : "", thapThanCanZh: god ? god.tenZh : "",
      tangCan: lib.hiddenStems(branch, dayMaster),
      truongSinh: stage, truongSinhEn: lib.lifeStageNames(stage).en, truongSinhZh: lib.lifeStageNames(stage).zh,
      tuToa: selfStage, tuToaEn: lib.lifeStageNames(selfStage).en, tuToaZh: lib.lifeStageNames(selfStage).zh,
      thanSat: [], thanSatEn: [], thanSatZh: [],
    };
  };

  // Luck pillars: timing from the real moment; ten gods and life stages relative to the local day master;
  // solar-term time and start date shown in the birth place's own time.
  const luck = JSON.parse(JSON.stringify(realChart.daiVan));
  for (const period of luck.cacVan) {
    const god = lib.tenGod(dayMaster, period.can), stage = lib.lifeStage(dayStem, lib.branchIndex(period.chi)), stageNames = lib.lifeStageNames(stage);
    Object.assign(period, { thapThanCan: god ? god.ten : "", thapThanCanEn: god ? god.tenEn : "", thapThanCanZh: god ? god.tenZh : "", truongSinh: stage, truongSinhEn: stageNames.en, truongSinhZh: stageNames.zh });
  }
  if (luck.tietMoc) {
    // Exact days from birth to the solar term (the library rounds the displayed value but not this one).
    const termDay = luck.tietMocNgay;
    const termMs = Date.UTC(termDay.year, termDay.month - 1, termDay.day, luck.tietMocGio, luck.tietMocPhut);
    const birthMs = Date.UTC(v.y, v.m - 1, v.d, v.h, v.mi);
    const exactDays = Math.abs(termMs - birthMs) / 864e5;
    const termLocal = clockAt(termMs - LIBRARY_ZONE * 3600e3, input.zoneName, zone);
    luck.tietMocNgay = { day: termLocal.d, month: termLocal.m, year: termLocal.y };
    luck.tietMocGio = termLocal.h; luck.tietMocPhut = termLocal.mi;
    luck.soNgay = Math.round(exactDays * 100) / 100;
    // Three days = one year, so one day = four months and two hours = ten days. The start date adds those calendar
    // years, months and days to the birth date (as the classical tables and the lunar-javascript library do), rather
    // than 120 days per day, which drifted up to two months early.
    const totalMonths = exactDays * 4, years = Math.floor(totalMonths / 12), months = Math.floor(totalMonths % 12), extraDays = Math.floor((totalMonths % 1) * 30);
    luck.tuoiKhoiNam = years; luck.tuoiKhoiThang = months;
    const start = new Date(Date.UTC(y + years, m - 1 + months, d + extraDays));
    luck.ngayKhoiVan = { day: start.getUTCDate(), month: start.getUTCMonth() + 1, year: start.getUTCFullYear() };
    luck.cacVan.forEach((period, i) => { period.tuoiTu = years + 10 * i; period.namTu = luck.ngayKhoiVan.year + 10 * i; period.namDen = luck.ngayKhoiVan.year + 10 * i + 9; });
    const yang = yearStem % 2 === 0, who = genderValue === FEMALE ? "female" : "male", stem = lib.STEMS[yearStem];
    const when = `${fmtDay(termLocal)}, ${pad2(termLocal.h)}:${pad2(termLocal.mi)} ${termLocal.named ? `local time, ${offsetLabel(termLocal.offset)}` : offsetLabel(termLocal.offset)}`, days = luck.soNgay.toFixed(2), age = [luck.tuoiKhoiNam ? `${luck.tuoiKhoiNam} year${luck.tuoiKhoiNam === 1 ? "" : "s"}` : "", luck.tuoiKhoiThang || !luck.tuoiKhoiNam ? `${luck.tuoiKhoiThang} month${luck.tuoiKhoiThang === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ");
    luck.lyDoEn = luck.thuan
      ? `A ${who} born in a ${yang ? "yang" : "yin"} year (stem ${stem}), so the luck pillars run forward from the month pillar. From birth to the next solar term, ${luck.tietMoc} (${when}), is ${days} days; at three days to a year, luck begins at ${age}.`
      : `A ${who} born in a ${yang ? "yang" : "yin"} year (stem ${stem}), so the luck pillars run backward from the month pillar. From the last solar term, ${luck.tietMoc} (${when}), to birth is ${days} days; at three days to a year, luck begins at ${age}.`;
    if (!hasTime) luck.lyDoEn += " The birth hour is unknown, so noon is assumed; the starting age may be off by up to four months.";
  }

  const day = pillarDetails(dayPillar);
  day.thapThanCan = lib.DAY_MASTER_LABEL; day.thapThanCanEn = "Day Master"; day.thapThanCanZh = "日主";
  const chartData = {
    ngaySinh: { day: d, month: m, year: y }, coGioSinh: hasTime, gio: hh, phut: hasTime ? mi : 0, gioiTinh: genderValue,
    truNam: pillarDetails(yearPillar), truThang: pillarDetails(monthPillar), truNgay: day,
    nhatChu: dayMaster, nhatChuZh: lib.chineseOf(dayMaster), nhatChuHanh: dayPillar.canHanh, nhatChuHanhEn: lib.englishOf(dayPillar.canHanh), nhatChuHanhZh: lib.chineseOf(dayPillar.canHanh),
    nhatChuAmDuong: dayStem % 2 === 0 ? YANG : YIN, nhatChuAmDuongEn: dayStem % 2 === 0 ? "Yang" : "Yin", nhatChuAmDuongZh: dayStem % 2 === 0 ? "阳" : "阴",
    tietKhi: real.tietKhi, tietKhiEn: lib.termNames(real.tietKhi).en, tietKhiZh: lib.termNames(real.tietKhi).zh,
    tietDauThang: realChart.tietDauThang, tietDauThangEn: realChart.tietDauThangEn, tietDauThangZh: realChart.tietDauThangZh,
    namTruNam: real.namTruNam,
    thaiNguyen: lib.pillarFromIndices(monthStem + 1, monthBranch + 3), // conception pillar
    thanSat: [], daiVan: luck,
  };
  if (hasTime) chartData.truGio = pillarDetails(hourPillar);
  if (schoolChoices) chartData.schools = schoolChoices;
  if (hasTime) {
    // Life palace (命宫)
    const lifeBranch = lib.mod(5 - monthBranch - hourBranch, 12);
    const lifeStem = lib.mod(lib.firstMonthStem(yearStem) + lib.mod(lifeBranch - 2, 12), 10);
    chartData.menhCung = lib.pillarFromIndices(lifeStem, lifeBranch);
  }
  chartData.thanSat = lib.symbolicStars(dayStem, yearStem, yearBranch, dayBranch, [yearBranch, monthBranch, dayBranch, hourBranch]);
  const byPosition = [chartData.truNam, chartData.truThang, chartData.truNgay, chartData.truGio];
  for (const star of chartData.thanSat) for (const p of star.viTri) { const t = byPosition[p]; if (!t) continue; t.thanSat.push(star.ten); t.thanSatEn.push(star.tenEn); t.thanSatZh.push(star.tenZh); }

  const chart = lib.localize(chartData, lang, lang === "en" ? "pinyin" : undefined);
  const zoneLabel = offsetLabel(zone);
  chart.notes = [
    hasTime
      ? `Birth time is read as local time (${zoneLabel}). The year and month pillars and the luck pillars use the exact moment of birth compared with the solar terms; the day and hour pillars follow the local clock, and the day pillar changes at 23:00 (start of the Zi hour).`
      : `No birth time: the hour pillar is left out and noon local time (${zoneLabel}) is used for the other pillars.`,
    ...chart.notes.filter((n) => !/Vietnam|UTC\+7|is read as/i.test(n)).map((n) => n.replace(/(\d{2}:\d{2})-(\d{2}:\d{2})/g, "$1–$2")),
  ];
  return chart;
}
