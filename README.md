# Zilzal Watch Morocco

Live earthquake watch and safety guide for Morocco, in Arabic, French and English.

**Live site:** https://amineamine93.github.io/zilzal-watch-morocco/

## Agents
- **Watcher**: reads live earthquake data from USGS and EMSC (plus EMSC's real-time stream).
- **Risk**: estimates how strongly each quake was felt in your city (rough rule of thumb).
- **Alert**: sound + banner (+ browser notification) for quakes felt near you.
- **Aftershock**: guidance after any M4.5+ quake.
- **Safety coach**: what to do during, after and before a quake.
- **AI chat**: answers in Darija, Arabic, French or English (needs the worker below; offline guide otherwise).
- **Check my building**: 9-question vulnerability check for houses, focused on pisé / stone masonry without chaînages.

> Nobody can predict earthquakes. This app alerts *after* a quake is recorded. It does not replace official instructions or an engineer's inspection.

## Turn on the AI chat
1. Create a free Cloudflare account → Workers & Pages → Create Worker.
2. Paste `worker.js`, deploy.
3. Settings → Variables → add secret `ANTHROPIC_API_KEY` (from console.anthropic.com).
4. In `index.html`, set `const AI_URL="https://<your-worker>.workers.dev";` and commit.
