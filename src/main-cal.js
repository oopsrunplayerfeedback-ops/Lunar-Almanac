// Light bundle for the home page and the calendar tools (no astrology or divination code).
import { pageToday, pageCalendar, pageConvert, pageLuckyDays, pageZodiac, pageProfile } from "./pages-calendar.js";
import { boot } from "./boot.js";

boot([["Calendar", [["today", "Today", "☀", pageToday], ["calendar", "Chinese calendar", "📅", pageCalendar], ["convert", "Date converter", "⇄", pageConvert], ["lucky-days", "Auspicious days", "✅", pageLuckyDays], ["zodiac", "Zodiac compatibility", "🐉", pageZodiac], ["profile", "Birth profiles", "👤", pageProfile]]]]);
