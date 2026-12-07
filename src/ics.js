// "Add to calendar": Google Calendar links and iCalendar (.ics) files for all-day events.
// Shared by the browser tools and the site generator. Event: { date: "YYYY-MM-DD", title, details, url, uid }.
import { addDays } from "./core.js";

const compact = (s) => s.replace(/-/g, "");
const escText = (s) => String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// RFC 5545: lines longer than 75 bytes are folded (CRLF + one space), without splitting a character.
function fold(line) {
  const enc = new TextEncoder(), out = [];
  let cur = "", bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (bytes + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; bytes = 0; }
    cur += ch; bytes += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/** A complete .ics file. `stamp` is the creation time (Date), kept fixed by callers that need repeatable output. */
export function icsCalendar(events, { name = "", stamp = new Date() } = {}) {
  const st = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  // No METHOD line: these are plain files to import, not scheduling messages (RFC 5546), so every calendar app simply adds the events.
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lucky Almanac//Lucky days//EN", "CALSCALE:GREGORIAN"];
  if (name) lines.push("X-WR-CALNAME:" + escText(name));
  for (const e of events) {
    lines.push("BEGIN:VEVENT", `UID:${e.uid}`, `DTSTAMP:${st}`, `DTSTART;VALUE=DATE:${compact(e.date)}`, `DTEND;VALUE=DATE:${compact(addDays(e.date, 1))}`,
      `SUMMARY:${escText(e.title)}`, `DESCRIPTION:${escText(e.details + (e.url ? "\n" + e.url : ""))}`);
    if (e.url) lines.push(`URL:${e.url}`);
    lines.push("TRANSP:TRANSPARENT", "END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Link that opens Google Calendar with an all-day event filled in. */
export function googleCalendarUrl(e) {
  const enc = encodeURIComponent;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(e.title)}&dates=${compact(e.date)}/${compact(addDays(e.date, 1))}&details=${enc(e.details + (e.url ? "\n" + e.url : ""))}`;
}

/** data: link for a one-event .ics download (works without any script). */
export function icsDataUrl(e, opts) {
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(icsCalendar([e], opts));
}
