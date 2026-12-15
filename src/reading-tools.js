// Palm reading and Chinese face reading: a guided reading built from the visitor's own answers, plus the
// original tap-to-explore diagrams. Everything runs in the browser and is saved on this device only.
import { PALM_LINES, MOUNTS, FACE_ZONES } from "./data/reading.js";
import { HAND_SHAPES, THUMBS, THUMB_JOINTS, LINE_DEEP, LINE_ORDER, LINE_QUESTIONS, MOUNT_DEEP, PALM_COMBOS, PALM_THEMES,
  FACE_ELEMENTS, FACE_ZONE_LONGEST, FACE_FEATURES, FACE_BAZI, AGE_MAP, AGE_REGIONS } from "./data/reading-guided.js";
import { ELEMENTS, GENERATES, CONTROLS } from "./data/bazi.js";
import { esc, $, $$, store, toast, activeProfile, tzOf, TC } from "./ui.js";
import { todayIso } from "./core.js";
import { agesOn } from "./lunar-age.js";
import { castBaZiTz } from "./bazi-tz.js";
import { shareBtn } from "./share.js";

// ---------- Palm reading ----------
const LINE_PATHS = {
  "heart-line": "M 238 214 C 205 200 150 196 98 210", "head-line": "M 80 240 C 120 250 172 256 226 284",
  "life-line": "M 82 240 C 66 285 78 335 122 370", "fate-line": "M 152 372 C 150 320 146 262 136 200",
  "sun-line": "M 188 336 C 185 288 182 246 178 204", "health-line": "M 122 356 C 162 318 200 282 224 232",
};
const MOUNT_POS = { "mount-jupiter": [87, 192, 15], "mount-saturn": [132, 186, 13], "mount-apollo": [177, 190, 13], "mount-mercury": [220, 202, 13], "mount-venus": [98, 318, 30], "mount-moon": [210, 332, 28], "mount-mars": [228, 252, 12] };
function palmExplorer() {
  const svg = `<svg viewBox="0 0 300 400" class="palm" role="img" aria-label="Diagram of a palm">
    <g class="skin"><rect x="66" y="52" width="40" height="150" rx="20"/><rect x="111" y="26" width="42" height="170" rx="21"/><rect x="158" y="42" width="40" height="156" rx="20"/><rect x="203" y="92" width="36" height="112" rx="18"/>
    <rect x="34" y="200" width="46" height="130" rx="23" transform="rotate(-32 80 330)"/><path d="M 62 190 Q 60 170 90 172 L 220 178 Q 246 180 246 210 L 244 300 Q 240 390 160 392 Q 80 392 66 320 Z"/></g>
    ${Object.entries(MOUNT_POS).map(([k, [x, y, r]]) => `<circle cx="${x}" cy="${y}" r="${r}" class="mount" data-k="${k}"><title>${MOUNTS[k].name}</title></circle>`).join("")}
    ${Object.entries(LINE_PATHS).map(([k, d]) => `<path d="${d}" class="pline-hit" data-k="${k}"/><path d="${d}" class="pline" data-k="${k}"><title>${PALM_LINES[k].name}</title></path>`).join("")}
  </svg>`;
  const html = `<p class="muted">Tap a line or a mount on the diagram, then pick the description that looks most like your hand. Palm readers usually read the dominant hand.</p>
    <div class="two palm-wrap"><div class="card center">${svg}</div><div class="card" id="palm-d" aria-live="polite"><p class="muted">Choose a line or a mount.</p>
      <h2 class="h4">Main lines</h2><div class="chips">${Object.entries(PALM_LINES).map(([k, v]) => `<button class="chip" data-k="${k}">${v.name.split(" (")[0]}</button>`).join("")}</div>
      <h2 class="h4">Mounts</h2><div class="chips">${Object.entries(MOUNTS).map(([k, v]) => `<button class="chip" data-k="${k}">${v.name.split(" (")[0]}</button>`).join("")}</div></div></div>`;
  return { html, mount(root) {
    const show = (k) => {
      $$(".pline,.mount", root).forEach((e) => e.classList.toggle("on", e.dataset.k === k));
      const d = $("#palm-d", root);
      if (PALM_LINES[k]) { const L = PALM_LINES[k];
        d.innerHTML = `<h2 class="h3">${L.name}</h2><p class="muted small">${L.where}</p><p>${L.text}</p><h3 class="h4">What does yours look like?</h3><div class="chips">${Object.keys(L.forms).map((x) => `<button class="chip" data-v="${esc(x)}">${x}</button>`).join("")}</div><div id="palm-r"></div><p><a href="#palm" class="small" id="palm-back">← Choose another line</a></p>`;
        $$("[data-v]", d).forEach((b) => b.onclick = () => { $$("[data-v]", d).forEach((x) => x.classList.toggle("on", x === b)); $("#palm-r", d).innerHTML = `<div class="result">${L.forms[b.dataset.v]}</div>`; });
      } else { const G = MOUNTS[k]; d.innerHTML = `<h2 class="h3">${G.name}</h2><p class="muted small">${G.where}</p><p>${G.text}</p><p class="small">A full, rosy mount is read as a strong quality; a flat one as average; an overly high one as excess.</p><p><a href="#palm" class="small" id="palm-back">← Choose another</a></p>`; }
      const back = $("#palm-back", d); if (back) back.onclick = (e) => { e.preventDefault(); window.dispatchEvent(new HashChangeEvent("hashchange")); };
    };
    $$("[data-k]", root).forEach((e) => e.addEventListener("click", () => show(e.dataset.k)));
  } };
}

// ---------- Face reading ----------
const FACE_SHAPES = {
  "career": [["e", 150, 108, 30, 16]], "seal-hall": [["e", 150, 150, 11, 11]], "parents": [["e", 108, 98, 15, 13], ["e", 192, 98, 15, 13]],
  "travel": [["e", 64, 140, 13, 18], ["e", 236, 140, 13, 18]], "siblings": [["e", 108, 148, 24, 7], ["e", 192, 148, 24, 7]],
  "property": [["e", 108, 162, 17, 4.5], ["e", 192, 162, 17, 4.5]], "spouse": [["e", 78, 170, 7, 8], ["e", 222, 170, 7, 8]],
  "children": [["e", 108, 186, 16, 5], ["e", 192, 186, 16, 5]], "health": [["e", 150, 176, 7, 11]], "wealth": [["e", 150, 224, 18, 11]],
  "cheekbones": [["e", 86, 212, 16, 14], ["e", 214, 212, 16, 14]], "philtrum": [["e", 150, 247, 6, 8]], "mouth": [["e", 150, 270, 27, 10]],
  "servants": [["e", 106, 306, 15, 13], ["e", 194, 306, 15, 13]], "ears": [["e", 40, 190, 13, 30], ["e", 260, 190, 13, 30]],
};
const chipName = (v) => v.name.split(" (")[0].replace(/ palace.*$/, "").replace(/ – .*$/, "");
function faceExplorer() {
  const zones = (mode) => mode === "three" ?
    `<clipPath id="fc"><ellipse cx="150" cy="195" rx="104" ry="140"/></clipPath><g clip-path="url(#fc)"><rect x="40" y="55" width="220" height="92" class="zone z1" data-k="upper-zone"/><rect x="40" y="147" width="220" height="86" class="zone z2" data-k="middle-zone"/><rect x="40" y="233" width="220" height="110" class="zone z3" data-k="lower-zone"/></g>`
    : Object.entries(FACE_SHAPES).map(([k, sh]) => sh.map(([, x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="zone" data-k="${k}"><title>${FACE_ZONES[k].name}</title></ellipse>`).join("")).join("");
  const face = (mode) => `<svg viewBox="0 0 300 360" class="face" role="img" aria-label="Diagram of a face">
    <ellipse cx="40" cy="190" rx="13" ry="30" class="skin"/><ellipse cx="260" cy="190" rx="13" ry="30" class="skin"/>
    <ellipse cx="150" cy="195" rx="104" ry="140" class="skin"/><path d="M 52 140 Q 60 50 150 48 Q 240 50 248 140 Q 230 80 150 78 Q 70 80 52 140 Z" class="hair"/>
    <path d="M 86 150 Q 108 140 132 148" class="feat"/><path d="M 168 148 Q 192 140 214 150" class="feat"/>
    <ellipse cx="108" cy="172" rx="15" ry="6" class="eye"/><ellipse cx="192" cy="172" rx="15" ry="6" class="eye"/><circle cx="108" cy="172" r="3.5" class="pupil"/><circle cx="192" cy="172" r="3.5" class="pupil"/>
    <path d="M 146 160 L 141 222 Q 150 232 159 222 L 154 160" class="feat thin"/><path d="M 126 270 Q 150 282 174 270" class="feat"/><path d="M 126 270 Q 150 264 174 270" class="feat thin"/>
    ${zones(mode)}</svg>`;
  const html = `<p class="muted">Tap an area of the diagram to see its traditional name and how the classical texts read it. No photos are used and no face is ever scored.</p>
    <div class="tabs" id="fc-tabs"><button data-m="palaces" class="on">Twelve palaces & features</button><button data-m="three">Three zones</button></div>
    <div class="two"><div class="card center" id="fc-svg">${face("palaces")}</div><div class="card" id="fc-d" aria-live="polite"><p class="muted">Choose an area of the face.</p>
      <div class="chips">${Object.entries(FACE_ZONES).map(([k, v]) => `<button class="chip" data-k="${k}">${chipName(v)}</button>`).join("")}</div></div></div>`;
  return { html, mount(root) {
    const show = (k) => { const z = FACE_ZONES[k]; $$(".zone", root).forEach((e) => e.classList.toggle("on", e.dataset.k === k));
      $("#fc-d", root).innerHTML = `<div class="muted small">${z.group}</div><h3>${z.name}</h3><p>${z.text}</p><div class="chips">${Object.entries(FACE_ZONES).filter(([, v]) => v.group === z.group).map(([kk, v]) => `<button class="chip ${kk === k ? "on" : ""}" data-k="${kk}">${chipName(v)}</button>`).join("")}</div>`; bind(); };
    const bind = () => $$("[data-k]", root).forEach((e) => e.onclick = () => {
      const k = e.dataset.k, mode = FACE_ZONES[k].group === "Three zones" ? "three" : "palaces";
      if (!$(`#fc-svg .zone[data-k="${k}"]`, root)) { $("#fc-svg", root).innerHTML = face(mode); $$("#fc-tabs button", root).forEach((b) => b.classList.toggle("on", b.dataset.m === mode)); }
      show(k);
    });
    $$("#fc-tabs button", root).forEach((b) => b.onclick = () => { $$("#fc-tabs button", root).forEach((x) => x.classList.toggle("on", x === b)); $("#fc-svg", root).innerHTML = face(b.dataset.m); bind(); });
    bind();
  } };
}

// ---------- Shared: guided step-by-step questions ----------
// A step is { id, title, help, opts: [[value, label, hint, iconSvg]] }. Answers are saved after every click.
function stepper(root, { steps, get, set, onDone, label }) {
  let i = 0, editing = false;
  const firstOpen = () => { const a = get(); const k = steps.findIndex((s) => a[s.id] == null); return k < 0 ? steps.length : k; };
  const draw = () => {
    const a = get(), done = steps.filter((s) => a[s.id] != null).length;
    if (i >= steps.length) { onDone(); return; }
    const s = steps[i];
    root.innerHTML = `<div class="gr-step card">
      <div class="gr-top"><span class="small muted">${label} · Step ${i + 1} of ${steps.length}</span>${done === steps.length ? `<button type="button" class="btn ghost small" data-go="result">See my reading</button>` : ""}</div>
      <div class="gr-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${done}" aria-label="Questions answered"><i style="width:${(done / steps.length) * 100}%"></i></div>
      <h2 class="h3" tabindex="-1">${s.title}</h2>${s.help ? `<p class="small muted">${s.help}</p>` : ""}
      <div class="gr-opts${s.wide ? " wide" : ""}">${s.opts.map(([v, l, h, ic]) => `<button type="button" class="gr-opt${a[s.id] === v ? " on" : ""}" data-v="${esc(v)}" aria-pressed="${a[s.id] === v}">${ic || ""}<b>${l}</b>${h ? `<small>${h}</small>` : ""}</button>`).join("")}</div>
      <div class="gr-nav">${i > 0 ? `<button type="button" class="btn ghost" data-go="back">← Back</button>` : "<span></span>"}${s.skip !== false ? `<button type="button" class="btn ghost" data-go="skip">Not sure, skip</button>` : ""}</div></div>`;
    $$(".gr-opt", root).forEach((b) => b.onclick = () => { set(s.id, b.dataset.v); i = editing ? steps.length : i + 1; if (!editing) i = Math.max(i, Math.min(firstOpen(), steps.length)); editing = false; draw(); focusHead(); });
    $$("[data-go]", root).forEach((b) => b.onclick = () => {
      const g = b.dataset.go;
      if (g === "back") i--; else if (g === "skip") { set(s.id, "?"); i++; } else i = steps.length;
      editing = false; draw(); focusHead();
    });
  };
  const focusHead = () => { const h = $(".gr-step h2", root); if (h) h.focus({ preventScroll: false }); };
  return {
    start() { i = firstOpen(); draw(); },
    edit(id) { i = Math.max(0, steps.findIndex((s) => s.id === id)); editing = true; draw(); focusHead(); },
    restart() { i = 0; editing = false; draw(); focusHead(); },
  };
}
const shown = (v) => v != null && v !== "?";
function copyText(text) {
  const done = () => toast("Copied to the clipboard");
  try { navigator.clipboard.writeText(text).then(done, () => toast("Copy failed: select the text and copy it instead")); } catch { toast("Copy failed: select the text and copy it instead"); }
}
function bars(scores, names) {
  const tot = Object.values(scores).reduce((x, y) => x + y, 0) || 1;
  return `<div class="gr-bars">${Object.entries(names).map(([k, n]) => { const p = Math.round((scores[k] || 0) / tot * 100); return `<div><span>${n}</span><i><b style="width:${p}%"></b></i><em>${p}%</em></div>`; }).join("")}</div>`;
}

// ---------- Palm: drawings ----------
const PALM_SKIN = `<g class="skin"><rect x="66" y="52" width="40" height="150" rx="20"/><rect x="111" y="26" width="42" height="170" rx="21"/><rect x="158" y="42" width="40" height="156" rx="20"/><rect x="203" y="92" width="36" height="112" rx="18"/>
    <rect x="34" y="200" width="46" height="130" rx="23" transform="rotate(-32 80 330)"/><path d="M 62 190 Q 60 170 90 172 L 220 178 Q 246 180 246 210 L 244 300 Q 240 390 160 392 Q 80 392 66 320 Z"/></g>`;
// The shape of each line form, drawn on the same 300 × 400 hand as the diagram.
const FORM_PATHS = {
  "heart-line": { "Ends under the index finger": ["M 238 214 C 200 200 140 196 90 196"], "Ends under the middle finger": ["M 238 214 C 210 204 165 198 132 202"],
    "Long and gently curved": ["M 238 214 C 196 188 128 186 84 214"], "Straight and short": ["M 238 214 L 162 210"],
    "Many small branches": ["M 238 214 C 205 200 150 196 98 210", "M 200 203 l -5 -13", "M 172 199 l -3 -13", "M 144 200 l -1 -13", "M 186 201 l 3 11", "M 120 204 l 2 -12"] },
  "head-line": { "Straight and long": ["M 80 240 C 130 246 190 250 238 256"], "Curving down toward the Mount of Moon": ["M 80 240 C 125 250 175 270 212 322"],
    "Short": ["M 80 240 C 104 246 128 250 150 256"], "Forked at the end": ["M 80 240 C 120 250 160 258 190 268", "M 190 268 L 236 268", "M 190 268 L 226 302"],
    "Wavy or chained": ["M 80 240 Q 95 230 110 244 T 140 250 T 170 258 T 200 266 T 228 282"] },
  "life-line": { "Long, clear and even": ["M 82 240 C 66 285 78 335 122 370"], "Short or faint": ["M 82 240 C 70 268 72 290 80 308"],
    "Broken": ["M 82 240 C 68 275 70 298 76 312", "M 86 324 C 94 346 106 360 122 370"], "With a parallel line (Mars line)": ["M 82 240 C 66 285 78 335 122 370", "M 98 262 C 88 295 96 328 128 354"],
    "Joined to the head line at the start": ["M 82 240 C 66 285 78 335 122 370", "M 82 240 C 120 250 172 256 226 284"] },
  "fate-line": { "Clear and straight to the middle finger": ["M 150 372 L 134 196"], "Starts from the Mount of Moon": ["M 206 352 C 180 310 150 260 136 200"],
    "Starts from the life line": ["M 110 340 C 124 296 134 252 136 200"], "Absent": [], "Broken": ["M 152 372 L 147 302", "M 145 288 L 136 200"] },
  "sun-line": { "Clear and long": ["M 188 336 C 185 288 182 246 178 204"], "Short, near the fingers": ["M 182 252 L 178 204"], "Absent": [] },
  "health-line": { "Absent": [], "Clear and straight": ["M 122 356 L 224 232"], "Wavy": ["M 122 356 Q 150 344 158 318 T 196 284 T 224 232"] },
};
const BASE_PATH = { "heart-line": "M 238 214 C 205 200 150 196 98 210", "head-line": "M 80 240 C 120 250 172 256 226 284", "life-line": "M 82 240 C 66 285 78 335 122 370",
  "fate-line": "M 152 372 C 150 320 146 262 136 200", "sun-line": "M 188 336 C 185 288 182 246 178 204", "health-line": "M 122 356 C 162 318 200 282 224 232" };
const MOUNT_XY = { "mount-jupiter": [87, 192, 15], "mount-saturn": [132, 186, 13], "mount-apollo": [177, 190, 13], "mount-mercury": [220, 202, 13], "mount-venus": [98, 318, 30], "mount-moon": [210, 332, 28], "mount-mars": [228, 252, 12] };
/** A hand with the chosen line forms drawn in; `only` draws a single line (for the option icons). */
function handSvg(a, { only, mount, cls = "", label = "Diagram of a palm" } = {}) {
  const ids = only ? [only] : LINE_ORDER;
  let g = "";
  if (mount) { const [x, y, r] = MOUNT_XY[mount]; g += `<circle cx="${x}" cy="${y}" r="${r + 4}" class="gm-on"/>`; }
  else if (!only) for (const [k, cl] of [[a.top, "gm-on"], [a.low, "gm-low"]]) if (MOUNT_XY[k]) { const [x, y, r] = MOUNT_XY[k]; g += `<circle cx="${x}" cy="${y}" r="${r + 3}" class="${cl}"/>`; }
  for (const id of ids) {
    const f = a[id], paths = shown(f) ? FORM_PATHS[id][f] : null;
    if (!paths || !paths.length) { g += `<path d="${BASE_PATH[id]}" class="gl-ghost"/>`; continue; }
    g += paths.map((d) => `<path d="${d}" class="gl gl-${id}"/>`).join("");
  }
  return `<svg viewBox="0 0 300 400" class="hand ${cls}" role="img" aria-label="${label}">${PALM_SKIN}${g}</svg>`;
}
function shapeIcon(palm, fingers) {
  const pw = 74, ph = palm === "square" ? 74 : 100, fh = fingers === "long" ? 58 : 34, x0 = 23, fw = 15, y0 = 164 - ph;
  return `<svg viewBox="0 0 120 170" class="gi" aria-hidden="true"><g class="skin">${[0, 1, 2, 3].map((k) => `<rect x="${x0 + k * 19}" y="${y0 - fh + (k === 0 || k === 3 ? 8 : 0)}" width="${fw}" height="${fh + 8}" rx="7"/>`).join("")}<rect x="${x0 - 3}" y="${y0}" width="${pw + 6}" height="${ph}" rx="12"/><rect x="${x0 - 18}" y="${y0 + ph * 0.42}" width="16" height="${ph * 0.5}" rx="8" transform="rotate(-20 ${x0 - 10} ${y0 + ph})"/></g></svg>`;
}

// ---------- Palm: the reading ----------
const palmSteps = () => [
  { id: "shape", short: "Hand shape", title: "What shape is your hand?", wide: true,
    help: "Measure your palm from the wrist crease to the base of the fingers, and across at its widest. About equal means a square palm; clearly longer than wide means a long palm. Fingers are long when the middle finger is nearly as long as the palm.",
    opts: Object.entries(HAND_SHAPES).map(([k, h]) => [k, h.name, `${h.palm === "square" ? "Square" : "Long"} palm, ${h.fingers} fingers`, shapeIcon(h.palm, h.fingers)]) },
  { id: "thumb", short: "Thumb length", title: "How long is your thumb?", help: "Hold your thumb against the side of your hand and see where its tip reaches on the index finger.",
    opts: Object.entries(THUMBS).map(([k, t]) => [k, t.label, t.hint]) },
  { id: "joint", short: "Thumb joint", title: "Does the top joint of your thumb bend back?", help: "Press gently on the tip of your thumb.",
    opts: Object.entries(THUMB_JOINTS).map(([k, t]) => [k, t.label, ""]) },
  ...LINE_ORDER.map((id) => ({ id, title: PALM_LINES[id].name, help: LINE_QUESTIONS[id], wide: true,
    opts: Object.keys(PALM_LINES[id].forms).map((f) => [f, f, "", handSvg({ [id]: f }, { only: id, cls: "gi", label: "" })]) })),
  { id: "top", short: "Fullest mount", title: "Which mount is the fullest?", help: "Mounts are the fleshy pads below the fingers and around the palm. Press gently: which feels fullest and firmest?",
    opts: [...Object.entries(MOUNTS).map(([k, m]) => [k, m.name.replace(/ \(.*\)/, ""), MOUNT_DEEP[k].strong.split(":")[0], handSvg({}, { mount: k, cls: "gi", label: "" })]), ["none", "None stands out", "They all feel about the same"]] },
  { id: "low", short: "Flattest mount", title: "Which mount is the flattest?", help: "Choose the area that feels flattest or thinnest.",
    opts: [...Object.entries(MOUNTS).map(([k, m]) => [k, m.name.replace(/ \(.*\)/, ""), "", handSvg({}, { mount: k, cls: "gi", label: "" })]), ["none", "None stands out", ""]] },
];
function palmScores(a) {
  const s = { mind: 0, heart: 0, drive: 0, intuition: 0 }, add = (w) => w && Object.entries(w).forEach(([k, v]) => s[k] += v);
  if (HAND_SHAPES[a.shape]) add(HAND_SHAPES[a.shape].w); if (THUMBS[a.thumb]) add(THUMBS[a.thumb].w); if (THUMB_JOINTS[a.joint]) add(THUMB_JOINTS[a.joint].w);
  for (const id of LINE_ORDER) if (shown(a[id]) && LINE_DEEP[id][a[id]]) add(LINE_DEEP[id][a[id]][1]);
  if (MOUNT_DEEP[a.top]) add(MOUNT_DEEP[a.top].w);
  return s;
}
function palmReport(a, other) {
  const H = HAND_SHAPES[a.shape], sc = palmScores(a), lead = Object.entries(sc).sort((x, y) => y[1] - x[1])[0][0];
  const line = (id) => shown(a[id]) ? `<li><b>${PALM_LINES[id].name}: ${a[id].toLowerCase()}.</b> ${LINE_DEEP[id][a[id]][0]}</li>` : "";
  const combos = PALM_COMBOS.filter(([t]) => t(a)).map(([, txt]) => `<li>${txt}</li>`);
  const sect = (title, items) => items.filter(Boolean).length ? `<div class="card"><h3>${title}</h3><ul class="gr-list">${items.filter(Boolean).join("")}</ul></div>` : "";
  const mountLi = (k, strong) => MOUNT_DEEP[k] ? `<li><b>${MOUNTS[k].name}, ${strong ? "fullest" : "flattest"}.</b> ${MOUNT_DEEP[k][strong ? "strong" : "weak"]}</li>` : "";
  return `<div class="card gr-hero"><div class="gr-hero-img">${handSvg(a, { label: "Your palm with the lines you chose" })}</div><div>
      <p class="small muted">Your reading · ${st().hand === "non" ? "other hand (inborn tendencies)" : "dominant hand (the life you are building)"}</p>
      <h2 class="gr-title">${H ? H.name : "Your hand"}${H ? `: ${H.short}` : ""}</h2>
      ${H ? `<p>${H.text}</p><p class="small"><b>Strengths:</b> ${H.strengths}. <b>Watch for:</b> ${H.watch}.</p>` : `<p class="muted">Add your hand shape for the main reading.</p>`}
      <h3 class="h4">Emphasis in your hand</h3>${bars(sc, PALM_THEMES)}<p class="small muted">Your hand leans most toward <b>${PALM_THEMES[lead].toLowerCase()}</b>.</p></div></div>
    ${combos.length ? `<div class="card gr-combos"><h3>How your lines work together</h3><ul class="gr-list">${combos.join("")}</ul></div>` : ""}
    <div class="two">${sect("Mind and willpower", [line("head-line"), THUMBS[a.thumb] && `<li><b>${THUMBS[a.thumb].label} thumb.</b> ${THUMBS[a.thumb].text}</li>`, THUMB_JOINTS[a.joint] && `<li><b>Thumb joint: ${THUMB_JOINTS[a.joint].label.toLowerCase()}.</b> ${THUMB_JOINTS[a.joint].text}</li>`])}
    ${sect("Heart and relationships", [line("heart-line"), a.top === "mount-venus" && mountLi("mount-venus", true)])}</div>
    <div class="two">${sect("Vitality and change", [line("life-line"), line("health-line")])}
    ${sect("Work and purpose", [line("fate-line"), line("sun-line")])}</div>
    ${sect("Mounts", [a.top !== "mount-venus" && mountLi(a.top, true), mountLi(a.low, false)])}
    ${other ? compareHands(a, other) : `<p class="note small">Tip: read your other hand too. Palmists compare the two hands: the non-dominant one for what you were born with, the dominant one for what you have made of it.</p>`}`;
}
function compareHands(a, b) {
  const dom = st().hand === "non" ? b : a, non = st().hand === "non" ? a : b;
  const rows = [["Hand shape", (x) => HAND_SHAPES[x.shape]?.name], ...LINE_ORDER.map((id) => [PALM_LINES[id].name, (x) => shown(x[id]) ? x[id] : ""]), ["Fullest mount", (x) => MOUNTS[x.top]?.name.replace(/ \(.*\)/, "")]];
  const diff = rows.filter(([, f]) => f(dom) && f(non) && f(dom) !== f(non));
  return `<div class="card"><h3>Your two hands compared</h3><p class="small">${diff.length ? `Palmists read differences between the hands as change: the dominant hand shows what you have developed, the other what you were born with.` : `Your two hands agree on every point you answered: read as a life that follows its inborn nature.`}</p>
    ${diff.length ? `<div class="tscroll"><table class="tbl"><tr><th>Feature</th><th>Born with (other hand)</th><th>Developed (dominant hand)</th></tr>${diff.map(([n, f]) => `<tr><td>${n}</td><td>${esc(f(non))}</td><td><b>${esc(f(dom))}</b></td></tr>`).join("")}</table></div>` : ""}</div>`;
}
function palmText(a) {
  const H = HAND_SHAPES[a.shape], out = [`My palm reading (Lucky Almanac)`, H ? `${H.name}: ${H.short}.` : ""];
  for (const id of LINE_ORDER) if (shown(a[id])) out.push(`${PALM_LINES[id].name}: ${a[id]}. ${LINE_DEEP[id][a[id]][0]}`);
  PALM_COMBOS.filter(([t]) => t(a)).forEach(([, t]) => out.push(t));
  return out.filter(Boolean).join("\n");
}
function palmCard(a) {
  const H = HAND_SHAPES[a.shape], sc = palmScores(a);
  return { kicker: "Palm reading", title: H ? `${H.name}: ${H.short}` : "My palm reading", subtitle: st().hand === "non" ? "Other hand: inborn tendencies" : "Dominant hand: the life I am building", file: "palm", path: "palm-reading/",
    bars: Object.entries(PALM_THEMES).map(([k, n]) => [n, Math.round((sc[k] || 0) / (Object.values(sc).reduce((x, y) => x + y, 0) || 1) * 100)]),
    rows: H ? [["Strengths", H.strengths]] : [],
    items: LINE_ORDER.filter((id) => shown(a[id])).map((id) => `${PALM_LINES[id].name.split(" (")[0]}: ${a[id].toLowerCase()}`) };
}
const st = () => cleanPalm(store.get("palm2", null)) || { hand: "dom", dom: {}, non: {} };
export function pagePalm() {
  const html = `<h1>Palm reading</h1>
    <div class="tabs" id="pr-tabs"><button type="button" data-t="guide" class="on">Read my palm</button><button type="button" data-t="explore">Explore the lines</button></div>
    <div id="pr-guide"></div><div id="pr-explore" hidden></div>
    <p class="disclaimer">Hand shapes follow the four-element system of modern palmistry (Fred Gettings, <i>The Book of the Hand</i>, 1965); lines, thumb and mounts are summarized from Cheiro, <i>Palmistry for All</i> (1916). Palmistry is folk knowledge: it cannot diagnose health or predict how long anyone will live. Your answers stay on this device.</p>`;
  return { html, mount(root) {
    const box = $("#pr-guide", root), ex = $("#pr-explore", root);
    const ans = () => st()[st().hand];
    const set = (k, v) => { const s = st(); s[s.hand] = { ...s[s.hand], [k]: v }; store.set("palm2", s); };
    const steps = palmSteps();
    const complete = (a) => steps.every((s) => a[s.id] != null);
    const hands = () => { const s = st(); return `<div class="gr-hands" role="group" aria-label="Which hand"><span class="small muted">Reading:</span>${[["dom", "Dominant hand"], ["non", "Other hand"]].map(([k, n]) => `<button type="button" class="chip${s.hand === k ? " on" : ""}" data-hand="${k}" aria-pressed="${s.hand === k}">${n}${complete(s[k]) ? " ✓" : ""}</button>`).join("")}</div>`; };
    const wrap = $("#pr-guide", root);
    const stepBox = document.createElement("div");
    const S = stepper(stepBox, { steps, get: ans, set, label: "Palm reading", onDone: () => showResult() });
    const showResult = () => {
      const s = st(), a = s[s.hand], o = s[s.hand === "dom" ? "non" : "dom"];
      wrap.innerHTML = hands() + `<div class="gr-result">${palmReport(a, complete(o) ? o : null)}
        <div class="card gr-actions"><h3 class="h4">Change an answer</h3><div class="chips">${steps.map((x) => `<button type="button" class="chip" data-edit="${x.id}">${x.short || x.title}${shown(a[x.id]) ? "" : " (skipped)"}</button>`).join("")}</div>
        <p class="gr-btns"><button type="button" class="btn" id="pr-other">${complete(o) ? "View" : "Read"} my ${s.hand === "dom" ? "other" : "dominant"} hand</button>${shareBtn(palmCard(a))}<button type="button" class="btn ghost" id="pr-copy">Copy my reading</button><button type="button" class="btn ghost" id="pr-new">Start over</button></p></div></div>`;
      bindHands();
      $$("[data-edit]", wrap).forEach((b) => b.onclick = () => { showSteps(); S.edit(b.dataset.edit); });
      $("#pr-other", wrap).onclick = () => switchHand(s.hand === "dom" ? "non" : "dom");
      $("#pr-copy", wrap).onclick = () => copyText(palmText(a));
      $("#pr-new", wrap).onclick = () => { const x = st(); x[x.hand] = {}; store.set("palm2", x); showSteps(); S.restart(); };
    };
    const showSteps = () => { wrap.innerHTML = hands(); wrap.append(stepBox); bindHands(); };
    const switchHand = (h) => { const s = st(); s.hand = h; store.set("palm2", s); if (complete(s[h])) showResult(); else { showSteps(); S.start(); } };
    const bindHands = () => $$("[data-hand]", wrap).forEach((b) => b.onclick = () => switchHand(b.dataset.hand));
    if (complete(ans())) showResult(); else { showSteps(); S.start(); }
    let exMounted = false;
    $$("#pr-tabs button", root).forEach((b) => b.onclick = () => {
      $$("#pr-tabs button", root).forEach((x) => x.classList.toggle("on", x === b));
      const g = b.dataset.t === "guide"; box.hidden = !g; ex.hidden = g;
      if (!g && !exMounted) { const E = palmExplorer(); ex.innerHTML = E.html; E.mount(ex); exMounted = true; }
    });
  } };
}

// ---------- Face: drawings ----------
const FACE_OUTLINE = { Wood: "M 150 40 C 206 40 220 80 220 150 L 218 260 C 216 320 190 346 150 346 C 110 346 84 320 82 260 L 80 150 C 80 80 94 40 150 40 Z",
  Fire: "M 150 52 C 196 52 236 120 246 186 C 250 236 200 300 150 350 C 100 300 50 236 54 186 C 64 120 104 52 150 52 Z",
  Earth: "M 150 52 C 220 52 250 74 252 140 L 254 250 C 254 310 220 334 150 334 C 80 334 46 310 46 250 L 48 140 C 50 74 80 52 150 52 Z",
  Metal: "M 150 48 C 222 48 246 90 246 160 C 246 250 222 330 150 340 C 78 330 54 250 54 160 C 54 90 78 48 150 48 Z",
  Water: "M 150 56 C 236 56 262 120 262 196 C 262 282 214 334 150 334 C 86 334 38 282 38 196 C 38 120 64 56 150 56 Z" };
function faceIcon(el, zone) {
  const z = zone ? { upper: [56, 147], middle: [147, 233], lower: [233, 340], even: null }[zone] : null;
  return `<svg viewBox="0 0 300 380" class="gi" aria-hidden="true"><defs><clipPath id="fci-${el}-${zone || ""}"><path d="${FACE_OUTLINE[el]}"/></clipPath></defs><path d="${FACE_OUTLINE[el]}" class="skin-f"/>
    ${zone ? (z ? `<rect x="0" y="${z[0]}" width="300" height="${z[1] - z[0]}" class="gz-on" clip-path="url(#fci-${el}-${zone})"/>` : [56, 147, 233].map((y, k) => `<rect x="0" y="${y}" width="300" height="${[91, 86, 107][k]}" class="gz-even${k % 2 ? " alt" : ""}" clip-path="url(#fci-${el}-${zone})"/>`).join("")) : ""}
    <path d="M 100 152 Q 118 144 136 150 M 164 150 Q 182 144 200 152" class="gf"/><ellipse cx="118" cy="172" rx="12" ry="5" class="gf"/><ellipse cx="182" cy="172" rx="12" ry="5" class="gf"/><path d="M 150 168 L 145 222 Q 150 230 155 222" class="gf thin"/><path d="M 128 266 Q 150 276 172 266" class="gf"/>
    ${zone ? [147, 233].map((y) => `<line x1="40" x2="260" y1="${y}" y2="${y}" class="gz-line"/>`).join("") : ""}</svg>`;
}
// The face used for the age map (same proportions as the explorer diagram).
function ageFace(points, cur, sex) {
  const mx = (x) => (sex === "female" ? 300 - x : x);
  const P = points.map((p) => ({ p, x: mx(p[4]), y: p[5] }));
  const c = P.find(({ p }) => p === cur);
  return `<svg viewBox="0 0 300 360" class="face agemap" role="img" aria-label="Face age map${cur ? `: age ${cur[0]}${cur[1] !== cur[0] ? "–" + cur[1] : ""} at the ${esc(nameOf(cur, sex))}` : ""}">
    <ellipse cx="40" cy="190" rx="13" ry="30" class="skin"/><ellipse cx="260" cy="190" rx="13" ry="30" class="skin"/>
    <ellipse cx="150" cy="195" rx="104" ry="140" class="skin"/><path d="M 52 140 Q 60 50 150 48 Q 240 50 248 140 Q 230 80 150 78 Q 70 80 52 140 Z" class="hair"/>
    <path d="M 86 150 Q 108 140 132 148" class="feat"/><path d="M 168 148 Q 192 140 214 150" class="feat"/>
    <ellipse cx="108" cy="172" rx="15" ry="6" class="eye"/><ellipse cx="192" cy="172" rx="15" ry="6" class="eye"/><circle cx="108" cy="172" r="3.5" class="pupil"/><circle cx="192" cy="172" r="3.5" class="pupil"/>
    <path d="M 146 160 L 141 222 Q 150 232 159 222 L 154 160" class="feat thin"/><path d="M 126 270 Q 150 282 174 270" class="feat"/><path d="M 126 270 Q 150 264 174 270" class="feat thin"/>
    ${P.map(({ p, x, y }) => `<circle cx="${x}" cy="${y}" r="${p === cur ? 0 : 4}" class="am-dot r-${p[6]}" data-age="${p[0]}"><title>Age ${p[0]}${p[1] !== p[0] ? "–" + p[1] : ""}: ${esc(nameOf(p, sex))}</title></circle>`).join("")}
    ${c ? `<circle cx="${c.x}" cy="${c.y}" r="14" class="am-ring"/><circle cx="${c.x}" cy="${c.y}" r="6" class="am-cur"/>` : ""}</svg>`;
}
// For a woman the map starts from the right ear, so "left" and "right" swap in the point names.
const nameOf = (p, sex) => (sex === "female" ? p[3].replace(/\b(left|right)\b/g, (w) => (w === "left" ? "right" : "left")) : p[3]);
const pointFor = (age) => AGE_MAP.find((p) => age >= p[0] && age <= p[1]) || null;
const ageLabel = (p) => `${p[0]}${p[1] !== p[0] ? "–" + p[1] : ""}`;

// ---------- Face: the reading ----------
const faceSteps = () => [
  { id: "el", short: "Face shape", title: "What is the overall shape of your face?", help: "Look in a mirror with your hair pulled back. Pick the outline that is closest; most faces mix two types, so choose the stronger one.", wide: true,
    opts: Object.entries(FACE_ELEMENTS).map(([k, f]) => [k, `${f.shape}`, `${k} type (${f.han}). ${f.hint}`, faceIcon(k)]) },
  { id: "zone", short: "Longest third", title: "Which third of your face is longest?", help: "Compare hairline to eyebrows, eyebrows to the tip of the nose, and nose tip to chin.", wide: true,
    opts: Object.entries(FACE_ZONE_LONGEST).map(([k, z]) => [k, z.label, "", faceIcon("Metal", k)]) },
  ...FACE_FEATURES.map((F) => ({ id: F.key, title: F.title, help: F.note, opts: Object.keys(F.options).map((o) => [o, o, ""]) })),
];
const fst = () => cleanFace(store.get("face2", null)) || { a: {}, sex: "", birth: "" };
function nominalAge(birthIso) { try { return agesOn(birthIso, todayIso(), "CN").lunar; } catch { return null; } }
function birthInfo() {
  const p = activeProfile(), s = fst();
  if (p?.date) return { date: p.date, sex: p.gender || "male", name: p.name, profile: p };
  if (s.birth) return { date: s.birth, sex: s.sex || "male" };
  return null;
}
function dayMasterElement(p) {
  try { return castBaZiTz({ date: p.date, time: p.time || null, tz: tzOf(p), zoneName: null, gender: p.gender, lang: "en" }).dayMaster.element; } catch { return null; }
}
function faceBazi(f, d) {
  if (f === d) return FACE_BAZI.same(f);
  if (GENERATES[f] === d) return FACE_BAZI.faceGen(f, d);
  if (GENERATES[d] === f) return FACE_BAZI.dmGen(f, d);
  if (CONTROLS[f] === d) return FACE_BAZI.faceCtl(f, d);
  return FACE_BAZI.dmCtl(f, d);
}
function faceReport(a) {
  const E = FACE_ELEMENTS[a.el], Z = FACE_ZONE_LONGEST[a.zone], bi = birthInfo();
  const feats = FACE_FEATURES.filter((F) => shown(a[F.key])).map((F) => `<li><b>${F.title}: ${a[F.key].toLowerCase()}.</b> ${F.options[a[F.key]]}</li>`);
  const age = bi ? nominalAge(bi.date) : null, pt = age && age <= 99 ? pointFor(age) : null;
  const dm = bi?.profile ? dayMasterElement(bi.profile) : null;
  return `<div class="card gr-hero"><div class="gr-hero-img">${E ? faceIcon(a.el, shown(a.zone) ? a.zone : null).replace('class="gi"', 'class="gi big" role="img" aria-label="Your face shape"') : ""}</div><div>
      <p class="small muted">Your face map</p><h2 class="gr-title">${E ? `${a.el} face (${E.han}): ${E.shape.toLowerCase()}` : "Your face"}</h2>
      ${E ? `<p>${E.text}</p><p class="small"><b>Strengths:</b> ${E.strengths}. <b>Watch for:</b> ${E.watch}.</p>` : `<p class="muted">Add your face shape for the main reading.</p>`}
      ${Z ? `<h3 class="h4">${Z.label} is longest</h3><p>${Z.text}</p>` : ""}</div></div>
    <div class="two">${feats.length ? `<div class="card"><h3>Your features</h3><ul class="gr-list">${feats.join("")}</ul></div>` : ""}
    <div>${E ? `<div class="card"><h3>Face shape and BaZi</h3>${dm ? `<p>Your BaZi Day Master is <b>${dm}</b> (${ELEMENTS[dm].han}). ${faceBazi(a.el, dm)}</p><p class="small"><a href="${TC ? TC.base + "bazi/" : "#bazi"}">See your full BaZi chart →</a></p>` : `<p>Classical readers compared the face shape with the five elements of the birth chart. <a href="${TC ? TC.base + "profile/" : "#profile"}">Add a birth profile</a> to see how your face shape relates to your BaZi Day Master.</p>`}</div>` : ""}
    <div class="card"><h3>This year on your face</h3>${pt ? `<div class="gr-now">${ageFace(AGE_MAP, pt, bi.sex)}<div><p>At lunar age <b>${age}</b>, the classical age map points to the <b>${esc(nameOf(pt, bi.sex))}</b> <span class="han">${pt[2]}</span>.</p><p class="small">${AGE_REGIONS[pt[6]].text}</p><button type="button" class="btn ghost" data-tab="ages">Open the age map</button></div></div>`
      : age > 99 ? `<p>The age map covers ages 1 to 99.</p>` : `<p>The classical age map links every year of life to a point on the face. <button type="button" class="btn ghost" data-tab="ages">Find your point</button></p>`}</div></div></div>`;
}
function faceCard(a) {
  const E = FACE_ELEMENTS[a.el], Z = FACE_ZONE_LONGEST[a.zone], bi = birthInfo(), age = bi ? nominalAge(bi.date) : null, pt = age && age <= 99 ? pointFor(age) : null;
  return { kicker: "Chinese face reading", title: E ? `${a.el} face ${E.han}: ${E.shape.toLowerCase()}` : "My face map", subtitle: E ? `Strengths: ${E.strengths}` : "", file: "face", path: "face-reading/",
    rows: [...(Z ? [[`${Z.label} is longest`, Z.text]] : []), ...(pt ? [["This year on the face", `${nameOf(pt, bi.sex)} ${pt[2]}`]] : [])],
    items: FACE_FEATURES.filter((F) => shown(a[F.key])).map((F) => `${F.title}: ${a[F.key].toLowerCase()}`) };
}
function faceText(a) {
  const E = FACE_ELEMENTS[a.el], out = ["My face map (Lucky Almanac)", E ? `${a.el} face: ${E.text}` : ""];
  if (FACE_ZONE_LONGEST[a.zone]) out.push(FACE_ZONE_LONGEST[a.zone].text);
  FACE_FEATURES.forEach((F) => shown(a[F.key]) && out.push(`${F.title}: ${a[F.key]}. ${F.options[a[F.key]]}`));
  return out.filter(Boolean).join("\n");
}
function ageMap(box) {
  const bi0 = birthInfo();
  let sex = bi0?.sex || fst().sex || "male", age = bi0 ? Math.min(99, Math.max(1, nominalAge(bi0.date) || 30)) : 30;
  const draw = () => {
    const s = fst(), bi = birthInfo(), p = pointFor(age), next = AGE_MAP.filter((q) => q[1] > age).slice(0, 5);
    box.innerHTML = `<div class="card"><div class="gr-am-ctl">
        <label>Lunar age<input type="number" id="am-n" min="1" max="99" value="${age}"></label>
        <label class="grow">Move through the years<input type="range" id="am-r" min="1" max="99" value="${age}" aria-label="Age"></label>
        ${!bi || !bi.profile ? `<label>Birth date (optional)<input type="date" id="am-b" min="1901-01-01" max="${todayIso()}" value="${esc(s.birth || "")}"></label>` : ""}
        <label>Read for<select id="am-s"><option value="male"${sex === "male" ? " selected" : ""}>Man</option><option value="female"${sex === "female" ? " selected" : ""}>Woman</option></select></label></div>
        <p class="small muted">${bi ? `Using ${bi.name ? esc(bi.name) + "'s" : "your"} birth date: lunar age ${nominalAge(bi.date)} this year.` : "Enter a birth date to jump to this year's point."}</p></div>
      <div class="two gr-am"><div class="card center">${ageFace(AGE_MAP, p, sex)}<p class="small muted">Tap a dot to jump to that age.</p></div>
      <div class="card" aria-live="polite"><p class="small muted">Age ${ageLabel(p)}</p><h2 class="h3">${esc(nameOf(p, sex))} <span class="han">${p[2]}</span></h2>
        <h3 class="h4">${AGE_REGIONS[p[6]].title}</h3><p>${AGE_REGIONS[p[6]].text}</p>
        ${next.length ? `<h3 class="h4">The next years</h3><ul class="gr-next">${next.map((q) => `<li><button type="button" class="linkish" data-age="${q[0]}">Age ${ageLabel(q)}</button>: ${esc(nameOf(q, sex))}</li>`).join("")}</ul>` : ""}
        <p class="small muted">Ages are East Asian lunar ages (1 at birth, plus 1 at each Lunar New Year). Men are read from the left ear and women from the right, so the paired points are mirrored.</p></div></div>`;
    const setAge = (v) => { const n = Math.round(Number(v)); if (n >= 1 && n <= 99) { age = n; draw(); } };
    $("#am-n", box).onchange = (e) => setAge(e.target.value);
    $("#am-r", box).oninput = (e) => setAge(e.target.value);
    $("#am-s", box).onchange = (e) => { sex = e.target.value; const x = fst(); x.sex = sex; store.set("face2", x); draw(); };
    const b = $("#am-b", box); if (b) b.onchange = () => { if (b.value === (fst().birth || "")) return; const x = fst(); x.birth = b.value; store.set("face2", x); const n = b.value ? nominalAge(b.value) : null; if (n) age = Math.min(99, Math.max(1, n)); draw(); };
    $$("[data-age]", box).forEach((d) => d.addEventListener("click", () => setAge(d.dataset.age)));
  };
  draw();
}
export function pageFace() {
  const html = `<h1>Chinese face reading</h1>
    <div class="tabs" id="fr-tabs"><button type="button" data-t="guide" class="on">My face map</button><button type="button" data-t="ages">Age map</button><button type="button" data-t="explore">Twelve palaces</button></div>
    <div id="fr-guide"></div><div id="fr-ages" hidden></div><div id="fr-explore" hidden></div>
    <p class="disclaimer">Summarized from the classic <i>Shen Xiang Quan Bian</i> (神相全編) for cultural reference. You describe your own features; no photo is used and no face is ever scored. Appearance is not a reliable guide to anyone's character, trustworthiness or future.</p>`;
  return { html, mount(root) {
    const wrap = $("#fr-guide", root), ages = $("#fr-ages", root), ex = $("#fr-explore", root);
    const steps = faceSteps(), complete = (a) => steps.every((s) => a[s.id] != null);
    const set = (k, v) => { const s = fst(); s.a = { ...s.a, [k]: v }; store.set("face2", s); };
    const stepBox = document.createElement("div");
    const S = stepper(stepBox, { steps, get: () => fst().a, set, label: "Face map", onDone: () => showResult() });
    let exOn = false;
    const tab = (t) => {
      $$("#fr-tabs button", root).forEach((x) => x.classList.toggle("on", x.dataset.t === t));
      wrap.hidden = t !== "guide"; ages.hidden = t !== "ages"; ex.hidden = t !== "explore";
      if (t === "ages") ageMap(ages);
      if (t === "guide" && complete(fst().a) && wrap.querySelector(".gr-result")) showResult();
      if (t === "explore" && !exOn) { const E = faceExplorer(); ex.innerHTML = E.html; E.mount(ex); exOn = true; }
      if (t !== "guide") root.querySelector("#fr-tabs").scrollIntoView({ block: "nearest" });
    };
    const showResult = () => {
      const a = fst().a;
      wrap.innerHTML = `<div class="gr-result">${faceReport(a)}
        <div class="card gr-actions"><h3 class="h4">Change an answer</h3><div class="chips">${steps.map((x) => `<button type="button" class="chip" data-edit="${x.id}">${x.short || x.title}${shown(a[x.id]) ? "" : " (skipped)"}</button>`).join("")}</div>
        <p class="gr-btns">${shareBtn(faceCard(a))}<button type="button" class="btn ghost" id="fr-copy">Copy my reading</button><button type="button" class="btn ghost" id="fr-new">Start over</button></p></div></div>`;
      $$("[data-edit]", wrap).forEach((b) => b.onclick = () => { wrap.innerHTML = ""; wrap.append(stepBox); S.edit(b.dataset.edit); });
      $$("[data-tab]", wrap).forEach((b) => b.onclick = () => tab(b.dataset.tab));
      $("#fr-copy", wrap).onclick = () => copyText(faceText(a));
      $("#fr-new", wrap).onclick = () => { const s = fst(); s.a = {}; store.set("face2", s); wrap.innerHTML = ""; wrap.append(stepBox); S.restart(); };
    };
    if (complete(fst().a)) showResult(); else { wrap.append(stepBox); S.start(); }
    $$("#fr-tabs button", root).forEach((b) => b.onclick = () => tab(b.dataset.t));
  } };
}

// ---------- Cleaning answers that come from a backup link or file ----------
// Keeps only answers that one of the steps offers (or "?" for a skipped step), so a damaged backup cannot break a reading.
function cleanAnswers(a, steps) {
  const out = {}; if (!a || typeof a !== "object") return out;
  for (const s of steps) { const v = a[s.id]; if (v === "?" || s.opts.some((o) => o[0] === v)) out[s.id] = v; }
  return out;
}
const isoOk = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= "1901-01-01" && d <= todayIso();
function cleanPalm(o) {
  if (!o || typeof o !== "object") return null;
  const steps = (cleanPalm.steps ||= palmSteps());
  return { hand: o.hand === "non" ? "non" : "dom", dom: cleanAnswers(o.dom, steps), non: cleanAnswers(o.non, steps) };
}
function cleanFace(o) {
  if (!o || typeof o !== "object") return null;
  return { a: cleanAnswers(o.a, (cleanFace.steps ||= faceSteps())), sex: o.sex === "female" || o.sex === "male" ? o.sex : "", birth: isoOk(o.birth) ? o.birth : "" };
}
