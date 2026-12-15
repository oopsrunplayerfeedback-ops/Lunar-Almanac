// "Share as image": draws a reading as a 1080 × 1350 card on a canvas, in the browser, and offers it to download
// or to share (Web Share API). Nothing is uploaded. Cards never include a birth date or a name.
import { esc, toast, TC } from "./ui.js";

const W = 1080, H = 1350, PAD = 84;
const SERIF = '"Almanac Serif", Georgia, "Times New Roman", serif', SANS = '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif';
const GOLD = "#d9b45a", CREAM = "#f3ecdc", MUTED = "#b9b2cf";

/** A button that opens the share dialog for `card` (the spec is stored on the button, so results drawn later work). */
export function shareBtn(card, label = "Share as image") {
  return `<button type="button" class="btn ghost share-btn" data-share="${esc(JSON.stringify(card))}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${label}</button>`;
}

function wrap(ctx, text, maxW) {
  const out = []; let line = "";
  for (const word of String(text).split(/\s+/)) {
    const t = line ? line + " " + word : word;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
}
function para(ctx, text, x, y, maxW, lh, maxLines = 99) {
  let lines = wrap(ctx, text, maxW);
  if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return y + lines.length * lh;
}
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

async function draw(card) {
  try { await Promise.all([document.fonts.load(`700 60px ${SERIF}`), document.fonts.load(`400 30px ${SANS}`), document.fonts.load(`700 30px ${SANS}`)]); } catch { /* fall back to system fonts */ }
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#14143a"); g.addColorStop(1, "#2b1f5e"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Faint rings, like the site's header.
  ctx.strokeStyle = "rgba(217,180,90,.10)"; ctx.lineWidth = 2;
  for (const r of [260, 340, 420]) { ctx.beginPath(); ctx.arc(W - 120, 170, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = GOLD; ctx.fillRect(PAD, 0, 120, 8);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = GOLD; ctx.font = `700 34px ${SERIF}`; ctx.fillText("☯  Lucky Almanac", PAD, 112);
  let y = 210;
  if (card.kicker) { ctx.fillStyle = MUTED; ctx.font = `700 26px ${SANS}`; ctx.fillText(card.kicker.toUpperCase().split("").join(String.fromCharCode(8202)), PAD, y); y += 70; }
  ctx.fillStyle = "#fff"; ctx.font = `700 ${card.title.length > 34 ? 58 : 68}px ${SERIF}`; y = para(ctx, card.title, PAD, y, W - 2 * PAD, card.title.length > 34 ? 68 : 78, 3);
  if (card.subtitle) { ctx.fillStyle = CREAM; ctx.font = `400 32px ${SANS}`; y = para(ctx, card.subtitle, PAD, y + 8, W - 2 * PAD, 44, 3); }
  y += 30;
  if (card.pillars) {
    const n = card.pillars.length, gap = 22, cw = (W - 2 * PAD - gap * (n - 1)) / n;
    card.pillars.forEach((p, i) => {
      const x = PAD + i * (cw + gap);
      ctx.fillStyle = p.hi ? "rgba(217,180,90,.18)" : "rgba(255,255,255,.07)"; rrect(ctx, x, y, cw, 330, 22); ctx.fill();
      if (p.hi) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke(); }
      ctx.textAlign = "center"; ctx.fillStyle = MUTED; ctx.font = `700 24px ${SANS}`; ctx.fillText(p.label, x + cw / 2, y + 48);
      ctx.font = `700 96px ${SERIF}`; ctx.fillStyle = p.c1 || "#fff"; ctx.fillText(p.top, x + cw / 2, y + 160);
      ctx.fillStyle = p.c2 || "#fff"; ctx.fillText(p.bottom, x + cw / 2, y + 262);
      ctx.fillStyle = CREAM; ctx.font = `400 22px ${SANS}`; ctx.fillText(p.sub || "", x + cw / 2, y + 308);
      ctx.textAlign = "left";
    });
    y += 380;
  }
  if (card.hex) {
    const bw = 300, bh = 30, gp = 22, x0 = (W - bw) / 2;
    for (let i = 0; i < 6; i++) {
      const yy = y + (5 - i) * (bh + gp), mv = card.hex.moving.includes(i + 1);
      ctx.fillStyle = mv ? "#e2603f" : GOLD;
      if (card.hex.lines[i]) ctx.fillRect(x0, yy, bw, bh); else { ctx.fillRect(x0, yy, bw * 0.42, bh); ctx.fillRect(x0 + bw * 0.58, yy, bw * 0.42, bh); }
    }
    y += 6 * (bh + gp) + 40;
  }
  if (card.bars) {
    for (const [k, v] of card.bars) {
      ctx.fillStyle = CREAM; ctx.font = `700 28px ${SANS}`; ctx.fillText(k, PAD, y + 26);
      ctx.fillStyle = "rgba(255,255,255,.12)"; rrect(ctx, PAD + 200, y + 6, W - 2 * PAD - 300, 22, 11); ctx.fill();
      const gg = ctx.createLinearGradient(PAD + 200, 0, W - PAD - 100, 0); gg.addColorStop(0, GOLD); gg.addColorStop(1, "#e2603f"); ctx.fillStyle = gg;
      rrect(ctx, PAD + 200, y + 6, Math.max(22, (W - 2 * PAD - 300) * v / 100), 22, 11); ctx.fill();
      ctx.fillStyle = MUTED; ctx.font = `400 26px ${SANS}`; ctx.textAlign = "right"; ctx.fillText(v + "%", W - PAD, y + 26); ctx.textAlign = "left";
      y += 50;
    }
    y += 20;
  }
  if (card.nums) {
    const per = 4, gap = 20, bw = (W - 2 * PAD - gap * (per - 1)) / per, bh = 190;
    card.nums.forEach(([k, v], i) => {
      const x = PAD + (i % per) * (bw + gap), yy = y + Math.floor(i / per) * (bh + gap);
      ctx.fillStyle = i ? "rgba(255,255,255,.07)" : "rgba(217,180,90,.18)"; rrect(ctx, x, yy, bw, bh, 20); ctx.fill();
      ctx.textAlign = "center"; ctx.fillStyle = i ? "#fff" : GOLD; ctx.font = `700 92px ${SERIF}`; ctx.fillText(String(v), x + bw / 2, yy + 112);
      ctx.fillStyle = MUTED; ctx.font = `700 21px ${SANS}`; ctx.fillText(String(k).replace(/ \(.*\)/, "").toUpperCase(), x + bw / 2, yy + 160); ctx.textAlign = "left";
    });
    y += Math.ceil(card.nums.length / per) * (bh + gap) + 20;
  }
  const bottom = H - 150;
  if (card.rows) {
    for (const [k, v] of card.rows) {
      if (y > bottom - 60) break;
      ctx.fillStyle = GOLD; ctx.font = `700 26px ${SANS}`; ctx.fillText(k.toUpperCase(), PAD, y + 26);
      ctx.fillStyle = "#fff"; ctx.font = `400 34px ${SANS}`; y = para(ctx, v, PAD, y + 72, W - 2 * PAD, 44, 2) + 18;
    }
  }
  if (card.items) {
    ctx.font = `400 32px ${SANS}`;
    for (const it of card.items) {
      if (y > bottom - 50) break;
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(PAD + 8, y + 22, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; y = para(ctx, it, PAD + 34, y + 30, W - 2 * PAD - 34, 44, Math.max(1, Math.min(3, Math.floor((bottom - y) / 44)))) + 8;
    }
  }
  if (card.text && y < bottom - 60) { ctx.fillStyle = CREAM; ctx.font = `400 33px ${SANS}`; para(ctx, card.text, PAD, y + 34, W - 2 * PAD, 48, Math.max(1, Math.floor((bottom - y - 20) / 48))); }
  // Footer.
  ctx.fillStyle = "rgba(217,180,90,.35)"; ctx.fillRect(PAD, H - 118, W - 2 * PAD, 2);
  ctx.fillStyle = GOLD; ctx.font = `700 30px ${SANS}`; ctx.fillText("luckyalmanac.com" + (card.path ? "/" + card.path.replace(/\/$/, "") : ""), PAD, H - 64);
  ctx.fillStyle = MUTED; ctx.font = `400 22px ${SANS}`; ctx.textAlign = "right"; ctx.fillText("For cultural interest and reflection", W - PAD, H - 64); ctx.textAlign = "left";
  return cv;
}

async function open(card) {
  const cv = await draw(card);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  if (!blob) { toast("Sorry, this browser could not draw the image."); return; }
  const url = URL.createObjectURL(blob), name = `lucky-almanac-${(card.file || "reading").replace(/[^a-z0-9-]+/gi, "-").toLowerCase()}.png`;
  const file = typeof File === "function" ? new File([blob], name, { type: "image/png" }) : null;
  const canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  const back = document.activeElement;
  const m = document.createElement("div"); m.className = "modal share-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Share as image");
  m.innerHTML = `<div class="modal-in"><img src="${url}" alt="${esc(card.title)}: image of your reading" width="540" height="675">
    <p class="small muted">The image is made on your device and contains no name or birth date.</p>
    <div class="share-acts">${canShare ? `<button type="button" class="btn" data-a="share">Share…</button>` : ""}<a class="btn${canShare ? " ghost" : ""}" href="${url}" download="${name}">Download image</a><button type="button" class="btn ghost" data-a="close">Close</button></div></div>`;
  const close = () => { m.remove(); URL.revokeObjectURL(url); document.removeEventListener("keydown", key); if (back && back.focus) back.focus(); };
  const key = (e) => { if (e.key === "Escape") close(); };
  m.addEventListener("click", (e) => { if (e.target === m) close(); });
  document.addEventListener("keydown", key);
  document.body.append(m);
  m.querySelector('[data-a="close"]').onclick = close;
  const sb = m.querySelector('[data-a="share"]');
  if (sb) sb.onclick = async () => { try { await navigator.share({ files: [file], title: card.title, text: `${card.title} · Lucky Almanac`, url: card.path && TC ? location.origin + TC.base + card.path : location.href }); } catch { /* cancelled */ } };
  (sb || m.querySelector("a.btn")).focus();
}

if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-share]"); if (!b) return;
    let card; try { card = JSON.parse(b.dataset.share); } catch { return; }
    b.disabled = true; open(card).catch((err) => { console.error(err); toast("Sorry, the image could not be made."); }).finally(() => { b.disabled = false; });
  });
}
