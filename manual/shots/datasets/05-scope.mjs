import { open, go, highlight, clear, shot, rect, around, toTop } from "../integrations/h.mjs";
setTimeout(() => process.exit(2), 90000);
const s = await open("picha@company.co.th", 1100); const p = s.page;
await go(s, "/console/refdata"); await p.click("button:text-is('New dataset')"); await p.waitForTimeout(1200);
const sc = p.locator(".field:has(> label:text-is('Which apps can use this'))"); await toTop(p, sc, 90);
await highlight(p, [{ sel: ".field:has(> label:text-is('Which apps can use this'))", n: 1, pos: "l" }, { sel: "label:has-text('Available to external users')", n: 2, pos: "l" }, { sel: "button:text-is('Check & save')", n: 3, pos: "l" }]);
const a = await rect(p, ".field:has(> label:text-is('Which apps can use this'))"); const b = await rect(p, "button:text-is('Check & save')");
await shot(p, "datasets/04-scope", around([a, b], { l: 50, t: 20, r: 30, b: 20, minW: 940, top: 60 }));
await s.close(); process.exit(0);
