// IndexNow: tells Bing (and the other IndexNow search engines: Yandex, Seznam, Naver, Yep) which pages are new or
// changed, so they are crawled within hours instead of days. Google does not use IndexNow; it reads the sitemap.
//
// How it works: the site publishes a key file at https://luckyalmanac.com/<key>.txt (written by generate.mjs from
// "indexNowKey" in site.config.json). This script reads the LIVE sitemaps, picks the URLs to send and POSTs them to
// https://api.indexnow.org/indexnow. Search engines fetch the key file to check that the list really comes from us.
//
// Run by GitHub Actions (.github/workflows/cloudflare-rebuild.yml after the daily rebuild, and
// .github/workflows/indexnow.yml after a push to main). By hand:
//   node scripts/indexnow.mjs --dry-run                  show what "recent" would send, send nothing
//   node scripts/indexnow.mjs recent                     pages whose sitemap <lastmod> is in the last 36 hours, plus the home page and /blog/
//   node scripts/indexnow.mjs all                        every URL in the sitemaps, in batches of 10,000 (do this rarely: once after setup)
//   node scripts/indexnow.mjs urls /blog/x/ /about/      only these pages
// Options:
//   --hours 48                 the "recent" window (default 36)
//   --files a.md b.md          also send the articles of these changed content/posts/*.md files
//   --commit <sha>             first wait (up to 25 minutes) until the live /build.txt shows this commit
//   --after <ISO time>         first wait (up to 25 minutes) until the live /build.txt was built after this time
// The script never fails a workflow because a search engine is slow or refuses: it prints a warning instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
const SITE = String(cfg.siteUrl || "").replace(/\/+$/, "");
const KEY = String(cfg.indexNowKey || "");
const HOST = new URL(SITE).host;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH = 10000;
const UA = "LuckyAlmanac-IndexNow/1.0";

// ---------- Arguments ----------
const argv = process.argv.slice(2);
const opt = { mode: "recent", hours: 36, dry: false, files: [], urls: [], commit: "", after: "" };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--dry-run") opt.dry = true;
  else if (a === "--hours") opt.hours = Number(argv[++i]);
  else if (a === "--commit") opt.commit = argv[++i] || "";
  else if (a === "--after") opt.after = argv[++i] || "";
  else if (a === "--files") { while (argv[i + 1] && !argv[i + 1].startsWith("--")) opt.files.push(argv[++i]); }
  else if (["recent", "all", "urls"].includes(a)) opt.mode = a;
  else if (opt.mode === "urls") opt.urls.push(a);
  else { console.error(`Unknown argument: ${a}`); process.exit(2); }
}
if (!(opt.hours > 0)) { console.error("--hours needs a positive number"); process.exit(2); }

const warn = (title, msg) => console.log(process.env.GITHUB_ACTIONS ? `::warning title=${title}::${msg}` : `WARNING (${title}): ${msg}`);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, tries = 3) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(30000) });
      return { status: r.status, text: r.ok ? await r.text() : "" };
    } catch (e) {
      if (n >= tries) return { status: 0, text: "", error: String(e && e.message || e) };
      await wait(5000 * n);
    }
  }
}

// ---------- Wait for the deployment ----------
async function waitForBuild() {
  if (!opt.commit && !opt.after) return true;
  const after = opt.after ? Date.parse(opt.after) : 0;
  const until = Date.now() + 25 * 60e3;
  for (let n = 0; Date.now() < until; n++) {
    const r = await get(`${SITE}/build.txt?t=${Date.now()}`, 1);
    const built = Date.parse((r.text.match(/^Built: (.+)$/m) || [])[1] || "");
    const commit = ((r.text.match(/^Commit: (.+)$/m) || [])[1] || "").trim();
    const ok = opt.commit ? commit === opt.commit : built > after;
    if (ok) { console.log(`The new build is online (built ${new Date(built).toISOString()}, commit ${commit.slice(0, 7)}).`); return true; }
    if (n % 4 === 0) console.log(`Waiting for Cloudflare to finish the build… (live build: ${isNaN(built) ? "unknown" : new Date(built).toISOString()}, commit ${commit.slice(0, 7) || "?"})`);
    await wait(30000);
  }
  return false;
}

// ---------- Read the live sitemaps ----------
async function sitemapUrls() {
  const idx = await get(`${SITE}/sitemap.xml`);
  if (!idx.text) throw new Error(`could not read ${SITE}/sitemap.xml (HTTP ${idx.status}${idx.error ? ", " + idx.error : ""})`);
  const files = [...idx.text.matchAll(/<sitemap><loc>([^<]+)<\/loc>/g)].map((m) => unesc(m[1]));
  const out = [];
  for (const f of files) {
    const r = await get(f);
    if (!r.text) throw new Error(`could not read ${f} (HTTP ${r.status})`);
    for (const m of r.text.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)) out.push({ loc: unesc(m[1]), lastmod: m[2] || "" });
  }
  return out;
}
const unesc = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

// content/posts/<file>.md → the article's address, from its "slug:" line (drafts and missing files are skipped).
function postUrl(file) {
  const f = path.isAbsolute(file) ? file : path.join(ROOT, file);
  if (!/content[\\/]posts[\\/].+\.md$/.test(f) || !fs.existsSync(f)) return null;
  const head = (fs.readFileSync(f, "utf8").match(/^---\n([\s\S]*?)\n---/) || [])[1] || "";
  if (/^draft:\s*"?true"?\s*$/m.test(head)) return null;
  const slug = (head.match(/^slug:\s*"?([a-z0-9-]+)"?\s*$/m) || [])[1];
  return slug ? `${SITE}/blog/${slug}/` : null;
}
function toAbs(u) {
  if (/^https?:\/\//.test(u)) return u;
  return SITE + "/" + u.replace(/^\/+/, "");
}

async function main() {
  if (!/^[a-zA-Z0-9-]{8,128}$/.test(KEY)) { warn("IndexNow not set up", 'site.config.json has no valid "indexNowKey", so nothing was sent.'); return; }
  if (!(await waitForBuild())) { warn("IndexNow skipped", "No new build appeared on the live site within 25 minutes (the Cloudflare build may have failed or been skipped), so nothing was sent."); return; }

  // The key file must be online, or every search engine rejects the list (HTTP 403).
  const k = await get(`${SITE}/${KEY}.txt?t=${Date.now()}`);
  if (k.text.trim() !== KEY) { warn("IndexNow key file missing", `${SITE}/${KEY}.txt does not answer with the key (HTTP ${k.status}).${opt.dry ? "" : " Nothing was sent."}`); if (!opt.dry) return; }

  let list = [];
  const live = await sitemapUrls();
  const liveSet = new Set(live.map((x) => x.loc));
  if (opt.mode === "all") list = live.map((x) => x.loc);
  else if (opt.mode === "urls") list = opt.urls.map(toAbs);
  else {
    const since = Date.now() - opt.hours * 3600e3;
    list = [`${SITE}/`, `${SITE}/blog/`, ...live.filter((x) => x.lastmod && Date.parse(x.lastmod) >= since && Date.parse(x.lastmod) <= Date.now() + 3600e3).map((x) => x.loc)];
  }
  list.push(...opt.files.map(postUrl).filter(Boolean));
  // Only this site's pages that are in the sitemap (so noindex pages, scheduled posts and typos are never sent).
  const skipped = [];
  list = [...new Set(list)].filter((u) => { const ok = u.startsWith(SITE + "/") && liveSet.has(u); if (!ok) skipped.push(u); return ok; });
  if (skipped.length) console.log(`Not sent (not in the live sitemap): ${skipped.slice(0, 10).join(", ")}${skipped.length > 10 ? ` and ${skipped.length - 10} more` : ""}`);
  if (!list.length) { console.log("Nothing new to send."); return; }

  console.log(`${opt.dry ? "Would send" : "Sending"} ${list.length} URL(s) to IndexNow (${opt.mode}):`);
  for (const u of list.slice(0, 25)) console.log("  " + u);
  if (list.length > 25) console.log(`  … and ${list.length - 25} more`);
  if (opt.dry) return;

  let sent = 0;
  for (let i = 0; i < list.length; i += BATCH) {
    const urlList = list.slice(i, i + BATCH);
    const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList });
    let res = null, err = "";
    for (let n = 1; n <= 3 && !res; n++) {
      try { res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": UA }, body, signal: AbortSignal.timeout(60000) }); }
      catch (e) { err = String(e && e.message || e); await wait(10000 * n); }
    }
    if (!res) { warn("IndexNow unreachable", `Could not reach ${ENDPOINT}: ${err}`); return; }
    const text = (await res.text().catch(() => "")).slice(0, 300);
    // 200 = received; 202 = received, key check still pending. Anything else is explained by the IndexNow docs.
    const why = { 400: "bad request", 403: "the key was not accepted (is the key file online?)", 422: "the URLs do not belong to this host or the key does not match", 429: "too many requests; try again later" }[res.status] || "";
    if (res.status === 200 || res.status === 202) { sent += urlList.length; console.log(`Batch ${i / BATCH + 1}: HTTP ${res.status}, ${urlList.length} URL(s) accepted.`); }
    else { warn("IndexNow refused", `Batch ${i / BATCH + 1}: HTTP ${res.status}${why ? " (" + why + ")" : ""}. ${text}`); return; }
    if (i + BATCH < list.length) await wait(5000);
  }
  console.log(`Done: ${sent} URL(s) sent to IndexNow.`);
}

main().catch((e) => { warn("IndexNow error", String(e && e.message || e)); });
