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

/** Markdown to HTML. link(url) rewrites site links such as "/lunar-date-converter/"; img(src) rewrites image paths. */
export function markdown(md, { link = (u) => u, img = (u) => u } = {}) {
  const inline = (t) => {
    const codes = [];
    t = t.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(esc(c)) - 1}\u0000`);
    t = esc(t);
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${esc(img(u))}" alt="${a}" loading="lazy">`);
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => { const ext = /^https?:\/\//.test(u); return `<a href="${esc(ext ? u : link(u))}"${ext ? ' rel="noopener"' : ""}>${a}</a>`; });
    t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
  };
  const lines = md.replace(/\r\n/g, "\n").split("\n"), out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{2,4})\s+(.*)$/.exec(l))) { out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++; continue; }
    if (/^#\s/.test(l)) { out.push(`<h2>${inline(l.replace(/^#\s+/, ""))}</h2>`); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
    if (/^>\s?/.test(l)) { const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, "")); out.push(`<blockquote><p>${inline(q.join(" "))}</p></blockquote>`); continue; }
    if (/^\s*[-*+]\s+/.test(l)) { const it = []; while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) it.push(lines[i++].replace(/^\s*[-*+]\s+/, "")); out.push(`<ul>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`); continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { const it = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) it.push(lines[i++].replace(/^\s*\d+[.)]\s+/, "")); out.push(`<ol>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`); continue; }
    if (/^\|.*\|\s*$/.test(l)) {
      const rows = []; while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.trim().slice(1, -1).split("|").map((c) => c.trim());
      const head = cells(rows[0]), body = rows.slice(/^\|\s*:?-{2,}/.test(rows[1] || "") ? 2 : 1);
      out.push(`<div class="tscroll"><table class="tbl"><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^!\[[^\]]*\]\([^)]+\)\s*$/.test(l)) { out.push(`<figure>${inline(l.trim())}</figure>`); i++; continue; }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|>|\s*[-*+]\s|\s*\d+[.)]\s|\||-{3,}\s*$)/.test(lines[i])) p.push(lines[i++].trim());
    out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("\n");
}

const ISO_TZ = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
export const TOOL_PATHS = {
  "today": "", "chinese-calendar": "chinese-calendar/", "lunar-date-converter": "lunar-date-converter/", "auspicious-days": "auspicious-days/",
  "zi-wei-dou-shu": "zi-wei-dou-shu/", "bazi": "bazi/", "chinese-zodiac": "chinese-zodiac/", "chinese-zodiac-compatibility": "chinese-zodiac-compatibility/",
  "chinese-new-year": "chinese-new-year/", "birth-chart": "birth-chart/", "numerology": "numerology/", "i-ching": "i-ching/", "tarot": "tarot/",
};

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
    else if (description.length > 200) problems.push(`description is ${description.length} characters (keep it under 160)`);
    if (!ISO_TZ.test(at) || isNaN(Date.parse(at))) problems.push(`publishedAt "${at}" must be a date and time with a time zone, e.g. "2026-12-01T09:00:00+09:00"`);
    if (data.updatedAt && (!ISO_TZ.test(String(data.updatedAt)) || isNaN(Date.parse(data.updatedAt)))) problems.push(`updatedAt "${data.updatedAt}" must include a time zone`);
    if (data.image && !fs.existsSync(path.join(imgDir, String(data.image)))) problems.push(`image "${data.image}" was not found in content/images/`);
    if (data.tool && !(String(data.tool) in TOOL_PATHS)) problems.push(`tool "${data.tool}" is unknown (use one of: ${Object.keys(TOOL_PATHS).join(", ")})`);
    if (!body.trim()) problems.push("the article has no text");
    for (const m of body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) if (!/^https?:\/\//.test(m[1]) && !fs.existsSync(path.join(imgDir, m[1].replace(/^\/?(blog\/)?images\//, "")))) problems.push(`image "${m[1]}" in the text was not found in content/images/`);
    if (slug && seen.has(slug)) problems.push(`slug "${slug}" is already used by ${seen.get(slug)}`);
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
