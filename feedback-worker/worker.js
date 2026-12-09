// Website feedback service on Cloudflare Workers.
//   /feedback (or /)   feedback form           /widget.js   "Feedback" button for any website
//   /admin             admin page (ADMIN_KEY)  /api/...     see below
// Entries are stored in the FeedbackBox Durable Object; each new one is emailed to
// FEEDBACK_TO through Cloudflare Email Routing (feedback_mail.js).

export { FeedbackBox } from "./feedback_box.js";
import { mailFeedback, mailReady } from "./feedback_mail.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/feedback" || url.pathname === "/gop-y") {
      return env.ASSETS.fetch(new Request(new URL("/feedback.html" + url.search, url), request));
    }
    if (url.pathname === "/admin") return env.ASSETS.fetch(new Request(new URL("/admin.html", url), request));
    if (url.pathname.startsWith("/api/")) return api(request, env, ctx, url);
    return env.ASSETS.fetch(request);
  },
};

// POST /api/feedback        visitor sends feedback
// GET  /api/config          site name shown on the pages (SITE_NAME, SITE_URL in wrangler.jsonc)
// GET  /api/admin/list      } admin only: header "X-Admin-Key: <ADMIN_KEY>"
// POST /api/admin/update    }   (ADMIN_KEY is a secret set in the Cloudflare dashboard)
// POST /api/admin/delete    }
// GET  /api/admin/export    }   CSV for Excel
// POST /api/admin/test-mail }   send a test email
const reply = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
});

function sameKey(given, expected) {
  if (typeof given !== "string" || typeof expected !== "string" || !expected) return false;
  const a = new TextEncoder().encode(given);
  const b = new TextEncoder().encode(expected);
  let diff = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) diff |= (a[i] ?? 0) ^ b[i];
  return diff === 0;
}

async function hashWho(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const data = new TextEncoder().encode((env.ADMIN_KEY || "feedback") + "|" + ip);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest).slice(0, 12)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function api(request, env, ctx, url) {
  const box = env.FEEDBACK_BOX.get(env.FEEDBACK_BOX.idFromName("feedback"));
  const inner = (path, init) => box.fetch(new Request("https://feedback" + path, init));

  if (url.pathname === "/api/config" && request.method === "GET") {
    return reply({ name: env.SITE_NAME || "Website", url: env.SITE_URL || "" });
  }

  if (url.pathname === "/api/feedback" && request.method === "POST") {
    // The form is served from this Worker (also inside the widget's frame), so only same-origin posts are accepted.
    const origin = request.headers.get("Origin");
    if (origin && new URL(origin).host !== url.host) return reply({ ok: false, error: "origin" }, 403);
    if (Number(request.headers.get("Content-Length") || 0) > 30000) return reply({ ok: false, error: "too_large" }, 413);
    let entry;
    try { entry = await request.json(); } catch { return reply({ ok: false, error: "bad_request" }, 400); }
    if (!entry || typeof entry !== "object") return reply({ ok: false, error: "bad_request" }, 400);
    if (entry.website) return reply({ ok: true });     // honeypot: bots fill the hidden field
    entry.country = request.cf?.country || "";
    entry.device = String(request.headers.get("User-Agent") || "").slice(0, 300);
    const answer = await inner("/add", {
      method: "POST", body: JSON.stringify({ entry, who: await hashWho(request, env) }),
    });
    const result = await answer.json();
    if (result.ok) {
      ctx.waitUntil(mailFeedback(env, result.entry, url.origin + "/admin").catch((error) => {
        console.log("feedback mail failed:", String(error && error.message || error));
      }));
    }
    return reply({ ok: result.ok, id: result.entry?.id, error: result.error }, answer.status);
  }

  if (url.pathname.startsWith("/api/admin/")) {
    if (!env.ADMIN_KEY) return reply({ ok: false, error: "admin_key_not_set" }, 503);
    const key = request.headers.get("X-Admin-Key");
    if (!sameKey(key, env.ADMIN_KEY)) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return reply({ ok: false, error: "wrong_key" }, 401);
    }
    const action = url.pathname.slice("/api/admin/".length);
    if (action === "list" && request.method === "GET") {
      const list = await (await inner("/list" + url.search)).json();
      list.mail = mailReady(env);
      list.site = env.SITE_NAME || "Website";
      return reply(list);
    }
    if (action === "export" && request.method === "GET") return inner("/export");
    if ((action === "update" || action === "delete") && request.method === "POST") {
      return inner("/" + action, { method: "POST", body: await request.text() });
    }
    if (action === "test-mail" && request.method === "POST") {
      try {
        const status = await mailFeedback(env, {
          id: 0, created: Date.now(), kind: "praise", lang: "vi",
          description: "Thư thử từ trang quản lý góp ý. Nếu bạn đọc được thư này thì báo Gmail đã hoạt động.",
        }, url.origin + "/admin");
        return reply({ ok: status === "sent", status });
      } catch (error) {
        return reply({ ok: false, status: "failed", error: String(error && error.message || error) }, 502);
      }
    }
  }
  return reply({ ok: false, error: "not_found" }, 404);
}
