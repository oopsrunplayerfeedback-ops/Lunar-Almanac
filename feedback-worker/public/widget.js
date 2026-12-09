/* Feedback button for any website. Add before </body>:
 *   <script src="https://<your-worker>/widget.js" defer></script>
 * Options (attributes on that <script> tag, all optional):
 *   data-label="Feedback"     button text (default "Feedback")
 *   data-color="#b3261e"      button colour
 *   data-position="left"      bottom-left instead of bottom-right
 *   data-button="none"        no floating button; open it from your own link instead:
 *                             <a href="#feedback">Feedback</a>, any element with data-feedback,
 *                             or window.openFeedback() from your own code.
 */
(() => {
  if (window.openFeedback) return;
  const script = document.currentScript || document.querySelector('script[src*="widget.js"]');
  const base = new URL(script.src).origin;
  const opt = (name, fallback) => script.getAttribute("data-" + name) || fallback;
  const label = opt("label", "Feedback");
  const color = opt("color", "#b3261e");
  const left = opt("position", "right") === "left";

  const style = document.createElement("style");
  style.textContent = `
  .fbw-btn{position:fixed;bottom:18px;${left ? "left" : "right"}:18px;z-index:2147483000;border:0;border-radius:999px;
    padding:11px 18px;background:${color};color:#fff;font:600 15px/1 system-ui,sans-serif;cursor:pointer;
    box-shadow:0 4px 14px rgba(0,0,0,.25)}
  .fbw-btn:hover{filter:brightness(1.08)}
  .fbw-back{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}
  .fbw-box{width:min(640px,100%);height:min(780px,100%);background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35)}
  .fbw-box iframe{width:100%;height:100%;border:0;display:block}
  @media (max-width:560px){.fbw-back{padding:0}.fbw-box{height:100%;border-radius:0}}`;
  document.head.appendChild(style);

  let layer = null;
  let returnFocus = null;
  function close() {
    if (!layer) return;
    layer.remove();
    layer = null;
    document.removeEventListener("keydown", onKey);
    document.documentElement.style.overflow = "";
    if (returnFocus && returnFocus.focus) returnFocus.focus();
    returnFocus = null;
  }
  function onKey(event) { if (event.key === "Escape") close(); }
  function open() {
    if (layer) return;
    returnFocus = document.activeElement;
    layer = document.createElement("div");
    layer.className = "fbw-back";
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", label);
    layer.addEventListener("click", (event) => { if (event.target === layer) close(); });
    const box = document.createElement("div");
    box.className = "fbw-box";
    const frame = document.createElement("iframe");
    frame.title = label;
    frame.src = base + "/feedback?embed=1&page=" + encodeURIComponent(location.href);
    frame.addEventListener("load", () => { try { frame.focus(); } catch { /* ignore */ } });
    box.appendChild(frame);
    layer.appendChild(box);
    document.body.appendChild(layer);
    document.documentElement.style.overflow = "hidden";   // the page behind does not scroll
    document.addEventListener("keydown", onKey);
  }
  window.openFeedback = open;
  window.addEventListener("message", (event) => {
    if (event.origin === base && event.data && (event.data.feedback === "close" || event.data.feedback === "sent")) close();
  });
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest && event.target.closest('[data-feedback],a[href="#feedback"]');
    if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;   // let "open in new tab" work
    event.preventDefault();
    open();
  });

  const ready = () => {
    if (opt("button", "") === "none") return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "fbw-btn";
    button.textContent = "✉ " + label;
    button.addEventListener("click", open);
    document.body.appendChild(button);
  };
  if (document.body) ready(); else document.addEventListener("DOMContentLoaded", ready);
})();
