// The traditional "Qing palace" Chinese gender chart (清宫表, also called the Chinese birth chart).
// Rows: the mother's lunar age at conception (18–45). Letters: lunar months 1–12 of conception.
// B = boy, G = girl. Several versions circulate; this is the common Chinese version (checked against two
// independent copies of the chart). It is folklore: a study of 2.8 million Swedish births found it right
// about half the time, the same as tossing a coin.
export const GENDER_CHART = {
  18: "GBGBBBBBBBBB", 19: "BGBGGBBBBBGG", 20: "GBGBBBBBBGBB", 21: "BGGGGGGGGGGG",
  22: "GBBGBGGBGGGG", 23: "BBGBBGBGBBBG", 24: "BGBBGBBGGGGG", 25: "GBBGGBGBBBBB",
  26: "BGBGGBGBGGGG", 27: "GBGBGGBBBBGB", 28: "BGBGGGBBBBGG", 29: "GBGGBBBBBGGG",
  30: "BGGGGGGGGGBB", 31: "BGBGGGGGGGGB", 32: "BGBGGGGGGGGB", 33: "GBGBGGGBGGGB",
  34: "BGBGGGGGGGBB", 35: "BBGBGGGBGGBB", 36: "GBBGBGGGBBBB", 37: "BGBBGBGBGBGB",
  38: "GBGBBGBGBGBG", 39: "BGBBBGGBGBGG", 40: "GBGBGBBGBGBG", 41: "BGBGBGBBGBGB",
  42: "GBGBGBGBBGBG", 43: "BGBGBGBGBBBB", 44: "BBGBBBGBGBGG", 45: "GBBGGGBGBGBB",
};
export const GENDER_AGE_MIN = 18, GENDER_AGE_MAX = 45;
/** "B", "G", or null when the age is outside the chart. */
export function genderOf(age, month) {
  const row = GENDER_CHART[age];
  return row && month >= 1 && month <= 12 ? row[month - 1] : null;
}
