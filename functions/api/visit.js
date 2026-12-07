// Cloudflare Pages Function: the anonymous visitor counter behind the "online · today" button.
// Address: /api/visit. POST {id} records a visit and returns {online, today, total}; GET only reads the numbers.
// Needs a D1 database bound to the Pages project with the variable name DB (README.md → "Visitor counter").
// Stored: a random browser ID with the time it was last seen, and one row per ID per day (kept for at most 2 days).
// No IP address, name, birth data or page address is stored.

const ONLINE_SECONDS = 300; // a visitor counts as "online" for 5 minutes after the last ping
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS online (id TEXT PRIMARY KEY, seen INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS online_seen ON online (seen)",
  "CREATE TABLE IF NOT EXISTS daily (day TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY (day, id))",
  "CREATE TABLE IF NOT EXISTS counts (k TEXT PRIMARY KEY, n INTEGER NOT NULL)",
];
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|monitor|curl|wget|python|httpclient/i;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
});
// "Today" is a UTC day, so every visitor sees the same number wherever they are.
const utcDay = (sec) => new Date(sec * 1000).toISOString().slice(0, 10);

async function read(db, now) {
  const day = utcDay(now);
  const [o, t, a] = await db.batch([
    db.prepare("SELECT COUNT(*) AS n FROM online WHERE seen > ?1").bind(now - ONLINE_SECONDS),
    db.prepare("SELECT n FROM counts WHERE k = ?1").bind("day:" + day),
    db.prepare("SELECT n FROM counts WHERE k = 'total'"),
  ]);
  return { online: o.results[0]?.n ?? 0, today: t.results[0]?.n ?? 0, total: a.results[0]?.n ?? 0 };
}

// One transaction (a D1 batch is atomic): the visit is marked and the counters go up together, or nothing changes.
// changes() is the number of rows the previous statement changed, so the day and total counters only go up when
// this browser's first visit of the day was just recorded, even if two tabs send at the same moment.
async function record(db, id, now) {
  const day = utcDay(now);
  const r = await db.batch([
    db.prepare("INSERT INTO online (id, seen) VALUES (?1, ?2) ON CONFLICT(id) DO UPDATE SET seen = excluded.seen").bind(id, now),
    db.prepare("INSERT OR IGNORE INTO daily (day, id) VALUES (?1, ?2)").bind(day, id),
    db.prepare("INSERT INTO counts (k, n) SELECT ?1, 1 WHERE changes() > 0 ON CONFLICT(k) DO UPDATE SET n = n + 1").bind("day:" + day),
    db.prepare("INSERT INTO counts (k, n) SELECT 'total', 1 WHERE changes() > 0 ON CONFLICT(k) DO UPDATE SET n = n + 1"),
  ]);
  return r[1].meta.changes > 0;
}

// Housekeeping, once a day (run by the first request of each UTC day): forget pings older than an hour and the
// visitor IDs of the days before yesterday. So an ID is kept for at most two days.
async function cleanup(db, now) {
  await db.batch([
    db.prepare("DELETE FROM online WHERE seen < ?1").bind(now - 3600),
    db.prepare("DELETE FROM daily WHERE day < ?1").bind(utcDay(now - 86400)),
    db.prepare("DELETE FROM counts WHERE k LIKE 'clean:%' AND k < ?1").bind("clean:" + utcDay(now - 86400)),
  ]);
}

// Create the tables on first use, then run the request again.
async function withTables(db, fn) {
  try { return await fn(); }
  catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    await db.batch(SCHEMA.map((s) => db.prepare(s)));
    return await fn();
  }
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: "The visitor counter has no database yet (bind a D1 database as DB)." }, 503);
  try { return json(await withTables(env.DB, () => read(env.DB, Math.floor(Date.now() / 1000)))); }
  catch (e) { return json({ error: "Database error" }, 500); }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "The visitor counter has no database yet (bind a D1 database as DB)." }, 503);
  const url = new URL(request.url), origin = request.headers.get("origin");
  // Only the site's own pages may count visits (blocks other websites from inflating the numbers).
  let sameSite = true;
  if (origin) { try { sameSite = new URL(origin).host === url.host; } catch { sameSite = false; } }
  if (!sameSite) return json({ error: "Forbidden" }, 403);
  let id = "";
  try { id = String((await request.json()).id || ""); } catch { /* not JSON */ }
  if (!/^[0-9a-f]{32}$/.test(id)) return json({ error: "Bad request" }, 400);
  const now = Math.floor(Date.now() / 1000), db = env.DB;
  try {
    return json(await withTables(db, async () => {
      if (!BOT.test(request.headers.get("user-agent") || "")) await record(db, id, now);
      // Exactly one request per UTC day wins the right to clean up: the first to insert that day's marker row
      // (a unique key, so two simultaneous first visits cannot both win or both miss it).
      const mark = await db.prepare("INSERT OR IGNORE INTO counts (k, n) VALUES (?1, 0)").bind("clean:" + utcDay(now)).run();
      if (mark.meta.changes > 0) {
        try { await cleanup(db, now); }
        catch { try { await db.prepare("DELETE FROM counts WHERE k = ?1").bind("clean:" + utcDay(now)).run(); } catch { /* tomorrow's cleanup covers it */ } }
      }
      return read(db, now);
    }));
  } catch (e) { return json({ error: "Database error" }, 500); }
}
