// Extra layers for the Zi Wei Dou Shu chart page: yearly (moving) stars, the decade and yearly palace roles,
// five-element colors, Life and Body Masters, bone weight, the Laiyin palace and the Life–bureau relation.
// Everything is computed from the chart cast by @nhatnguyet/tu-vi, so it always agrees with the chart itself.

const STEMS_VI = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const BRANCHES_VI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const ELEM_VI = { Kim: "Metal", Mộc: "Wood", Thủy: "Water", Hỏa: "Fire", Thổ: "Earth" };

/** Element of each palace's earthly branch (index 0 = Zi/Rat), and its polarity: even branches are yang. */
export const BRANCH_ELEMENT = ["Water", "Earth", "Wood", "Wood", "Earth", "Fire", "Fire", "Earth", "Metal", "Metal", "Earth", "Water"];
export const branchPolarity = (i) => (i % 2 === 0 ? "+" : "−");

/**
 * Element of each star (keyed by its Vietnamese name, the library's stable key), as Vietnamese Tu Vi charts
 * color them. A few stars have a second element in some books (Greedy Wolf, Purity, Seven Killings) and
 * Chinese texts make Celestial Beam Earth rather than Wood; the color shows the element listed here.
 */
const E = (s, el) => Object.fromEntries(s.split(",").map((n) => [n.trim(), el]));
export const STAR_ELEMENT = {
  ...E("Tử Vi, Thiên Phủ, Tả Phù, Lộc Tồn, Thiên Phúc, Thiên Đức, Phúc Đức, Quả Tú, Thiên Thương, Địa Giải, Quốc Ấn, Thiên Quý, Bệnh Phù, Phong Cáo, Thiên Trù, Phượng Các, Thiên Thọ, Thiên Tài, Cô Thần", "Earth"),
  ...E("Thiên Cơ, Thiên Lương, Đường Phù, Đào Hoa, Ân Quang, Tướng Quân, Tang Môn, Giải Thần, Bát Tọa", "Wood"),
  ...E("Thái Dương, Liêm Trinh, Phá Toái, Thiên Việt, Hỷ Thần, Thiên Quan, Phi Liêm, Thái Tuế, Điếu Khách, Thiên Mã, Thiên Giải, Tiểu Hao, Đẩu Quân, Thiên Khôi, Lưu Niên Văn Tinh, Tuế Phá, Đại Hao, Thiếu Dương, Địa Không, Thiên Hình, Thiên Không, Nguyệt Đức, Hỏa Tinh, Kiếp Sát, Phục Binh, Quan Phù, Quan Phủ, Địa Kiếp, Linh Tinh", "Fire"),
  ...E("Vũ Khúc, Thất Sát, Bạch Hổ, Kình Dương, Thai Phụ, Tấu Thư, Trực Phù, Văn Xương, Thiên La, Địa Võng, Tử Phù, Hoa Cái, Đà La", "Metal"),
  ...E("Thiên Đồng, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Phá Quân, Văn Khúc, Hồng Loan, Long Đức, Thiên Khốc, Hữu Bật, Thiên Sứ, Tam Thai, Thiên Hư, Thanh Long, Thiên Y, Thiên Diêu, Lưu Hà, Long Trì, Thiên Hỷ, Thiếu Âm, Bác Sỹ, Lực Sĩ", "Water"),
};

const stemBranchOf = (label) => { const [s, b] = String(label).split(" "); return [STEMS_VI.indexOf(s), BRANCHES_VI.indexOf(b)]; };
const yearIdx = (y) => [(((y - 4) % 10) + 10) % 10, (((y - 4) % 12) + 12) % 12];

/** Palace order counted from the Life palace (Life, Siblings, Spouse …), as short English names. */
function palaceOrder(ch, short) { return Array.from({ length: 12 }, (_, k) => short(ch.palaces[(ch.lifePalace - k + 12) % 12].name)); }

/**
 * Role of every palace in the current 10-year period and in the viewing year: the decade's palace becomes its
 * "Life", the next one counter-clockwise its "Siblings", and so on; the same from the palace of the year branch.
 */
export function overlayRoles(ch, decadeIndex, yearIndex, short) {
  const order = palaceOrder(ch, short), role = (start, i) => (start == null ? "" : order[(start - i + 12) % 12]);
  return Array.from({ length: 12 }, (_, i) => ({ decade: role(decadeIndex, i), year: role(yearIndex, i) }));
}

// Chart conventions for English-speaking readers: the Quan Shu (全書) and Chinese texts where schools differ —
// the Geng row of the Four Transformations, the Fire and Bell stars, and the Celestial Kitchen of a Gui year.
export const ZW_SCHOOLS = Object.freeze({ fireBell: "quanshu", transformations: "quanshu", heavenlyKitchen: "chinese" });
/** The Celestial Leader and Halberd (天魁, 天鉞) follow the Quan Shu verse 甲戊庚牛羊, 六辛逢馬虎: a Geng year puts
 *  the Leader in Chou and the Halberd in Wei. The library's table follows the Vietnamese 庚辛逢馬虎 (Geng like Xin, in
 *  Wu and Yin), so its Geng entry is set once here; every chart cast afterwards, yearly stars included, uses it. */
export function useQuanShuTables(TV) {
  if (Array.isArray(TV.THIEN_KHOI_VI_TRI) && TV.THIEN_KHOI_VI_TRI[6] !== 1) TV.THIEN_KHOI_VI_TRI[6] = 1;
}

// Yearly Literary Glory and Literary Melody follow the year stem (流昌, 流曲).
const Y_CHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3], Y_QU = [9, 8, 6, 5, 6, 5, 3, 2, 0, 11];
// Stars that the library places from the year stem or branch alone: a chart cast inside the viewing year puts them
// where the yearly (moving) versions go, with the library's own rules.
const YEAR_PLACED = ["Thiên Khôi", "Thiên Việt", "Hồng Loan", "Đào Hoa", "Thiên Khốc", "Thiên Hư", "Kiếp Sát", "Tang Môn", "Bạch Hổ"];

/**
 * Yearly stars of `year`, by palace index: the five the library computes (Grand Duke, Prosperity, Sword Ram,
 * Spinning Top, Celestial Horse), eleven more placed by the year's stem and branch, and the yearly Four
 * Transformations. Each item: { name, vi, kind: "star" | "transf", group }.
 */
export function yearlyOverlay(TV, ch, year, yl) {
  const out = Array.from({ length: 12 }, () => []);
  for (const s of TV.yearlyStars(ch, year)) {
    const vi = { "yearly-taisui": "Thái Tuế", "yearly-lucun": "Lộc Tồn", "yearly-qingyang": "Kình Dương", "yearly-tuoluo": "Đà La", "yearly-tianma": "Thiên Mã" }[s.code];
    out[s.palaceIndex].push({ name: s.name.replace(/^Yearly /, ""), vi, kind: "star", group: s.code === "yearly-lucun" || s.code === "yearly-tianma" ? "auspicious" : s.code === "yearly-taisui" ? "" : "malefic" });
  }
  const proxy = TV.castZiWei({ date: `${year}-07-01`, time: "12:00", gender: "male", viewYear: year, lang: "en", schools: ZW_SCHOOLS });
  for (const P of proxy.palaces) for (const s of P.stars) if (YEAR_PLACED.includes(s.nameVi)) out[P.index].push({ name: s.name, vi: s.nameVi, kind: "star", group: s.group === "auspicious" ? "auspicious" : s.group === "malefic" ? "malefic" : "" });
  const [st] = yearIdx(year);
  out[Y_CHANG[st]].push({ name: "Literary Glory", vi: "Văn Xương", kind: "star", group: "auspicious" });
  out[Y_QU[st]].push({ name: "Literary Melody", vi: "Văn Khúc", kind: "star", group: "auspicious" });
  for (const t of yl.transformations) if (t.palaceIndex != null) out[t.palaceIndex].push({ name: t.type, star: t.star, kind: "transf" });
  return out;
}

// Life Master by the branch of the Life palace (命主, the Chinese convention); many Vietnamese charts use the
// birth-year branch instead. Body Master by the birth-year branch (身主).
const LIFE_MASTER = ["Tham Lang", "Cự Môn", "Lộc Tồn", "Văn Khúc", "Liêm Trinh", "Vũ Khúc", "Phá Quân", "Vũ Khúc", "Liêm Trinh", "Văn Khúc", "Lộc Tồn", "Cự Môn"];
const BODY_MASTER = ["Hỏa Tinh", "Thiên Tướng", "Thiên Lương", "Thiên Đồng", "Văn Xương", "Thiên Cơ", "Hỏa Tinh", "Thiên Tướng", "Thiên Lương", "Thiên Đồng", "Văn Xương", "Thiên Cơ"];

// Yuan Tiangang's bone weight (称骨), in qian (10 qian = 1 liang): year pillar in sexagenary order, lunar month,
// lunar day and double hour.
const BONE_YEAR = [12, 9, 6, 7, 12, 5, 9, 8, 7, 8, 15, 9, 16, 8, 8, 19, 12, 6, 8, 7, 5, 15, 6, 16, 15, 7, 9, 12, 10, 7,
  15, 6, 5, 14, 14, 9, 7, 7, 9, 12, 8, 7, 13, 5, 14, 5, 9, 17, 5, 8, 12, 8, 8, 6, 19, 6, 8, 16, 10, 6];
const BONE_MONTH = [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5];
const BONE_DAY = [5, 10, 8, 15, 16, 15, 8, 16, 8, 16, 9, 17, 8, 17, 10, 8, 9, 18, 5, 15, 10, 9, 8, 9, 15, 18, 7, 8, 16, 6];
const BONE_HOUR = [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6];

const RELATION = (life, bureau, GEN, CTRL) => life === bureau ? "same" : GEN[life] === bureau ? "life-produces" : GEN[bureau] === life ? "bureau-produces" : CTRL[life] === bureau ? "life-controls" : "bureau-controls";

/** Facts for the center of the chart and the "Chart details" card. GEN and CTRL are the five-element cycles. */
export function chartFacts(ch, nameOf, GEN, CTRL) {
  const [ys, yb] = stemBranchOf(ch.raw.canChiNam);
  const lifeBranch = ch.palaces[ch.lifePalace].index;
  // Laiyin palace (来因宫): the palace whose stem is the birth-year stem, counting the ten from Yin (Tiger) to Hai (Pig).
  const laiyin = ch.palaces.find((P) => P.index >= 2 && P.stemBranch.split(" ")[0] === ch.yearPillar.split(" ")[0]);
  const cyc = Array.from({ length: 60 }, (_, i) => i).find((i) => i % 10 === ys && i % 12 === yb);
  const hourIdx = ch.hour?.index;
  const bone = cyc != null && hourIdx != null ? BONE_YEAR[cyc] + BONE_MONTH[ch.lunar.month - 1] + BONE_DAY[ch.lunar.day - 1] + BONE_HOUR[hourIdx] : null;
  const lifeEl = ELEM_VI[String(ch.raw.banMenhNapAm).split(" ").pop()], bureauEl = ELEM_VI[String(ch.raw.tenCuc).split(" ")[0]];
  return {
    lifeMaster: nameOf(LIFE_MASTER[lifeBranch]), lifeMasterByYear: nameOf(LIFE_MASTER[yb]), bodyMaster: nameOf(BODY_MASTER[yb]),
    bone: bone == null ? null : { qian: bone, text: `${Math.floor(bone / 10)}.${bone % 10} liang` },
    laiyin: laiyin || null,
    lifeEl, bureauEl, relation: lifeEl && bureauEl ? RELATION(lifeEl, bureauEl, GEN, CTRL) : null,
  };
}

/** One sentence on how the year's element (Na Yin) and the bureau's element meet, as the books read it. */
export function relationText(f) {
  const L = f.lifeEl, B = f.bureauEl;
  return {
    same: `Life ${L} and the ${B} bureau share one element: steady, but with little outside push.`,
    "bureau-produces": `The ${B} bureau produces Life ${L}: the most favorable pairing in the books, support comes easily.`,
    "life-produces": `Life ${L} produces the ${B} bureau: you give out effort to get results; hard work pays, but it can tire you.`,
    "life-controls": `Life ${L} controls the ${B} bureau: you can master your circumstances with effort; read as favorable.`,
    "bureau-controls": `The ${B} bureau controls Life ${L}: circumstances press on you, so the books advise patience and good helpers.`,
  }[f.relation] || "";
}

/**
 * Lines for the triangle in the center: the selected palace, its two trine palaces and the opposite palace
 * (三方四正), as points on a 100 × 100 box that matches the 2 × 2 center of the 4 × 4 chart.
 */
const ANCHOR = { 5: [0, 0], 6: [25, 0], 7: [75, 0], 8: [100, 0], 9: [100, 25], 10: [100, 75], 11: [100, 100], 0: [75, 100], 1: [25, 100], 2: [0, 100], 3: [0, 75], 4: [0, 25] };
export function trianglesSvg(i) {
  const p = (k) => ANCHOR[(k + 12) % 12].join(","), o = ANCHOR[(i + 6) % 12];
  return `<svg class="tv-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polygon points="${p(i)} ${p(i + 4)} ${p(i + 8)}" class="tri"/><line x1="${ANCHOR[i][0]}" y1="${ANCHOR[i][1]}" x2="${o[0]}" y2="${o[1]}" class="opp"/></svg>`;
}
