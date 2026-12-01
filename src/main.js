import { pageToday, pageCalendar, pageConvert, pageLuckyDays, pageZodiac, pageProfile } from "./pages-calendar.js";
import { pageZiWei, pageBaZi, pageNumerology, pageBirthChart } from "./pages-charts.js";
import { pageIChing, pageTarot, pagePalm, pageFace, pageAbout } from "./pages-divination.js";
import { boot } from "./boot.js";

const NAV = [
  ["Calendar", [["today", "Today", "☀", pageToday], ["calendar", "Chinese calendar", "📅", pageCalendar], ["convert", "Date converter", "⇄", pageConvert], ["lucky-days", "Auspicious days", "✅", pageLuckyDays]]],
  ["Destiny", [["zi-wei", "Zi Wei Dou Shu", "✶", pageZiWei], ["bazi", "BaZi", "柱", pageBaZi], ["zodiac", "Zodiac compatibility", "🐉", pageZodiac]]],
  ["Astrology", [["birth-chart", "Birth chart", "♈", pageBirthChart], ["numerology", "Numerology", "№", pageNumerology]]],
  ["Divination", [["i-ching", "I Ching", "☯", pageIChing], ["tarot", "Tarot", "🃏", pageTarot], ["palm", "Palm reading", "✋", pagePalm], ["face", "Face reading", "☺", pageFace]]],
  ["More", [["profile", "Birth profiles", "👤", pageProfile], ["about", "About & sources", "ℹ", pageAbout]]],
];
boot(NAV);
