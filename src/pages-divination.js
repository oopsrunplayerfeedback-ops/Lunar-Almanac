import * as IC from "@nhatnguyet/iching";
import * as AL from "./al.js";
import * as TV from "@nhatnguyet/tu-vi";
import * as NS from "@nhatnguyet/than-so-hoc";
import * as AE from "astronomy-engine";
import { HEX_GIST } from "./data/iching.js";
import { hexagramText } from "./legge.js";
import { TAROT, SPREADS } from "./data/tarot.js";
import { esc, $, $$, randInt, toast, TC } from "./ui.js";
import { natalChart, ascCheck, toUtc, todayIso, zoneOffset } from "./core.js";
import { shareBtn } from "./share.js";

// ---------- I Ching ----------
function hexSvg(lines, moving = [], w = 120) {
  const h = 16, gap = 9, H = 6 * h + 5 * gap;
  let s = `<svg viewBox="0 0 ${w} ${H}" class="hexsvg" width="${w}" height="${H}" aria-hidden="true">`;
  for (let i = 0; i < 6; i++) {
    const y = H - (i + 1) * h - i * gap, yang = lines[i], mv = moving.includes(i + 1);
    if (yang) s += `<rect x="0" y="${y}" width="${w}" height="${h}" rx="3" class="${mv ? "mv" : ""}"/>`;
    else s += `<rect x="0" y="${y}" width="${w * 0.42}" height="${h}" rx="3" class="${mv ? "mv" : ""}"/><rect x="${w * 0.58}" y="${y}" width="${w * 0.42}" height="${h}" rx="3" class="${mv ? "mv" : ""}"/>`;
    if (mv) s += `<circle cx="${w / 2}" cy="${y + h / 2}" r="5" class="mvdot"/>`;
  }
  return s + "</svg>";
}
function hexBlock(h, moving, label) {
  return `<div class="hexb"><div class="muted small">${label}</div>${hexSvg(h.lines, moving)}<div class="hexname">${h.number}. ${h.name}</div><div class="muted">${h.nameHan} · ${esc(h.pinyin)}</div>
    <div class="small">${h.upper.symbol} ${h.upper.image} over ${h.lower.symbol} ${h.lower.image}</div></div>`;
}
const hexLink = (h) => (TC ? `<p><a href="${TC.base}i-ching/hexagrams/${h.number}-${h.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}/">Read the full page for hexagram ${h.number} →</a></p>` : "");
function castResult(cast) {
  const P = cast.primary, C = cast.changed, mv = cast.moving || [];
  const T = hexagramText(P.number);
  const useAll = mv.length === 6 && T.lines.length === 7;
  const mvLines = useAll ? [T.lines[6]] : T.lines.filter((l) => mv.includes(l.line));
  const mut = IC.mutual(P.number, { lang: "en" });
  return `<div class="card hexres">
    <div class="hexpair">${hexBlock(P, mv, "Primary hexagram")}${C && mv.length ? `<div class="arrow" aria-hidden="true">→</div>${hexBlock(C, [], "Changing to")}` : ""}</div>
    <h3>The gist of ${P.name}</h3><p>${HEX_GIST[P.number]}</p>
    ${C && mv.length ? `<p><b>Where it is heading (${C.name}):</b> ${HEX_GIST[C.number]}</p>` : ""}
    <p class="muted small">Nuclear hexagram: ${mut.name}, the hidden side of the matter. Palace ${P.palace.name} (${P.palace.element}); world line ${P.world}, response line ${P.response}.</p>
    <h4>The Judgment</h4><p class="han">${T.judgment.zh}</p><p class="legge">${esc(T.judgment.en)}</p>
    ${mvLines.length ? `<h4>Changing lines</h4>${mvLines.map((l) => `<div class="star"><b>${l.line === 7 ? "All lines changing" : "Line " + l.line}</b> <span class="muted">${l.label}</span><p class="han">${l.zh}</p><p class="legge">${esc(l.en)}</p></div>`).join("")}` : `<p class="muted small">No changing lines: read the Judgment of the primary hexagram.</p>`}
    <p class="gr-btns">${shareBtn({ kicker: "I Ching reading", title: `${P.number}. ${P.name} ${P.nameHan}`, subtitle: `${P.upper.image} over ${P.lower.image}${C && mv.length ? ` · changing to ${C.number}. ${C.name}` : ""}`, file: `i-ching-${P.number}`, path: "i-ching/", hex: { lines: P.lines, moving: mv }, rows: mv.length ? [["Changing lines", useAll ? "All six" : mv.join(", ")]] : [], text: HEX_GIST[P.number] })}</p>
    ${hexLink(P)}
    <p class="muted xs">Classical Chinese text and the English translation by James Legge (1882), both in the public domain. Text segmentation: Nhat Nguyet classical-parallel dataset (CC BY 4.0).</p></div>`;
}
export function pageIChing() {
  const html = `<h1>I Ching reading</h1>
    <p class="muted">Calm your mind and hold a clear question. Each toss of three coins makes one line, from the bottom up.</p>
    <div class="tabs" id="ic-tabs" role="tablist" aria-label="I Ching methods"><button type="button" role="tab" aria-selected="true" data-t="coins" class="on">Toss coins</button><button type="button" role="tab" aria-selected="false" data-t="num">Plum Blossom (numbers)</button><button type="button" role="tab" aria-selected="false" data-t="list">All 64</button><button type="button" role="tab" aria-selected="false" data-t="day">Hexagram of the day</button></div>
    <div id="ic-pane"></div><div id="ic-out" aria-live="polite"></div>`;
  return { html, mount(root) {
    const out = $("#ic-out", root), pane = $("#ic-pane", root);
    const panes = {
      coins() {
        let lines = [];
        pane.innerHTML = `<div class="card center"><input id="ic-q" class="q" placeholder="Your question (optional)" aria-label="Your question"><div class="coins" id="ic-coins"><span class="coin">?</span><span class="coin">?</span><span class="coin">?</span></div>
          <div id="ic-prog" class="prog"></div><div class="btns center"><button class="btn" id="ic-toss">Toss line 1</button><button class="btn ghost" id="ic-fast">Toss all 6 lines</button><button class="btn ghost" id="ic-reset">Start over</button></div></div>`;
        const prog = () => { $("#ic-prog", root).innerHTML = lines.length ? hexSvg(lines.map((v) => v % 2 === 1), lines.map((v, i) => (v === 6 || v === 9 ? i + 1 : 0)), 90) + `<div class="small muted">${lines.map((v, i) => `Line ${i + 1}: ${v}`).join(" · ")}</div>` : ""; };
        const toss = () => {
          if (lines.length >= 6) return;
          const c = [0, 1, 2].map(() => (randInt(2) ? 3 : 2)); const v = c.reduce((a, b) => a + b, 0);
          $$(".coin", root).forEach((el, i) => { el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); el.textContent = c[i] === 3 ? "Heads" : "Tails"; });
          lines.push(v); prog();
          $("#ic-toss", root).textContent = lines.length < 6 ? `Toss line ${lines.length + 1}` : "All 6 lines tossed";
          if (lines.length === 6) { out.innerHTML = castResult(IC.castCoins({ lines, lang: "en" })); out.scrollIntoView({ behavior: "smooth" }); }
        };
        $("#ic-toss", root).onclick = toss;
        $("#ic-fast", root).onclick = () => { while (lines.length < 6) toss(); };
        $("#ic-reset", root).onclick = () => { lines = []; out.innerHTML = ""; prog(); $("#ic-toss", root).textContent = "Toss line 1"; };
      },
      num() {
        const t = new Date();
        pane.innerHTML = `<div class="card"><p class="small">Plum Blossom numerology (Mei Hua Yi Shu): the first number gives the upper trigram (remainder after dividing by 8), the second gives the lower trigram, and the third gives the changing line (remainder after dividing by 6). Use the year, month and day, or any three numbers that come to mind.</p>
          <div class="row3"><label>Number 1<input type="number" min="1" step="1" id="mh-a" value="${t.getFullYear()}"></label><label>Number 2<input type="number" min="1" step="1" id="mh-b" value="${t.getMonth() + 1}"></label><label>Number 3<input type="number" min="1" step="1" id="mh-c" value="${t.getDate() + t.getHours()}"></label></div>
          <button class="btn" id="mh-go">Cast the hexagram</button></div>`;
        $("#mh-go", root).onclick = () => {
          const vals = ["#mh-a", "#mh-b", "#mh-c"].map((id) => { const raw = $(id, root).value.trim(), n = Number(raw); return raw !== "" && Number.isSafeInteger(n) && n > 0 && n <= 1e9 ? n : null; });
          if (vals.includes(null)) { out.innerHTML = `<p class="warn" role="alert">Enter three whole numbers from 1 to 1,000,000,000 (no decimals).</p>`; return; }
          try { out.innerHTML = castResult(IC.castFromNumbers(vals[0], vals[1], vals[2], { lang: "en" })); }
          catch (e) { out.innerHTML = `<p class="warn" role="alert">These numbers could not be used: ${esc(e.message)}</p>`; }
        };
      },
      list() {
        const all = IC.allHexagrams({ lang: "en" });
        pane.innerHTML = `<div class="card"><div class="hexgrid">${all.map((h) => `<button data-n="${h.number}" title="${esc(h.name)}"><span>${h.symbol}</span><small>${h.number}. ${h.name}</small></button>`).join("")}</div></div>`;
        $$("[data-n]", pane).forEach((b) => b.onclick = () => { const h = IC.hexagram(+b.dataset.n, { lang: "en" }); out.innerHTML = castResult({ primary: h, changed: null, moving: [] }); out.scrollIntoView({ behavior: "smooth" }); });
      },
      day() {
        const d = IC.dailyHexagram(todayIso(), { lang: "en" });
        pane.innerHTML = `<div class="card"><p class="small">The ruling hexagram of the day by the Han dynasty Gua Qi method of Meng Xi: 60 hexagrams take turns through the year, counted from the winter solstice. It follows the calendar and is not cast.</p></div>`;
        out.innerHTML = castResult({ primary: d.hexagram, changed: null, moving: [] });
      },
    };
    $$("#ic-tabs button", root).forEach((b) => b.onclick = () => { $$("#ic-tabs button", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", String(x === b)); }); out.innerHTML = ""; panes[b.dataset.t](); });
    panes.coins();
  } };
}

// ---------- Tarot ----------
function cardFace(c, rev) {
  return `<div class="tcard ${rev ? "rev" : ""} ${c.suit ? c.suit.id : "major"}"><div class="tc-in"><div class="tc-num">${c.num}</div><div class="tc-sym">${c.suit ? c.suit.sym : "✦"}</div><div class="tc-name">${c.name}</div></div></div>`;
}
export function pageTarot() {
  const html = `<h1>Tarot reading</h1>
    <div class="card form-inline"><label>Spread<select id="ta-n">${Object.entries(SPREADS).map(([n, t]) => `<option value="${n}">${t.name}</option>`).join("")}</select></label>
    <label class="chk"><input type="checkbox" id="ta-rev" checked> Include reversed cards</label><input id="ta-q" class="q" placeholder="Your question (optional)" aria-label="Your question"><button class="btn" id="ta-go">Shuffle & draw</button></div>
    <div id="ta-out" aria-live="polite"></div>
    <details class="card"><summary>See all 78 cards</summary><div class="tdeck">${TAROT.map((c) => `<div class="tdk">${cardFace(c, false)}<p class="small"><b>Upright:</b> ${c.up}<br><b>Reversed:</b> ${c.rev}</p></div>`).join("")}</div></details>
    <p class="disclaimer">Rider–Waite–Smith system (A. E. Waite, art by Pamela Colman Smith, 1909). Card faces are simplified drawings and the keywords are our own summary. Tarot is a tool for reflection, not certain prediction.</p>`;
  return { html, mount(root) {
    $("#ta-go", root).onclick = () => {
      const n = +$("#ta-n", root).value, useRev = $("#ta-rev", root).checked, q = $("#ta-q", root).value.trim();
      const deck = TAROT.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = randInt(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      const draw = deck.slice(0, n).map((c) => ({ c, rev: useRev && randInt(2) === 1 })), pos = SPREADS[n].pos;
      $("#ta-out", root).innerHTML = `${q ? `<p class="q-show">“${esc(q)}”</p>` : ""}<p class="muted small center">Tap each card to turn it over.</p>
        <div class="spread s${n}">${draw.map((d, i) => `<div class="slot"><div class="muted small">${i + 1}. ${pos[i]}</div><button class="flipcard" data-i="${i}" aria-label="Turn card ${i + 1}"><div class="back"></div><div class="front">${cardFace(d.c, d.rev)}</div></button><div class="tmean" hidden><b>${d.c.name}${d.rev ? " (reversed)" : ""}</b><span class="muted small">${d.c.group}</span><p>${d.rev ? d.c.rev : d.c.up}</p></div></div>`).join("")}</div>
        <div class="center gr-btns"><button class="btn ghost" id="ta-all">Turn all cards</button>${shareBtn({ kicker: "Tarot reading", title: SPREADS[n].name, file: "tarot", path: "tarot/", items: draw.map((d, i) => `${pos[i]}: ${d.c.name}${d.rev ? " (reversed)" : ""} — ${d.rev ? d.c.rev : d.c.up}`) })}</div>`;
      const flip = (b) => { b.classList.add("open"); b.nextElementSibling.hidden = false; };
      $$(".flipcard", root).forEach((b) => b.onclick = () => flip(b));
      $("#ta-all", root).onclick = () => $$(".flipcard", root).forEach(flip);
    };
  } };
}

// ---------- About & self-test ----------
const CASES = `1985-01-21,VN,1985,1,1,false
1985-01-21,CN,1984,12,1,false
2007-02-17,VN,2007,1,1,false
2007-02-17,CN,2006,12,30,false
2023-03-22,CN,2023,2,1,true
2026-02-17,CN,2026,1,1,false
2027-02-06,CN,2027,1,1,false
2027-02-06,KR,2026,12,30,false
2030-02-02,VN,2030,1,1,false
2030-02-02,CN,2029,12,30,false`;
export function runTests() {
  const rows = [];
  for (const line of CASES.split("\n")) {
    const [d, c, y, m, dd, leap] = line.split(",");
    const L = AL.toLunar(d, { country: c }); const ok = L.year === +y && L.month === +m && L.day === +dd && L.leap === (leap === "true");
    rows.push([`Convert ${d} (${c})`, `${y}-${m}${leap === "true" ? "L" : ""}-${dd}`, `${L.year}-${L.month}${L.leap ? "L" : ""}-${L.day}`, ok]);
  }
  const back = AL.toSolar({ year: 2023, month: 2, day: 1, leap: true }, { country: "CN" }).date; rows.push(["Lunar → Gregorian: 2023 leap month 2, day 1", "2023-03-22", back, back === "2023-03-22"]);
  let rej = false; try { AL.toSolar({ year: 2026, month: 2, day: 1, leap: true }); } catch { rej = true; } rows.push(["Rejects a leap 2nd month in 2026", "error", rej ? "error" : "no error", rej]);
  const zw = TV.castZiWei({ date: "2007-02-18", time: "08:00", gender: "male", lang: "en", country: "CN" }); rows.push(["Zi Wei chart: lunar date of 2007-02-18 (CN)", "2007-1-1", `${zw.lunar.year}-${zw.lunar.month}-${zw.lunar.day}`, zw.lunar.day === 1 && zw.lunar.month === 1]);
  const ns = NS.numerology({ name: "Nguyen Van An", birthDate: "1990-09-19", today: "2026-11-30" }); rows.push(["Numerology: born 1990-09-19", "Life Path 11", "Life Path " + ns.lifePath, ns.lifePath === 11]);
  const h = IC.hexagram(1, { lang: "en" }); rows.push(["I Ching: hexagram 1", "The Creative", h.name, h.name === "The Creative"]);
  const sun = AE.SunPosition(AE.MakeTime(new Date("2026-03-20T15:00:00Z"))).elon; rows.push(["Sun longitude, 2026-03-20 15:00 UTC", "≈ 0.00994°", sun.toFixed(5) + "°", Math.abs(sun - 0.00994) < 0.001]);
  const u = toUtc("2000-01-01", "12:00", 0), c = natalChart(u, 51.5, -0.12), chk = ascCheck(u, 51.5, -0.12, c.asc); rows.push(["The Ascendant lies on the eastern horizon", "altitude 0°, azimuth 0–180°", `${chk.altitude.toFixed(4)}°, ${chk.azimuth.toFixed(1)}°`, Math.abs(chk.altitude) < 0.01 && chk.azimuth < 180]);
  const z1 = zoneOffset("Asia/Seoul", "1988-07-01", "12:00"), z2 = zoneOffset("Europe/Paris", "2000-07-01", "12:00"); rows.push(["Historical time zones: Seoul July 1988, Paris July 2000", "+10, +2", `${z1 > 0 ? "+" : ""}${z1}, ${z2 > 0 ? "+" : ""}${z2}`, z1 === 10 && z2 === 2]);
  return rows;
}
export function pageAbout() {
  const rows = runTests(), pass = rows.filter((r) => r[3]).length;
  const html = `<h1>About & sources</h1>
    <div class="card"><p><b>${esc((TC && TC.name) || "Lucky Almanac")}</b> is a lunar calendar and astrology site that runs entirely in your browser: nothing you type is sent to a server, and birth profiles are stored only on your own device.</p>
    <p>Everything here is for cultural interest and reflection. It is not a substitute for professional advice on health, money or legal matters.</p></div>
    <div class="card"><h2 class="h3">Automatic self-test: ${pass}/${rows.length} passed</h2><table class="tbl"><tr><th>Check</th><th>Expected</th><th>Result</th><th><span class="sr-only">Status</span></th></tr>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3] ? "✅" : "❌"}</td></tr>`).join("")}</table>
    <p class="muted small">These checks run again every time this page opens.</p></div>
    <div class="card"><h2 class="h3">How it works</h2><p>Lunar dates, solar terms, BaZi and Zi Wei charts and I Ching texts are computed with open-source libraries released under the MIT license; planet positions use Astronomy Engine. ${TC ? `See the <a href="${TC.base}THIRD-PARTY-LICENSES.txt">open-source licenses</a>.` : ""}</p></div>
    <div class="card"><h2 class="h3">Classical sources behind the explanations</h2><ul>
      <li>Zi Wei Dou Shu Quan Shu (紫微斗數全書)</li><li>San Ming Tong Hui (三命通會); Di Tian Sui (滴天髓)</li>
      <li>The Zhou Yi (周易), translated by James Legge, 1882</li><li>Xie Ji Bian Fang Shu (欽定協紀辨方書)</li>
      <li>Ptolemy, Tetrabiblos</li><li>A. E. Waite, The Pictorial Key to the Tarot (1910)</li>
      <li>Cheiro, Palmistry for All (1916)</li><li>Shen Xiang Quan Bian (神相全編)</li></ul>
      <p class="muted small">All explanations on this site are original summaries written in our own words.</p></div>`;
  return { html };
}

export { pagePalm, pageFace } from "./reading-tools.js";
