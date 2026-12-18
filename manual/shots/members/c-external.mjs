// Members tab: connected-source segment + External users segment.
import { start, settle, highlight, clear, shotter, rect, toasts, api, go, noPlan, BASE } from "./lib.mjs";
const shot = shotter("members");
const g = await api("/api/external-members"); await api("/api/external-members", "PUT", { members: g.members.filter((x) => x.email !== "kim@vendorco.com") });
const s = await start({ base: BASE }); const p = s.page;
await go(s, "/console/members/members"); await noPlan(p); await toasts(p, false);
const box = "div.box:has(h3:text-is('Store membership'))";
// source segment
await p.locator(box + " .seg button:has-text('From connected source')").click(); await settle(p, 1000);
{ const b = await rect(p, box); await shot(p, "source-list", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: 600 } }); }
console.log("SRC", (await p.locator(".content, #root").first().innerText()).split("Store membership")[1].slice(0, 1800));
// external segment
await p.locator(box + " .seg button:has-text('External')").click(); await settle(p, 1000);
console.log("EXT", (await p.locator(box).innerText()).slice(0, 1200));
{ const b = await rect(p, box); await shot(p, "ext-list", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: 520 } }); }
await s.close();
