// Feedback form: sends to /api/feedback on this Worker. Opened directly (/feedback)
// or inside the widget's frame (?embed=1&page=<page url>). English only.
(() => {
  const W = {
    en: { title: "Feedback & bug reports", privacy: "Your message goes straight to the {site} team. No account needed. Please don't include passwords or sensitive data.",
      kind: "Type", bug: "🐞 Report a problem", idea: "💡 Suggest an idea", praise: "❤️ Say something nice",
      area: "Related to", areaNone: "Choose (optional)", aCal: "Lunar calendar & lucky days", aZodiac: "Chinese zodiac & compatibility", aChart: "Zi Wei, BaZi & birth charts", aDiv: "I Ching, tarot & divination",
      aBlog: "Articles (blog)", aDesign: "Design / display", aSpeed: "Speed / loading", aOther: "Other", rating: "Rating (optional)", r0: "No rating",
      desc: "Your feedback", descPh: "What happened? What did you expect? Which page or date?",
      media: "Screenshot / video link (optional)", contact: "Email or name if you'd like a reply (optional)",
      send: "Send feedback", sending: "Sending…", ok: "Sent! Thank you for helping us improve.", empty: "Please write your feedback.",
      link: "The link must start with http:// or https://", too_many: "You're sending a bit fast. Please try again in a few minutes.",
      failed: "Couldn't send. Check your connection and try again.", back: "← Back to {site}" },
  };
  const $ = (selector) => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const embed = params.get("embed") === "1";
  const code = "en";
  let site = { name: "Website", url: "/" };
  let page = params.get("page") || (document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : "");
  if (page && !/^https?:\/\//i.test(page)) page = "";
  // Pre-select "Related to" from the address of the page the visitor came from (they can still change it).
  const AREA_BY_PATH = [
    [/^\/blog\//, "Articles (blog)"],
    [/^\/(chinese-zodiac|chinese-zodiac-compatibility)\//, "Chinese zodiac & compatibility"],
    [/^\/(zi-wei-dou-shu|bazi|birth-chart|zodiac-signs|numerology|profile)\//, "Zi Wei, BaZi & birth charts"],
    [/^\/(i-ching|tarot|palm-reading|face-reading|chinese-gender-calendar)\//, "I Ching, tarot & divination"],
    [/^\/(|calendar|chinese-calendar|lunar-date-converter|auspicious-days|lucky-days|chinese-new-year|moon-calendar|lunar-age-calculator)(\/|$)/, "Lunar calendar & lucky days"],
  ];
  const guessArea = (address) => {
    try { const path = new URL(address).pathname; return (AREA_BY_PATH.find(([test]) => test.test(path)) || [])[1] || ""; }
    catch { return ""; }
  };

  const form = $("#feedback");
  const result = $("#result");
  const button = form.querySelector("button[type=submit]");
  const t = (key) => W.en[key].replace("{site}", site.name);

  function translate() {
    document.title = t("title") + " · " + site.name;
    document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    $("#description").placeholder = t("descPh");
    $("#site").textContent = site.name;
    $("#site").href = site.url || "/";
    $("#back").href = page || site.url || "/";
  }
  function show(kind, text) {
    result.hidden = false;
    result.className = "message " + kind;
    result.textContent = text;
    result.scrollIntoView({ block: "nearest", behavior: "smooth" });   // the message sits below the button
  }

  if (embed) {
    document.body.classList.add("embed");
    $("#close").hidden = false;
    $("#back-line").hidden = true;
    $("#close").addEventListener("click", () => parent.postMessage({ feedback: "close" }, "*"));
    // Escape inside the frame closes the window too (key presses in a frame never reach the page).
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") parent.postMessage({ feedback: "close" }, "*"); });
  }
  if (page) $("#area").value = guessArea(page);
  translate();
  fetch("/api/config").then((r) => r.json()).then((c) => { site = { name: c.name || "Website", url: c.url || "/" }; translate(); }).catch(() => {});

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const description = $("#description").value.trim();
    const media = $("#media").value.trim();
    if (description.length < 3) { show("bad", t("empty")); $("#description").focus(); return; }
    if (media && !/^https?:\/\/\S+$/i.test(media)) { show("bad", t("link")); $("#media").focus(); return; }
    button.disabled = true;
    button.textContent = t("sending");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: form.querySelector("input[name=kind]:checked")?.value || "bug",
          area: $("#area").value, rating: $("#rating").value, description, media,
          contact: $("#contact").value.trim(), page, lang: code, website: $("#website").value,
        }),
      });
      const answer = await response.json().catch(() => ({}));
      if (response.ok && answer.ok) {
        show("ok", t("ok"));
        $("#description").value = ""; $("#media").value = ""; $("#rating").value = "";
        if (embed) setTimeout(() => parent.postMessage({ feedback: "sent" }, "*"), 2500);
      } else {
        show("bad", t(answer.error === "too_many" ? "too_many" : answer.error === "empty" ? "empty" : "failed"));
      }
    } catch {
      show("bad", t("failed"));
    } finally {
      button.disabled = false;
      button.textContent = t("send");
    }
  });
})();
