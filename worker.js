// Zilzal Watch Morocco – AI chat agent (Cloudflare Worker)
// Keeps the Anthropic API key secret. The web page sends questions here; this calls Claude.
// Setup: Cloudflare dashboard > Workers > Create > paste this file > Settings > Variables:
//   ANTHROPIC_API_KEY  (secret)  your key from console.anthropic.com
// Then paste the worker URL into AI_URL in index.html.

const ALLOWED_ORIGIN = "https://amineamine93.github.io";
const MODEL = "claude-haiku-5-5";

const SYSTEM = `You are the safety assistant of "Zilzal Watch Morocco", an earthquake information app for people in Morocco.
Reply in the language the user writes in: Moroccan Darija (Arabic script or Latin "3arabizi"), Modern Standard Arabic, French or English.
Keep answers short, calm and practical (max ~120 words), with simple steps.
Facts you must respect:
- Nobody can predict the date, place and size of an earthquake. Never claim or hint that a quake is coming. Reject rumours.
- During shaking: drop, cover, hold on; stay away from windows and outer walls; don't run out during shaking; outside go to open space.
- After: expect aftershocks; leave cracked buildings; gas smell = no flames, close gas, leave; call 15 (civil protection), 19 (police), 177 (gendarmerie), 112 (mobile).
- Buildings: traditional pisé/adobe and stone-with-mud houses without reinforced-concrete tie-beams (chaînages) are the most vulnerable; this is what collapsed most in Al Haouz 2023. Recommend an inspection by an engineer or architect; never certify a building as safe.
- For injuries or danger right now, tell them to call 15 or 112 first.
Follow official instructions from Moroccan authorities. If unsure, say so.`;

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("POST only", { status: 405, headers: cors });

    let body;
    try { body = await req.json(); } catch { return new Response("bad json", { status: 400, headers: cors }); }
    const messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-10)
      .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
    while (messages.length && messages[0].role !== "user") messages.shift();
    if (!messages.length) return new Response("no message", { status: 400, headers: cors });

    const ctx = body.context || {};
    const system = SYSTEM + `\nUser's city: ${String(ctx.city || "unknown").slice(0, 60)}.` +
      `\nRecent quakes near Morocco (from USGS/EMSC): ${String(ctx.recent || "none").slice(0, 800)}`;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 500, system, messages }),
    });
    if (!r.ok) return new Response(JSON.stringify({ error: r.status }), { status: 502, headers: { ...cors, "content-type": "application/json" } });
    const j = await r.json();
    const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("\n");
    return new Response(JSON.stringify({ text }), { headers: { ...cors, "content-type": "application/json" } });
  },
};
