import { start, settle, highlight, clear, go, shot, rect, around } from "./h.mjs";
const s = await start({ base: 5100, persona: "picha@company.co.th" });
const p = s.page;
const pad = { l: 12, t: 12, r: 12, b: 12 };
// CSP tour: Add a site + switch + tabs + row control, without scrolling
await go(s, "/console/settings/cspallowlist", 1200);
await p.click(".listbar .seg button:has-text('Allow')"); await settle(p, 400);
await p.evaluate(() => scrollTo(0, 0));
const r = async (sel) => (await p.locator(sel).first().boundingBox());
await highlight(p, [{ sel: "button:has-text('Add a site')", n: 1, pos: "l" }, { sel: "button.sw[role=switch]", n: 2, pos: "l" }, { sel: ".listbar .seg", n: 3, pos: "tr" }, { sel: ".rcard >> nth=0 >> .phactions", n: 4, pos: "l" }]);
await p.evaluate(() => scrollTo(0, 0));
const ph = await r(".ph"), rc = await r(".rcard >> nth=0");
await shot(p, "settings/csp-01-tour", around([ph, rc], pad));
await clear(p);
// row detail (no toast)
await highlight(p, [{ sel: ".listbar .seg button.on", n: 1, pos: "tl" }, { sel: ".rcard >> nth=0 >> button[role=switch]", n: 2, pos: "b" }, { sel: ".rcard >> nth=0 >> button:has-text('History')", n: 3, pos: "b" }]);
await shot(p, "settings/csp-03-allowed", around([await rect(p, ".listbar"), await rect(p, ".rcard >> nth=1")], pad));
await clear(p);
// Email (already saved)
await go(s, "/console/settings/email", 1200);
const eb = ".box:has(h3:text-is('Email credentials'))";
await p.evaluate(() => scrollTo(0, 0));
await highlight(p, [{ text: "✓ Configured", exact: false, n: 1, pos: "tl" }, { sel: `${eb} button:text-is('Remove')`, n: 2, pos: "r" }]);
await p.evaluate(() => scrollTo(0, 0));
await shot(p, "settings/email-03-saved", around([await r(eb + " h3"), await r(`${eb} .hint >> nth=1`)], { l: 24, t: 12, r: 12, b: 16 }));
await clear(p);
await p.locator(`${eb} button:text-is('Remove')`).scrollIntoViewIfNeeded();
await highlight(p, [{ sel: `${eb} button:text-is('Remove')`, n: 2, pos: "r" }, { sel: "button:has-text('Send test')", n: 3, pos: "r" }]);
await shot(p, "settings/email-05-test", around([await rect(p, `${eb} button:text-is('Remove')`), await rect(p, "button:has-text('Send test')"), await rect(p, "label:text-is('Send a test email')")], { l: 24, t: 16, r: 300, b: 16 }));
await clear(p);
await s.close();
