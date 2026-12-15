// Backup & sync for birth profiles and saved readings, with no account: a private link (the data travels in the part of
// the address after "#", which browsers never send to a server) or a JSON file. Everything stays in the visitor's hands.
import { esc, $, store, profiles, toast, TC, setCalendar } from "./ui.js";

const VERSION = 1;
const zoneOk = (z) => { if (typeof z !== "string" || !z || z.length > 64) return false; try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch { return false; } };
const num = (v, lo, hi) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : null);
const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");

function cleanProfile(p) {
  if (!p || typeof p !== "object" || typeof p.id !== "string" || !/^[\w-]{1,40}$/.test(p.id)) return null;
  if (typeof p.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(p.date) || p.date < "1901-01-01" || p.date > "2099-12-31") return null;
  return {
    id: p.id, name: str(p.name, 80), gender: p.gender === "female" ? "female" : "male", date: p.date,
    time: typeof p.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) ? p.time : "",
    place: str(p.place, 80), lat: num(p.lat, -90, 90), lon: num(p.lon, -180, 180), zone: zoneOk(p.zone) ? p.zone : null,
    tz: num(p.tz, -12, 14), tzMode: p.tzMode === "manual" ? "manual" : "auto", zoneUsed: zoneOk(p.zoneUsed) ? p.zoneUsed : null,
    tzFold: p.tzFold === 0 || p.tzFold === 1 ? p.tzFold : null,
  };
}
// Saved answers: only short strings are kept here; the palm and face pages check each answer against their own
// steps when they read it (this file is also in the light calendar bundle, which has no reading data).
const answers = (a) => { const o = {}; if (a && typeof a === "object") for (const [k, v] of Object.entries(a).slice(0, 40)) if (/^[\w-]{1,30}$/.test(k) && typeof v === "string" && v.length <= 80) o[k] = v; return o; };
const cleanPalm = (o) => (o && typeof o === "object" ? { hand: o.hand === "non" ? "non" : "dom", dom: answers(o.dom), non: answers(o.non) } : null);
const cleanFace = (o) => (o && typeof o === "object" ? { a: answers(o.a), sex: o.sex === "female" || o.sex === "male" ? o.sex : "", birth: typeof o.birth === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.birth) ? o.birth : "" } : null);
/** Everything worth carrying to another device. */
function snapshot() {
  const d = { v: VERSION, profiles: profiles(), active: store.get("active", null) };
  for (const k of ["palm2", "face2", "num", "calendar"]) { const v = store.get(k, null); if (v != null) d[k] = v; }
  return d;
}
/** Checks a backup and keeps only valid parts. Returns null when nothing usable is left. */
function clean(d) {
  if (!d || typeof d !== "object" || d.v !== VERSION) return null;
  const ps = Array.isArray(d.profiles) ? d.profiles.slice(0, 50).map(cleanProfile).filter(Boolean) : [];
  const out = { profiles: ps };
  if (typeof d.active === "string" && ps.some((p) => p.id === d.active)) out.active = d.active;
  const palm = cleanPalm(d.palm2); if (palm && (Object.keys(palm.dom).length || Object.keys(palm.non).length)) out.palm2 = palm;
  const face = cleanFace(d.face2); if (face && (Object.keys(face.a).length || face.birth)) out.face2 = face;
  if (d.num && typeof d.num === "object" && typeof d.num.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.num.date)) out.num = { name: str(d.num.name, 120), date: d.num.date };
  if (["CN", "VN", "KR"].includes(d.calendar)) out.calendar = d.calendar;
  return ps.length || out.palm2 || out.face2 || out.num ? out : null;
}
function apply(d) {
  const ps = profiles();
  for (const p of d.profiles) { const i = ps.findIndex((x) => x.id === p.id); if (i >= 0) ps[i] = p; else ps.push(p); }
  store.set("profiles", ps);
  if (d.active) store.set("active", d.active); else if (!store.get("active", null) && ps[0]) store.set("active", ps[0].id);
  for (const k of ["palm2", "face2", "num"]) if (d[k]) store.set(k, d[k]);
  if (d.calendar) setCalendar(d.calendar);
}
const b64enc = (s) => { const b = new TextEncoder().encode(s); let t = ""; for (const x of b) t += String.fromCharCode(x); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const b64dec = (s) => { const t = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return new TextDecoder().decode(Uint8Array.from(t, (c) => c.charCodeAt(0))); };
const linkFor = (d) => `${location.origin}${TC ? TC.base + "profile/" : location.pathname}#import=${b64enc(JSON.stringify(d))}`;
const what = (d) => {
  const parts = [];
  if (d.profiles.length) parts.push(`${d.profiles.length} birth profile${d.profiles.length > 1 ? "s" : ""} (${d.profiles.map((p) => esc(p.name || "Unnamed")).join(", ")})`);
  if (d.palm2) parts.push("your palm reading answers");
  if (d.face2) parts.push("your face map answers");
  if (d.num) parts.push("your numerology name and date");
  return parts.join(", ");
};
/** A backup waiting in the address (#import=…), cleaned, or null. */
function pending() {
  const m = typeof location !== "undefined" && location.hash.match(/^#import=([\w-]+)$/);
  if (!m) return null;
  try { return clean(JSON.parse(b64dec(m[1]))) || { bad: true }; } catch { return { bad: true }; }
}
const dropHash = () => history.replaceState(null, "", location.pathname + location.search);

/** The import notice shown above the profile list when the page was opened from a sync link. */
export function importNotice() {
  const d = pending(); if (!d) return "";
  if (d.bad) return `<div class="card warn" id="sy-imp"><p>This sync link is damaged or incomplete, so nothing can be imported. Copy the whole link again from the other device.</p><button type="button" class="btn ghost" data-sy="dismiss">Dismiss</button></div>`;
  return `<div class="card sy-imp" id="sy-imp"><h2 class="h3">Import from a sync link</h2><p>This link holds ${what(d)}.</p><p class="small muted">Importing adds them to this browser. A profile that is already here (same profile, saved earlier from this link or file) is updated; your other profiles are kept.</p>
    <p class="gr-btns"><button type="button" class="btn" data-sy="import">Import</button><button type="button" class="btn ghost" data-sy="dismiss">Don't import</button></p></div>`;
}
/** The "Backup & sync" card for the profile page. */
export function syncPanel() {
  return `<details class="card sy" id="sy"><summary><b>Back up or move to another device</b></summary>
    <p class="small">There is no account. To use your profiles and saved readings on your phone or another browser, copy a private sync link and open it there, or save a backup file.</p>
    <p class="gr-btns"><button type="button" class="btn" data-sy="link">Copy sync link</button><button type="button" class="btn ghost" data-sy="save">Download backup file</button><label class="btn ghost sy-file">Restore from file<input type="file" accept="application/json,.json" data-sy="file" hidden></label></p>
    <p class="small muted">The link holds your birth details itself, after the “#” in the address, which browsers never send to any server, including ours. Anyone you give it to can see those details, so send it only to yourself.</p>
    <p class="warn small" id="sy-err" hidden role="alert"></p></details>`;
}
export function mountSync(root, redraw) {
  const err = (t) => { const e = $("#sy-err", root); if (e) { e.textContent = t; e.hidden = !t; } };
  // Handlers are assigned (not added) so a redraw of the same container never doubles them.
  root.querySelectorAll("button[data-sy]").forEach((b) => b.onclick = async () => {
    const k = b.dataset.sy;
    if (k === "dismiss") { dropHash(); redraw(); }
    else if (k === "import") { const d = pending(); if (d && !d.bad) { apply(d); dropHash(); toast("Imported. Your profiles and readings are on this device now."); redraw(); } }
    else if (k === "link") {
      const d = snapshot(); if (!d.profiles.length) { err("Add a birth profile first; there is nothing to sync yet."); return; }
      err(""); const url = linkFor(d);
      try { await navigator.clipboard.writeText(url); toast("Sync link copied. Open it on your other device."); }
      catch { window.prompt("Copy this sync link and open it on your other device:", url); }
    } else if (k === "save") {
      const blob = new Blob([JSON.stringify(snapshot(), null, 1)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `lucky-almanac-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  });
  const inp = root.querySelector('input[data-sy="file"]');
  if (inp) inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return; inp.value = "";
    if (f.size > 500000) { err("This file is too large to be a Lucky Almanac backup."); return; }
    let d; try { d = clean(JSON.parse(await f.text())); } catch { d = null; }
    if (!d) { err("This file is not a Lucky Almanac backup, or it is damaged."); return; }
    apply(d); err(""); toast("Backup restored."); redraw();
  };
}
