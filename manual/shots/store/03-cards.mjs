import { open, highlight, clear, shot, settle } from "./common.mjs";
const s = await open({ ls: { mz_team: "default" } }); const p = s.page;
await p.locator(".grid .scard:has-text('Lunch Vote')").hover();
const card = p.locator(".grid .scard", { hasText: "Lunch Vote" });
await card.scrollIntoViewIfNeeded(); await settle(p, 300);
await p.addStyleTag({ content: ".grid .scard .own{margin-right:14px}" }); await settle(p, 200);
await highlight(p, [{ sel: ".grid .scard:has-text('Lunch Vote') .pinbtn", n: 1, pos: "r" }, { sel: ".grid .scard:has-text('Lunch Vote') .own", n: 2, pos: "bl", pad: 5 },
  { sel: ".grid .scard:has-text('Lunch Vote') .usecount", n: 3, pos: "br", pad: 5 }, { sel: ".grid .scard:has-text('Lunch Vote') .badges", n: 4, pos: "r" }]);
let b = await card.boundingBox();
await shot(p, "card.webp", { clip: { x: b.x - 40, y: b.y - 30, w: b.width + 120, h: b.height + 70 } }); await clear(p);
// pin
await p.addStyleTag({ content: ".grid .scard .own{margin-right:14px}" }); await settle(p, 200);
await highlight(p, [{ sel: ".grid .scard:has-text('Lunch Vote') .pinbtn", n: 1 }], { dim: true });
await shot(p, "pin-01-star.webp", { clip: { x: b.x - 30, y: b.y - 30, w: b.width + 60, h: b.height + 60 } }); await clear(p);
await p.locator(".grid .scard:has-text('Lunch Vote') .pinbtn").dispatchEvent('click'); await settle(p, 900);
await p.evaluate(() => scrollTo(0, 0)); await settle(p, 300);
await highlight(p, [{ text: "Pinned", n: 2, pos: "l" }, { sel: ".shelf-in:has(h2:text-is('Pinned')) .pinbtn.on", n: 3, pos: "r" }]);
const pin = await p.locator(".shelf-in:has(h2:text-is('Pinned'))").boundingBox();
await shot(p, "pin-02-pinned.webp", { clip: { x: 20, y: pin.y - 20, w: 900, h: pin.height + 40 } }); await clear(p);
// pin a second from Recently used, then the row shows two (drag to reorder)
await p.hover(".rtile"); await settle(p, 300);
await highlight(p, [{ sel: ".rtile .rpin", n: 1, pos: "r" }]);
const rec = await p.locator(".shelf-in:has(h2:text-is('Recently used'))").boundingBox();
await shot(p, "recent-pin.webp", { clip: { x: 20, y: rec.y - 20, w: 600, h: rec.height + 20 } }); await clear(p);
await s.close();
