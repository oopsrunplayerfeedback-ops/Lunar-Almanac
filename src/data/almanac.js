// Chinese almanac (Tong Shu / Huang Li) rules used for day selection.
// These are the common rules of the traditional almanac. Classical books such as the
// Xie Ji Bian Fang Shu add many more, so results are for cultural reference only.

export const ACTIVITIES = [
  { id: "wedding", name: "Wedding & engagement", short: "Wedding", slug: "wedding", icon: "囍" },
  { id: "opening", name: "Business opening", short: "Business opening", slug: "business-opening", icon: "開" },
  { id: "moving", name: "Moving house", short: "Moving house", slug: "moving-house", icon: "宅" },
  { id: "groundbreaking", name: "Groundbreaking & construction", short: "Groundbreaking", slug: "groundbreaking", icon: "土" },
  { id: "travel", name: "Travel & setting out", short: "Travel", slug: "travel", icon: "行" },
  { id: "contract", name: "Signing contracts & deals", short: "Signing contracts", slug: "signing-contracts", icon: "契" },
  { id: "funeral", name: "Funeral & burial", short: "Funeral & burial", slug: "funeral", icon: "安" },
];
export const MAIN_ACTIVITIES = ["wedding", "opening", "moving", "groundbreaking"];

// The 12 day spirits (黃道 / 黑道). Index 0 = Azure Dragon. "good" = Yellow Path (Huang Dao) day.
export const SPIRITS = [
  { name: "Azure Dragon", pinyin: "Qing Long", han: "青龍", good: true },
  { name: "Bright Hall", pinyin: "Ming Tang", han: "明堂", good: true },
  { name: "Heavenly Punishment", pinyin: "Tian Xing", han: "天刑", good: false },
  { name: "Vermilion Bird", pinyin: "Zhu Que", han: "朱雀", good: false },
  { name: "Golden Coffer", pinyin: "Jin Kui", han: "金匱", good: true },
  { name: "Precious Light", pinyin: "Bao Guang", han: "寶光", good: true },
  { name: "White Tiger", pinyin: "Bai Hu", han: "白虎", good: false },
  { name: "Jade Hall", pinyin: "Yu Tang", han: "玉堂", good: true },
  { name: "Heavenly Prison", pinyin: "Tian Lao", han: "天牢", good: false },
  { name: "Black Tortoise", pinyin: "Xuan Wu", han: "玄武", good: false },
  { name: "Life Governor", pinyin: "Si Ming", han: "司命", good: true },
  { name: "Hooked Array", pinyin: "Gou Chen", han: "勾陳", good: false },
];
// Pinyin names used by the hour spirits of the calendar library -> English.
export const SPIRIT_BY_PINYIN = Object.fromEntries(SPIRITS.map((s) => [s.pinyin, s]));
SPIRIT_BY_PINYIN["Yuan Wu"] = SPIRITS[9];
// Azure Dragon day by the branch of the solar month (the month that starts at a jie solar term).
export const AZURE_DRAGON_START = { 2: 0, 8: 0, 3: 2, 9: 2, 4: 4, 10: 4, 5: 6, 11: 6, 0: 8, 6: 8, 1: 10, 7: 10 };

// The 12 day officers (建除十二神).
export const OFFICERS = [
  { name: "Establish", pinyin: "Jian", han: "建", meaning: "a day of beginnings and setting things up", good: ["travel", "contract", "opening"], bad: ["groundbreaking", "funeral"] },
  { name: "Remove", pinyin: "Chu", han: "除", meaning: "a day for clearing away the old", good: [], bad: ["wedding", "travel", "contract"] },
  { name: "Full", pinyin: "Man", han: "滿", meaning: "a day of fullness and abundance", good: ["opening", "contract", "moving"], bad: ["funeral"] },
  { name: "Balance", pinyin: "Ping", han: "平", meaning: "an even, ordinary day", good: ["groundbreaking", "moving", "wedding"], bad: [] },
  { name: "Stable", pinyin: "Ding", han: "定", meaning: "a day of settling down and stability", good: ["wedding", "contract", "moving", "opening"], bad: ["travel"] },
  { name: "Hold", pinyin: "Zhi", han: "執", meaning: "a day for holding on and keeping", good: ["groundbreaking", "contract"], bad: ["moving", "travel", "opening"] },
  { name: "Break", pinyin: "Po", han: "破", meaning: "a day when things break apart", good: [], bad: ["wedding", "opening", "groundbreaking", "moving", "contract", "travel"] },
  { name: "Danger", pinyin: "Wei", han: "危", meaning: "a day of risk and instability", good: [], bad: ["travel", "groundbreaking", "wedding", "opening", "moving"] },
  { name: "Success", pinyin: "Cheng", han: "成", meaning: "a day of achievement", good: ["wedding", "opening", "moving", "groundbreaking", "contract", "travel"], bad: [] },
  { name: "Receive", pinyin: "Shou", han: "收", meaning: "a day of harvest and collecting", good: ["contract", "moving"], bad: ["funeral", "opening"] },
  { name: "Open", pinyin: "Kai", han: "開", meaning: "a day of opening up", good: ["opening", "wedding", "travel", "groundbreaking", "contract"], bad: ["funeral"] },
  { name: "Close", pinyin: "Bi", han: "閉", meaning: "a day of closing down", good: ["funeral"], bad: ["opening", "travel", "contract", "wedding"] },
];

// Lucky lunar mansions (二十八宿), by the English name the calendar library returns (tenEn).
export const LUCKY_MANSIONS = new Set(["Horn", "Room", "Tail", "Winnowing Basket", "Dipper", "Encampment", "Wall", "Bond", "Stomach", "Net", "Three Stars", "Well", "Extended Net", "Chariot"]);

export const SAN_NIANG = new Set([3, 7, 13, 18, 22, 27]); // 三娘煞
export const YUE_JI = new Set([5, 14, 23]); // 月忌

// Festivals. Lunar keys are "day/month".
// Names used in the Vietnamese and Korean calendars where they differ from the Chinese name.
export const REGIONAL_FESTIVALS = {
  VN: { "1/1": "Tet (Lunar New Year)", "15/8": "Mid-Autumn Festival (Children's Festival)", eve: "Tet Eve (Lunar New Year's Eve)" },
  KR: { "1/1": "Seollal (Lunar New Year)", "15/8": "Chuseok (Korean Thanksgiving)", eve: "Seollal Eve (Lunar New Year's Eve)" },
};
/** Name of a lunar festival ("day/month" key, or "eve") in the chosen calendar region. */
export function lunarFestivalName(key, country = "CN") {
  return (REGIONAL_FESTIVALS[country] && REGIONAL_FESTIVALS[country][key]) || (key === "eve" ? "Chinese New Year's Eve" : FESTIVALS.lunar[key]);
}
export const FESTIVALS = {
  lunar: {
    "1/1": "Chinese New Year (Spring Festival)", "15/1": "Lantern Festival", "2/2": "Dragon Head Raising Day",
    "5/5": "Dragon Boat Festival", "7/7": "Qixi Festival", "15/7": "Ghost Festival", "15/8": "Mid-Autumn Festival",
    "9/9": "Double Ninth Festival", "8/12": "Laba Festival", "23/12": "Little New Year (Kitchen God Day)",
  },
  solar: { "1/1": "New Year's Day", "14/2": "Valentine's Day", "25/12": "Christmas Day" },
  // Festivals that follow a solar term (sun longitude in degrees).
  terms: { 15: "Qingming Festival (Tomb-Sweeping Day)", 270: "Winter Solstice Festival (Dongzhi)" },
};

// The 24 solar terms, keyed by sun longitude.
export const TERM_MEANING = {
  315: "Spring begins; it is also the start of the year in BaZi (Four Pillars) astrology.",
  330: "Spring rain replaces snow as the ice melts.", 345: "Hibernating insects stir after winter.",
  0: "The term opens on the equinox, when day and night are about equal as the sun crosses the equator northward.", 15: "Clear skies and fresh air; the season for tending ancestors' graves.",
  30: "Rains nourish newly sown grain.", 45: "Summer begins.", 60: "Grain begins to fill out but is not yet ripe.",
  75: "Grain forms ears and the harvest season opens.", 90: "The term opens on the longest day of the year in the northern hemisphere.",
  105: "Heat sets in but has not yet peaked.", 120: "The hottest stretch of the year.", 135: "Autumn begins.",
  150: "The summer heat recedes.", 165: "White dew gathers at dawn as the air cools.",
  180: "The term opens on the equinox, when day and night are about equal as the sun crosses the equator southward.", 195: "Cold dew; the chill becomes noticeable.",
  210: "Frost appears in the highlands.", 225: "Winter begins.", 240: "First snows in the north.",
  255: "Heavy snowfall in the north.", 270: "The term opens on the shortest day of the year in the northern hemisphere.",
  285: "Deep cold sets in.", 300: "The coldest stretch of the year.",
};

export const CALENDARS = [
  ["CN", "Chinese calendar (UTC+8)"], ["VN", "Vietnamese calendar (UTC+7)"], ["KR", "Korean calendar (UTC+9)"],
];
