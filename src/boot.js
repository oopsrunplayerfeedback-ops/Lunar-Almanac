import { $, $$, store, esc, TC, go, PATHS, dayHref } from "./ui.js";
import { todayIso, parseIso, pad, fmtLong } from "./core.js";
import { mountHero } from "./hero.js";

/** Start the app with a menu of [group, [[key, title, icon, pageFn], ...]]. */
export function boot(NAV) {
const ROUTES = Object.fromEntries(NAV.flatMap(([, items]) => items.map(([k, , , f]) => [k, f])));
const TITLES = Object.fromEntries(NAV.flatMap(([, items]) => items.map(([k, t]) => [k, t])));
const errorBox = (e) => `<div class="card warn">Something went wrong: ${esc(e.message)}. Please check your birth profile (the date must be between 1901 and 2099).</div>`;

// Stand-alone app shell (used only when app.js is opened outside the generated site).
function shell() {
  document.body.innerHTML = `
  <header class="top"><button class="menu-btn" id="menu-btn" aria-label="Open menu">☰</button><a href="#today" class="brand"><span class="logo">☯</span> ${esc((TC && TC.name) || "Lucky Almanac")}</a><span class="sub">Chinese calendar · Astrology</span>
    <button class="theme-btn" id="theme-btn" title="Light or dark theme">◐</button></header>
  <nav class="side" id="side">${NAV.map(([g, items]) => `<div class="ng"><div class="ng-t">${g}</div>${items.map(([k, t, i]) => `<a href="#${k}" data-r="${k}"><span class="ni">${i}</span>${t}</a>`).join("")}</div>`).join("")}
    <div class="side-foot">For cultural reference only.</div></nav>
  <div class="scrim" id="scrim"></div>
  <main id="main"></main>`;
  const open = (v) => document.body.classList.toggle("nav-open", v);
  $("#menu-btn").onclick = () => open(!document.body.classList.contains("nav-open"));
  $("#scrim").onclick = () => open(false);
  $("#theme-btn").onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; store.set("theme", t); };
}
function route() {
  const [key, qs] = (location.hash.replace(/^#\/?/, "") || "today").split("?");
  const f = ROUTES[key] || ROUTES.today, main = $("#main");
  document.body.classList.remove("nav-open");
  $$("[data-r]").forEach((a) => a.classList.toggle("on", a.dataset.r === key));
  document.title = `${TITLES[key] || "Today"} · ${(TC && TC.name) || "Lucky Almanac"}`;
  try { const page = f(new URLSearchParams(qs || "")); main.innerHTML = `<div class="page">${page.html}</div>`; if (page.mount) page.mount(main.firstElementChild); }
  catch (e) { console.error(e); main.innerHTML = `<div class="page">${errorBox(e)}</div>`; }
  window.scrollTo(0, 0);
}

// Embedded mode: each generated tool page has <div id="tc-app"> and window.TC.page.
// Links such as "#profile?back=zi-wei" inside the tool are turned into real page addresses.
function embed(el) {
  const key = ROUTES[TC.page] ? TC.page : "today";
  const render = () => {
    try {
      const qs = location.hash.includes("?") ? location.hash.split("?")[1] : location.search.slice(1);
      const page = ROUTES[key](new URLSearchParams(qs));
      el.innerHTML = page.html.replace(/<h1>[\s\S]*?<\/h1>/, "");
      if (page.mount) page.mount(el);
    } catch (e) { console.error(e); el.innerHTML = errorBox(e); }
  };
  el.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const [k, q] = a.getAttribute("href").slice(1).split("?");
    if (!(k in PATHS)) return;
    e.preventDefault();
    if (k === key && !q) render(); else go(k, q || "");
  });
  window.addEventListener("hashchange", render);
  window.addEventListener("tc:calendar", render);
  render();
}

const appEl = document.getElementById("tc-app");
if (TC && appEl) embed(appEl);
else if (!TC) {
  document.documentElement.dataset.theme = store.get("theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  shell(); window.addEventListener("hashchange", route); window.addEventListener("tc:calendar", route); route();
}
// "Today" widget on the home page.
const heroEl = document.getElementById("tc-hero");
const hero = () => { try { mountHero(heroEl, TC.base, TC.y0, TC.y1); } catch (e) { console.error(e); } };
if (TC && heroEl) { hero(); window.addEventListener("tc:calendar", hero); }
// "Today" links on static pages point to the page for the visitor's current date.
const todayLinks = () => {
  const s = todayIso(), t = parseIso(s);
  document.querySelectorAll("[data-today-link]").forEach((a) => {
    if (t.y >= TC.y0 && t.y <= TC.y1) { a.href = dayHref(s); a.textContent = a.dataset.todayLink.replace("{d}", fmtLong(s)); }
  });
};
if (TC) { todayLinks(); window.addEventListener("tc:calendar", todayLinks); }

}
