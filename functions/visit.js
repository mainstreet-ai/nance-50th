// Passes a visit count from visits.js to the family's guest tracker, with the type of device and the state. The visitor's internet address is not passed on.
export async function onRequestPost({ request, waitUntil }) {
  const done = new Response(null, { status: 204 });
  const agent = request.headers.get("User-Agent") || "";
  if (request.headers.get("Origin") !== new URL(request.url).origin || /bot|crawl|spider|facebookexternalhit|preview/i.test(agent)) return done;
  let v;
  try { v = JSON.parse((await request.text()).slice(0, 500)); } catch { return done; }
  if (!v || !["video", "home", "form"].includes(v.page)) return done;
  const clean = (s) => (/^[a-z0-9]{1,12}$/.test(String(s || "")) ? String(s) : "");
  const device = /iPhone/.test(agent) ? "iPhone" : /iPad/.test(agent) ? "iPad" : /Android/.test(agent) ? "Android" : "Computer";
  const cf = request.cf || {};
  waitUntil(fetch("https://lineagestudio.app.n8n.cloud/webhook/nance-50th-visit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ page: v.page, code: clean(v.code), visitor: clean(v.visitor), visit: clean(v.visit), device, area: [cf.region, cf.country === "US" ? "" : cf.country].filter(Boolean).join(", ") }),
  }).catch(() => {}));
  return done;
}
