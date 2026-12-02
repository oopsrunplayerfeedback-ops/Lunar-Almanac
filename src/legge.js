// I Ching text (Chinese original and James Legge's 1882 translation) from the iching library, with a small
// correction: in the translation dataset four romanized hexagram names lost their first letters
// ("ATun" for Legge's "Kun"). Legge's "Thai", which he wrote with a circumflex on the a, is written plainly here.
import * as IC from "@nhatnguyet/iching";

const FIXES = [[/\bATun\b/g, "Kun"], [/\bATieh\b/g, "Kieh"], [/\bATien\b/g, "Kien"], [/\bThAi\b/g, "Thai"]];
const fix = (s) => (typeof s === "string" ? FIXES.reduce((a, [re, to]) => a.replace(re, to), s) : s);

export function hexagramText(n) {
  const T = IC.text(n);
  return { ...T, judgment: { ...T.judgment, en: fix(T.judgment.en) }, lines: T.lines.map((l) => ({ ...l, en: fix(l.en) })) };
}
