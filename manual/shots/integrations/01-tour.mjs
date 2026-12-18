import { open, go, highlight, clear, shot, rect, around } from "./h.mjs";
const s = await open("picha@company.co.th", 1000); const p = s.page;
await go(s, "/console/integrations", 3000);
await highlight(p, [
  { sel: "button.nav:has-text('Integrations')", n: 1, pos: "r" },
  { sel: ".intg-card:has(h3:text-is('AI'))", n: 2 },
  { sel: ".intg-pending", n: 3, pos: "r" },
]);
const last = await rect(p, ".intg-card:has(h3:text-is('Extensions'))");
await shot(p, "integrations/tour", { x: 0, y: 0, w: 1280, h: Math.round(last.y + last.height + 24) });
await clear(p);
await s.close();
