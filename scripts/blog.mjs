// Blog: reads content/posts/*.md, checks every post and turns Markdown into HTML.
// No extra package is needed. Supported Markdown: ## and ### headings, paragraphs, **bold**, *italic*,
// `code`, [links](/path/), ![images](file.jpg), - and 1. lists, > quotes, --- lines and | tables |.
import fs from "node:fs";
import path from "node:path";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Read the block between the first two "---" lines (simple key: "value" pairs). */
export function frontMatter(text) {
  const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { data: null, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1).replace(/\\"/g, '"');
    else if (v === "true" || v === "false") v = v === "true";
    data[kv[1]] = v;
  }
  return { data, body: m[2] };
}

/** Markdown to HTML. link(url) rewrites site links such as "/lunar-date-converter/" (null keeps the link text without a link); img(src) rewrites image paths. */
export function markdown(md, { link = (u) => u, img = (u) => u } = {}) {
  const inline = (t) => {
    const codes = [];
    t = t.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(esc(c)) - 1}\u0000`);
    t = esc(t);
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${esc(img(u))}" alt="${a}" loading="lazy">`);
    // link() may return null for a link that should stay plain text for now (a post that is not published yet).
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => { const ext = /^https?:\/\//.test(u), href = ext ? u : link(u); return href === null ? a : `<a href="${esc(href)}"${ext ? ' rel="noopener"' : ""}>${a}</a>`; });
    t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
  };
  const lines = md.replace(/\r\n/g, "\n").split("\n"), out = [];
  // Section headings get an id (from their text) so the "On this page" box can link to them.
  const used = new Set();
  const h2 = (txt) => { const html = inline(txt); let id = html.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section"; let k = id, n = 2; while (used.has(k)) k = `${id}-${n++}`; used.add(k); return `<h2 id="${k}">${html}</h2>`; };
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{2,4})\s+(.*)$/.exec(l))) { out.push(m[1].length === 2 ? h2(m[2]) : `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++; continue; }
    if (/^#\s/.test(l)) { out.push(h2(l.replace(/^#\s+/, ""))); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
    if (/^>\s?/.test(l)) { const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, "")); out.push(`<blockquote><p>${inline(q.join(" "))}</p></blockquote>`); continue; }
    if (/^\s*[-*+]\s+/.test(l)) { const it = []; while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) it.push(lines[i++].replace(/^\s*[-*+]\s+/, "")); out.push(`<ul>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`); continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { const it = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) it.push(lines[i++].replace(/^\s*\d+[.)]\s+/, "")); out.push(`<ol>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`); continue; }
    // A table row starts with "|" and has at least one more "|". The closing "|" is optional,
    // so a row typed without it still becomes part of the table instead of breaking the page.
    const isRow = (r) => /^\s*\|.*\|/.test(r);
    if (isRow(l)) {
      const rows = []; while (i < lines.length && isRow(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]), body = rows.slice(/^\s*\|\s*:?-{2,}/.test(rows[1] || "") ? 2 : 1);
      // A header row with no text ("| | |") marks a key-value table: no header row, and the
      // first cell of each row becomes a row header, so screen readers get no empty headers.
      if (head.every((c) => !c)) {
        out.push(`<div class="tscroll"><table class="tbl"><tbody>${body.map((r) => `<tr>${cells(r).map((c, j) => j === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
        continue;
      }
      out.push(`<div class="tscroll"><table class="tbl"><thead><tr>${head.map((c) => c ? `<th>${inline(c)}</th>` : "<td></td>").join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^!\[[^\]]*\]\([^)]+\)\s*$/.test(l)) { out.push(`<figure>${inline(l.trim())}</figure>`); i++; continue; }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|>|\s*[-*+]\s|\s*\d+[.)]\s|\s*\|.*\||-{3,}\s*$)/.test(lines[i])) p.push(lines[i++].trim());
    // Safety net: always move forward, so an unusual line can never make the build loop forever.
    if (!p.length) p.push(lines[i++].trim());
    out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("\n");
}

const ISO_TZ = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/** True when an ISO date-time string names a real calendar moment (no February 30, hour 24, or offset beyond −12:00…+14:00). */
function realDateTime(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|([+-])(\d{2}):?(\d{2}))$/.exec(String(v).trim());
  if (!m) return false;
  const [y, mo, d, h, mi, se = "0"] = m.slice(1, 7).map(Number), dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  if (mo < 1 || mo > 12 || d < 1 || d > dim || h > 23 || mi > 59 || +se > 59) return false;
  if (m[7] === "Z") return true;
  const mins = +m[9] * 60 + +m[10]; // real UTC offsets run from −12:00 to +14:00
  return +m[10] <= 59 && (m[8] === "+" ? mins <= 14 * 60 : mins <= 12 * 60);
}export const TOOL_PATHS = {
  "today": "", "chinese-calendar": "chinese-calendar/", "lunar-date-converter": "lunar-date-converter/", "auspicious-days": "auspicious-days/",
  "zi-wei-dou-shu": "zi-wei-dou-shu/", "bazi": "bazi/", "chinese-zodiac": "chinese-zodiac/", "chinese-zodiac-compatibility": "chinese-zodiac-compatibility/",
  "chinese-new-year": "chinese-new-year/", "birth-chart": "birth-chart/", "numerology": "numerology/", "i-ching": "i-ching/", "tarot": "tarot/",
  "lunar-age-calculator": "lunar-age-calculator/", "chinese-gender-calendar": "chinese-gender-calendar/", "moon-calendar": "moon-calendar/", "lucky-days": "lucky-days/",
};

/**
 * Links to articles that are not published yet, so a live page never invites the reader to "see" an article
 * that is not there. isLive(slug) says whether an article is published.
 * - Text in {{double braces}} is shown only once every /blog/ article it links to is published.
 *   "{{text||fallback}}" shows the fallback until then (for example a link to a tool page); without one, nothing.
 * - A "Related reading:" line leaves out the articles that are not published yet, and disappears if none is left.
 * Both come back by themselves in the first build after the article's publish time.
 */
export function liveText(md, isLive) {
  const slugs = (t) => [...t.matchAll(/\]\(\/blog\/([a-z0-9-]+)\/?\)/g)].map((m) => m[1]);
  const braces = (line) => line.replace(/(^| ?)\{\{(.*?)\}\}( ?)/g, (_, pre, inner, post) => {
    const [text, fallback = ""] = inner.split("||"), shown = slugs(text).every(isLive) ? text : fallback;
    return shown ? pre + shown + post : pre && post ? " " : ""; // hidden: keep one space between the sentences around it
  });
  const LINK = /\[[^\]]+\]\([^)\s]+\)/g;
  const lines = md.split("\n").map((line) => {
    if (/^\s*\|/.test(line) && line.includes("{{")) line = braces(line);
    const rel = /^(Related reading:\s*)(.*?)\.?\s*$/.exec(line);
    if (rel && rel[2].replace(LINK, "").replace(/,\s*and\s+|,\s*|\s+and\s+/g, "").trim() === "") {
      const items = (rel[2].match(LINK) || []).filter((l) => slugs(l).every(isLive));
      if (!items.length) return null;
      return rel[1] + (items.length === 1 ? items[0] : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`) + ".";
    }
    // A list item that leads with a link to an article that is not live ("- [Title](/blog/…/): what it covers") goes.
    const item = /^\s*(?:[-*]|\d+\.)\s+\[[^\]]+\]\(\/blog\/([a-z0-9-]+)\/?\)/.exec(line);
    if (item && !isLive(item[1])) return null;
    if (!line.includes("{{")) return line;
    // Tidy what a removed sentence leaves behind: doubled spaces, a space before punctuation, an empty line or list item.
    const t = braces(line).replace(/(\S) {2,}/g, "$1 ").replace(/ +([.,;:])/g, "$1").replace(/\s+$/, "");
    return /^\s*(?:(?:[-*]|\d+\.)\s*)?$/.test(t) ? null : t;
  });
  // A heading left with nothing under it (only blank lines before the next heading of the same or higher level) goes too.
  const kept = lines.filter((l) => l !== null), level = (l) => (/^(#{2,6}) /.exec(l) || [])[1]?.length || 0;
  const out = kept.filter((l, i) => {
    const h = level(l); if (!h) return true;
    for (let j = i + 1; j < kept.length; j++) { if (!kept[j].trim()) continue; const n = level(kept[j]); return !n || n > h; }
    return false;
  });
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}

/**
 * Load every post. Returns published posts (newest first), the number of drafts and scheduled posts,
 * warnings, and errors. A problem in a post that would be published is an error (the build stops),
 * so a broken page never goes live; a problem in a draft is only a warning.
 */
export function loadPosts(root, now = new Date()) {
  const dir = path.join(root, "content", "posts"), imgDir = path.join(root, "content", "images");
  const res = { published: [], drafts: 0, scheduled: [], warnings: [], errors: [] };
  if (!fs.existsSync(dir)) return res;
  const seen = new Map();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("_")).sort()) {
    const rel = `content/posts/${file}`, { data, body } = frontMatter(fs.readFileSync(path.join(dir, file), "utf8"));
    const problems = [];
    if (!data) { res.errors.push(`${rel}: missing the front matter block between two "---" lines.`); continue; }
    const draft = data.draft === true;
    const title = String(data.title || "").trim(), slug = String(data.slug || "").trim(), description = String(data.description || "").trim(), at = String(data.publishedAt || "").trim();
    if (!title) problems.push("title is empty");
    if (!slug) problems.push("slug is empty");
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) problems.push(`slug "${slug}" may only use lowercase letters, digits and single hyphens`);
    if (!description) problems.push("description is empty");
    else if (description.length > 200) problems.push(`description is ${description.length} characters; the limit is 200 (aim for 120–155)`);
    else if (description.length > 155) res.warnings.push(`${rel}: the description is ${description.length} characters; search results show about 155.`);
    if (!ISO_TZ.test(at) || isNaN(Date.parse(at))) problems.push(`publishedAt "${at}" must be a date and time with a time zone, e.g. "2026-12-01T09:00:00+09:00"`);
    else if (!realDateTime(at)) problems.push(`publishedAt "${at}" is not a real date and time (check the day of the month, the hour and the time zone)`);
    if (data.updatedAt && (!ISO_TZ.test(String(data.updatedAt)) || isNaN(Date.parse(data.updatedAt)))) problems.push(`updatedAt "${data.updatedAt}" must include a time zone`);
    else if (data.updatedAt && !realDateTime(data.updatedAt)) problems.push(`updatedAt "${data.updatedAt}" is not a real date and time`);
    if (data.image && !fs.existsSync(path.join(imgDir, String(data.image)))) problems.push(`image "${data.image}" was not found in content/images/`);
    if (data.tool && !(String(data.tool) in TOOL_PATHS)) problems.push(`tool "${data.tool}" is unknown (use one of: ${Object.keys(TOOL_PATHS).join(", ")})`);
    if (!body.trim()) problems.push("the article has no text");
    for (const m of body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) if (!/^https?:\/\//.test(m[1]) && !fs.existsSync(path.join(imgDir, m[1].replace(/^\/?(blog\/)?images\//, "")))) problems.push(`image "${m[1]}" in the text was not found in content/images/`);
    body.split("\n").forEach((ln, n) => { if (/\{\{(?:(?!\}\}).)*\{\{/.test(ln) || ln.split("{{").length !== ln.split("}}").length) problems.push(`line ${n + 1} of the text: every "{{" needs a "}}" on the same line, and one may not sit inside another`); });
    if (slug && seen.has(slug)) problems.push(`slug "${slug}" is already used by ${seen.get(slug)}`);
    body.split("\n").forEach((ln, n) => { if (/^\s*\|.*\|/.test(ln) && !/\|\s*$/.test(ln)) res.warnings.push(`${rel}: table row on line ${n + 1} of the text does not end with "|" (it still works, but check the table).`); });
    if (title.length > 62) res.warnings.push(`${rel}: the title is ${title.length} characters; search results show about 60.`);
    if (draft) { res.drafts++; if (problems.length) res.warnings.push(`${rel} (draft): ${problems.join("; ")}`); continue; }
    if (problems.length) { res.errors.push(`${rel}: ${problems.join("; ")}`); continue; }
    seen.set(slug, rel);
    const post = { file: rel, title, slug, description, publishedAt: at, time: Date.parse(at), updatedAt: data.updatedAt || "", image: data.image || "", imageAlt: data.imageAlt || title, tool: data.tool || "", body, images: [data.image, ...[...body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((u) => !/^https?:\/\//.test(u))].filter(Boolean).map((u) => String(u).replace(/^\/?(blog\/)?images\//, "")), words: body.split(/\s+/).filter(Boolean).length };
    if (post.time > now.getTime()) { res.scheduled.push(post); continue; }
    res.published.push(post);
  }
  res.published.sort((a, b) => b.time - a.time || a.slug.localeCompare(b.slug));
  res.scheduled.sort((a, b) => a.time - b.time);
  return res;
}
