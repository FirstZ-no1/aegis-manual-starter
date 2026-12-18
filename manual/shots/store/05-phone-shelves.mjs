import { open, highlight, clear, shot, settle } from "./common.mjs";
// phone
let s = await open({ width: 390, height: 844 }); let p = s.page;
await highlight(p, [{ sel: "header.top .hamburger", n: 1, pos: "br" }, { sel: ".lanepick-bar", n: 2, pos: "bl" }]);
await shot(p, "phone-store.webp", { clip: { x: 0, y: 0, w: 390, h: 700 } }); await clear(p);
await p.click("header.top .hamburger"); await settle(p, 500);
await highlight(p, [{ sel: ".side.open .navtop", n: 1, pos: "br" }, { sel: ".side.open .navuser", n: 2, pos: "tr" }]);
await shot(p, "phone-menu.webp", { clip: { x: 0, y: 0, w: 390, h: 844 } }); await s.close();
// a big store (the dev sample of 60 invented apps) — the automatic shelves
s = await open({ path: "/?sample" }); p = s.page;
const t = await p.locator(".shelf-in:has(h2:text-is('Trending now'))").boundingBox();
await p.evaluate((y) => scrollTo(0, y + 260), t.y); await settle(p, 600);
await highlight(p, [{ sel: "h2:text-is('New apps')", n: 1, pos: "l" }, { sel: "h2:text-is(\"Popular you haven't tried\")", n: 2, pos: "l" }]);
await shot(p, "shelves.webp", { clip: { x: 0, y: 200, w: 1280, h: 600 } });
await s.close();
