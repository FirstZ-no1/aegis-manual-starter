import { open, go, shot, highlight, clear, bb } from "./common.mjs";
const C = "app-page";
const s = await open(); const p = s.page;
await go(s, "/console/app/asset-log");
await highlight(p, [
  { sel: ".ph", n: 1 }, { sel: ".box.attn", n: 2 }, { sel: ".tabbar", n: 3 }, { sel: ".box:has-text('Submitted')", n: 4 }, { sel: ".box:has(h3:text-is('Who can see it'))", n: 5 }]);
await shot(s, C, "tour", { clip: { x: 0, y: 0, w: 1280, h: 720 } });
await clear(p);
const more = p.locator(".tabbar button:has-text('More')").filter({ visible: true }).first();
await more.click(); await p.waitForTimeout(400);
const mb = await more.boundingBox();
await highlight(p, [{ box: { x: mb.x, y: mb.y, w: mb.width, h: mb.height }, n: 1 }, { sel: "[role=menu]", n: 2, pos: "tr" }]);
const m = await p.locator("[role=menu]").boundingBox(); const tb = await bb(p, ".tabbar");
await shot(s, C, "tabs-more", { clip: { x: tb.x - 14, y: tb.y - 16, w: tb.width + 40, h: m.y + m.height - tb.y + 34 } });
await s.close();
