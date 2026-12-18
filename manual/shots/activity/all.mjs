import { start, settle, highlight, clear, go, shot, rect, around } from "../settings/h.mjs";
const s = await start({ base: 5100, persona: "picha@company.co.th" });
const p = s.page;
const M = { l: 40, t: 20, r: 40, b: 20 };
const bb = async (sel) => p.locator(sel).first().boundingBox();
// ---- Store activity
await go(s, "/console/activity", 1500);
await highlight(p, [{ sel: "button.nav:has-text('Store Activity')", n: 1, pos: "tr" }, { sel: ".listbar", n: 2, pos: "tl", pad: 4 }, { sel: ".tabbar", n: 3, pos: "tl", pad: 4 }, { sel: "button:has-text('Export CSV')", n: 4, pos: "l" }]);
await shot(p, "activity/tour");
await clear(p);
// area tab
await p.click(".tabbar button[role=tab]:visible:has-text('Settings')"); await settle(p, 800);
await shot(p, "activity/area-settings", around([await bb(".tabbar"), await bb(".box")], { l: 12, t: 12, r: 12, b: 0 }));
await p.click(".tabbar button[role=tab]:visible:has-text('Everything')"); await settle(p, 600);
// search
await p.fill(".listbar input", "store name"); await settle(p, 1200);
await highlight(p, [{ sel: ".listbar input", n: 1, pos: "tl" }, { sel: ".box .hint:has-text('→') >> nth=0", n: 2, pos: "tl" }]);
await shot(p, "activity/search", around([await bb(".listbar"), await bb(".box")], { l: 30, t: 20, r: 12, b: 12 }));
await clear(p);
await p.fill(".listbar input", ""); await settle(p, 800);
// export dialog
await p.click("button:has-text('Export CSV')"); await p.waitForSelector(".modal");
await highlight(p, [{ sel: ".modal [aria-label='From']", n: 1, pos: "tl" }, { sel: ".modal [aria-label='To']", n: 2, pos: "tr" }, { sel: ".modal button:has-text('Export')", n: 3, pos: "r" }]);
await shot(p, "activity/export", around([await bb(".modal")], M)); await clear(p);
await p.click(".modal button:has-text('Cancel')");
// ---- Privacy
await go(s, "/console/privacy", 1500);
await highlight(p, [{ sel: "button.nav:text-is('Privacy')", n: 1, pos: "tr" }, { sel: ".listbar", n: 2, pos: "tl", pad: 4 }, { sel: ".statsrow", n: 3, pos: "tl", pad: 4 }, { text: "By kind of personal data", n: 4, pos: "r" }]);
await p.evaluate(() => scrollTo(0, 0));
await shot(p, "activity/privacy-tour");
await clear(p);
await p.click("tr:has-text('Government ID numbers')"); await settle(p, 900);
await highlight(p, [{ sel: ".prow >> nth=0", n: 1, pos: "tl", pad: 8 }, { sel: ".box:has(h3:text-is('Possibly keeping it'))", n: 2, pos: "tl", pad: 6 }]);
await shot(p, "activity/privacy-kind", { x: 268, y: 70, w: 992, h: 720 });
await clear(p);
await p.click("button.lnk:has-text('← Privacy')"); await settle(p, 800);
await p.click(".stat:has-text('not declared yet')"); await settle(p, 800);
await shot(p, "activity/privacy-undeclared", around([await bb(".ph"), await bb(".box")], { l: 12, t: 12, r: 12, b: 12 }));
await go(s, "/console/privacy", 1200);
await p.fill(".listbar input", "laser"); await settle(p, 800);
await highlight(p, [{ sel: ".listbar input", n: 1, pos: "tl" }, { sel: ".pdchip b >> nth=0", n: 2, pos: "r" }]);
await shot(p, "activity/privacy-search", around([await bb(".listbar"), await bb(".box")], { l: 30, t: 20, r: 12, b: 12 }));
await clear(p);
await s.close();
