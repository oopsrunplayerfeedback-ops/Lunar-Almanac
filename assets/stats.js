// Visitor bar: people online now, visits today and total visits.
// Uses Firebase Realtime Database (free Spark plan). Runs only when site.config.json
// has "stats.firebaseDatabaseURL". No personal data: each tab only has a random ID.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, set, onDisconnect, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const C = window.TC_STATS || {};
const bar = document.getElementById("tc-stats");
const fmt = (n) => (typeof n === "number" ? n.toLocaleString() : "—");
const show = (k, v) => { const el = bar && bar.querySelector(`[data-s="${k}"]`); if (el) el.textContent = fmt(v); if (bar) bar.hidden = false; };

// "Today" is counted in UTC so every visitor shares the same day.
const utcDay = () => new Date().toISOString().slice(0, 10);

try {
  if (!bar || !C.databaseURL) throw new Error("Firebase is not configured");
  const opts = { databaseURL: C.databaseURL };
  if (C.apiKey) opts.apiKey = C.apiKey;
  const db = getDatabase(initializeApp(opts));

  // 1. Online now: each tab writes an ID that is removed when the tab closes or goes offline.
  const id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).replace(/[^a-z0-9]/gi, "").slice(0, 24);
  const me = ref(db, "online/" + id);
  onValue(ref(db, ".info/connected"), (s) => {
    if (s.val() === true) onDisconnect(me).remove().then(() => set(me, true)).catch(() => {});
  });
  onValue(ref(db, "online"), (s) => show("online", s.size), () => {});

  // 2. Visits: each browser adds one visit per day.
  const day = utcDay();
  let counted = null;
  try { counted = localStorage.getItem("luckyalmanac:visit"); } catch { /* ignore */ }
  if (counted !== day) {
    runTransaction(ref(db, "stats/days/" + day), (v) => (v || 0) + 1).catch(() => {});
    runTransaction(ref(db, "stats/total"), (v) => (v || 0) + 1).catch(() => {});
    try { localStorage.setItem("luckyalmanac:visit", day); } catch { /* ignore */ }
  }
  onValue(ref(db, "stats/days/" + day), (s) => show("today", s.val() || 0), () => {});
  onValue(ref(db, "stats/total"), (s) => show("total", s.val() || 0), () => {});
} catch (e) {
  if (bar) bar.hidden = true;
}
