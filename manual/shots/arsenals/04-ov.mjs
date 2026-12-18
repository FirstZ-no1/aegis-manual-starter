import { open, go, highlight, clear, shot, rect } from "../integrations/h.mjs";
setTimeout(() => process.exit(2), 90000);
const s = await open("picha@company.co.th", 1600); const p = s.page;
await go(s, "/console/arsenals/line-notify");
await highlight(p, [{ sel: "[role=tablist]", n: 1, pos: "r" }, { sel: ".box:has-text('Available to apps') .sw", n: 2, pos: "l" }, { sel: ".box:has(h3:text-is('Exposed routes'))", n: 3, pos: "r" }]);
const t = await rect(p, "[role=tablist]"); const l = await rect(p, ".box:has(h3:text-is('Exposed routes'))");
await shot(p, "arsenals/04-overview", { x: 300, y: Math.round(t.y - 24), w: 960, h: Math.round(l.y + l.height + 20 - t.y + 24) });
await s.close(); process.exit(0);
