import { start, settle, highlight, clear, go, shot, rect, around, toTop } from "./h.mjs";
const s = await start({ base: 5100, persona: "picha@company.co.th" });
const p = s.page;
await go(s, "/console/settings/general", 1500);
if (!(await p.locator("[role=radio][aria-checked=true]:has-text('Open')").count())) { await p.click("[role=radio]:has-text('Open')"); await settle(p, 1200); await go(s, "/console/settings/general", 1200); }
// tour
await highlight(p, [
  { sel: "button.nav:has-text('Store Settings')", n: 1, pos: "tr" },
  { sel: ".tabbar", n: 2, pos: "tl" },
  { sel: ".box:has(h3:text-is('Publishing'))", n: 3, pos: "tl", pad: 4 },
]);
await shot(p, "settings/tour");
await clear(p);
// Publishing box
const pb = p.locator(".box:has(h3:text-is('Publishing'))");
await highlight(p, [{ sel: ".box:has(h3:text-is('Publishing')) .seg", n: 1, pos: "r" }]);
await shot(p, "settings/pub-01-box", around([await rect(p, pb)], { l: 12, t: 12, r: 12, b: 12 }));
await clear(p);
// No new apps -> dialog
await p.click("[role=radio]:has-text('No new apps')"); await p.waitForSelector(".modal");
await p.fill(".modal textarea, .modal input", "ปิดสร้าง app ใหม่ถึงวันศุกร์ ระหว่างย้ายระบบ ติดต่อ it@company.co.th");
await highlight(p, [{ sel: ".modal textarea, .modal input", n: 2, pos: "l" }, { sel: ".modal button:has-text('Stop new apps')", n: 3, pos: "r" }]);
await shot(p, "settings/pub-02-nonew-dialog", around([await rect(p, ".modal")], { l: 40, t: 20, r: 40, b: 20 }));
await clear(p);
await p.click(".modal button:has-text('Stop new apps')"); await settle(p, 1200);
await toTop(p, pb, 120);
await highlight(p, [{ sel: ".box:has(h3:text-is('Publishing')) [role=radio][aria-checked=true]", n: 4, pos: "r" }]);
await shot(p, "settings/pub-03-nonew-state", around([await rect(p, pb)], { l: 12, t: 12, r: 12, b: 12 }));
await clear(p);
// Paused -> dialog
await p.click("[role=radio]:has-text('Paused')"); await p.waitForSelector(".modal");
await p.fill(".modal textarea, .modal input", "หยุดรับการส่งชั่วคราว ระหว่างอัปเกรด store คืนนี้ 20:00–22:00");
await highlight(p, [{ sel: ".modal textarea, .modal input", n: 1, pos: "l" }, { sel: ".modal button:has-text('Pause publishing')", n: 2, pos: "r" }]);
await shot(p, "settings/pub-04-pause-dialog", around([await rect(p, ".modal")], { l: 40, t: 20, r: 40, b: 20 }));
await clear(p);
await p.click(".modal button:has-text('Pause publishing')"); await settle(p, 1200);
await s.close();
// what a builder sees while paused
const b = await start({ base: 5100, persona: "somchai@company.co.th" });
await go(b, "/console/myapps", 1500);
await shot(b.page, "settings/pub-05-paused-banner", { x: 0, y: 0, w: 1280, h: 200 });
await b.close();
// back to Open, then No new apps banner for builder
const s2 = await start({ base: 5100, persona: "picha@company.co.th" });
await go(s2, "/console/settings/general", 1500);
await s2.page.click("[role=radio]:has-text('No new apps')"); await s2.page.waitForSelector(".modal");
await s2.page.fill(".modal textarea, .modal input", "ปิดสร้าง app ใหม่ถึงวันศุกร์ ระหว่างย้ายระบบ ติดต่อ it@company.co.th");
await s2.page.click(".modal button:has-text('Stop new apps')"); await settle(s2.page, 1000);
const b2 = await start({ base: 5100, persona: "somchai@company.co.th" });
await go(b2, "/console/myapps", 1500);
await shot(b2.page, "settings/pub-06-nonew-banner", { x: 0, y: 0, w: 1280, h: 200 });
await b2.close();
await s2.page.click("[role=radio]:has-text('Open')"); await settle(s2.page, 1200);
const pb2 = s2.page.locator(".box:has(h3:text-is('Publishing'))");
await toTop(s2.page, pb2, 120);
await shot(s2.page, "settings/pub-07-open", around([await rect(s2.page, pb2)], { l: 12, t: 12, r: 12, b: 12 }));
// Store name
const nb = s2.page.locator(".box:has(h3:text-is('Store name'))");
await toTop(s2.page, nb, 100);
await highlight(s2.page, [{ sel: ".box:has(h3:text-is('Store name')) input", n: 1, pos: "r" }, { sel: "button:has-text('Save name')", n: 2, pos: "r" }]);
await shot(s2.page, "settings/name-01", around([await rect(s2.page, nb)], { l: 12, t: 12, r: 12, b: 12 }));
await clear(s2.page);
// Logo
const lb = s2.page.locator(".box:has(h3:text-is('Logo & icon'))");
await toTop(s2.page, lb, 70);
await highlight(s2.page, [
  { sel: ".brandrow >> nth=0", n: 1, pos: "tl", pad: 2 },
  { sel: ".brandrow >> nth=1", n: 2, pos: "tl", pad: 2 },
  { sel: ".brandrow >> nth=2", n: 3, pos: "tl", pad: 2 },
]);
await shot(s2.page, "settings/brand-01-logos", around([await rect(s2.page, lb)], { l: 24, t: 12, r: 12, b: 12 }));
await clear(s2.page);
// Time zone
const tb = s2.page.locator(".box:has(h3:text-is('Time zone'))");
await toTop(s2.page, tb, 120);
await s2.page.click("[aria-label='Store time zone']"); await s2.page.waitForTimeout(300);
await s2.page.keyboard.type("Bangkok"); await s2.page.waitForTimeout(400);
await highlight(s2.page, [{ sel: ".as-sel-menu", n: 1, pos: "r" }]);
const menu = await rect(s2.page, ".as-sel-menu");
await shot(s2.page, "settings/tz-01-pick", around([await rect(s2.page, tb), menu], { l: 12, t: 12, r: 12, b: 12 }));
await clear(s2.page);
await s2.page.keyboard.press("Escape"); await s2.page.waitForTimeout(200);
await highlight(s2.page, [{ sel: "button:has-text('Save time zone')", n: 2, pos: "r" }, { text: "Server Time:", exact: false, n: 3, pos: "r" }]);
await shot(s2.page, "settings/tz-02-save", around([await rect(s2.page, tb)], { l: 12, t: 12, r: 12, b: 12 }));
await clear(s2.page);
await s2.close();
