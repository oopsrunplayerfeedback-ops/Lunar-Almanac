// I Ching text (Chinese original and James Legge's 1882 translation) from the iching library, with corrections.
// The translation dataset was made by OCR from a scan of Legge's book. It garbled most romanized hexagram names
// (Legge's diacritics came out as "&", "\", digits or capitals: "Khw&n" for Khwăn, "T& /ifwang" for Tâ Kwang),
// left printed page numbers and line-end hyphens inside sentences, and misread a few words ("fonvard").
// FIXES restores Legge's own spellings, written without diacritics ("Khien" for Khien with a circumflex).
import * as IC from "@nhatnguyet/iching";

const FIXES = [
  // Romanized hexagram and personal names, as Legge spells them (Sacred Books of the East, vol. 16).
  ["Kh ien (represents)", "Khien (represents)"], ["Khw&n", "Khwan"], [/\bATun\b/g, "Kun"],
  ["Ming (indicates that in the case", "Mang (indicates that in the case"], ["Hsi&oATAfi.", "Hsiao Khu"],
  ["(L! suggests", "(Li suggests"], ["Thung Z 5 n", "Thung Zan"], ["T& Yft", "Ta Yu"], ["Kh\\tn", "Khien"],
  ["YU indicates", "Yu indicates"], ["KO indicates great progress", "Ku indicates great progress"], ["Kw&n", "Kwan"],
  [/\bThAi\b/g, "Thai"], ["FG indicates", "Fu indicates"], ["WO Wang", "Wu Wang"], ["T& Khh", "Ta Khu"],
  [/^t indicates that with firm correctness/, "I indicates that with firm correctness"], ["Td Kwo", "Ta Kwo"],
  ["H&ng", "Hang"], ["T& /ifwang", "Ta Kwang"], ["In Sin we see", "In Zin we see"], ["K\\k Z&n", "Kia Zan"],
  ["A'ien", "Kien"], [/\bATien\b/g, "Kien"], ["A'ieh", "Kieh"], [/\bATieh\b/g, "Kieh"], ["3 hui", "Zhui"],
  ["Kw&i", "Kwai"], ["K&u", "Kau"], ["Sh&ng", "Shang"], ["(Looking at) Sing,", "(Looking at) Zing,"], ["K<l n", "Kan"],
  ["Lii intimates", "Lu intimates"], ["Hw 4 n", "Hwan"], ["Kung FO", "Kung Fu"], ["Hsido Kwo", "Hsiao Kwo"],
  ["K\\ 3 l", "Ki Zi"], ["Wei 3*", "Wei Zi"], ["K&o 3 ung", "Kao Zung"], ["count of K\\ fulfilled", "count of Ki fulfilled"], ["mount KM", "mount Khi"], ["Tt-yt", "Ti-yi"], ["Ti-yl’s", "Ti-yi’s"],
  // Page numbers, stray marks and misread words.
  ["*37 most", "most"], ["subject *77 devotedly", "subject devotedly"], ["Let there • be", "Let there be"],
  ["the' north-east", "the north-east"], ["indicates’that", "indicates that"], ["the .intimation", "the intimation"],
  ["thc ruler", "the ruler"], [/\baqd\b/g, "and"], ["fonvard", "forward"], ["mdo grass", "mao grass"], ["line, t ivided", "line, divided"],
  // Words split by a hyphen at the end of a printed line.
  ["per-chance", "perchance"], ["repre-sentative", "representative"], ["sym-pathy", "sympathy"], ["advan-tageous", "advantageous"],
  ["cross-ing", "crossing"], ["attain-ment", "attainment"], ["con-fidence", "confidence"],
];
const fix = (s) => (typeof s === "string" ? FIXES.reduce((a, [from, to]) => (typeof from === "string" ? a.split(from).join(to) : a.replace(from, to)), s) : s);

export function hexagramText(n) {
  const T = IC.text(n);
  return { ...T, judgment: { ...T.judgment, en: fix(T.judgment.en) }, lines: T.lines.map((l) => ({ ...l, en: fix(l.en) })) };
}
