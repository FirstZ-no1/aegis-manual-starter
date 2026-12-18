import { open, go, highlight, clear, shot, rect, around, toTop } from "./h.mjs";
const s = await open("picha@company.co.th", 1000); const p = s.page;
await go(s, "/console/microsoftsvc");
await highlight(p, [{ sel: "button:text-is('Setup guide')", n: 1, pos: "tl" }, { sel: "button:text-is('Add connection')", n: 2, pos: "tl" }, { sel: "table.ver tbody tr .sw", n: 3, pos: "tl" }, { sel: "table.ver tbody tr button:has-text('Apps')", n: 4, pos: "tl" }, { sel: "table.ver tbody tr button:text-is('Edit')", n: 5, pos: "r" }]);
{ const l = await rect(p, "text=Grant carefully"); await shot(p, "integrations/ms-01-list", { x: 300, y: 64, w: 940, h: Math.round(l.y + 70 - 64) }); }
await clear(p);
await p.click("button:text-is('Setup guide')"); await p.waitForTimeout(600);
await shot(p, "integrations/ms-02-guide", around([await rect(p, ".modal")], { l: 12, t: 12, r: 12, b: 12, top: 0 }));
await p.locator(".modal button:has-text('Got it')").click(); await p.waitForTimeout(300);
// edit dialog
await p.click("table.ver tbody tr button:text-is('Edit')"); await p.waitForTimeout(800);
const m = p.locator(".modal").last();
await highlight(p, [{ sel: ".modal >> text=Directory (tenant) ID", n: 1, pos: "tl" }, { sel: ".modal .toggle .sw", n: 2, pos: "tl" }]);
{ const r = await rect(p, ".modal"); await shot(p, "integrations/ms-03-edit", { x: Math.round(r.x - 40), y: Math.max(0, Math.round(r.y - 12)), w: Math.round(r.width + 52), h: Math.min(1000, Math.round(r.height + 24)) }); }
await clear(p);
await m.locator("input[placeholder='https://yourcompany.sharepoint.com/sites/Finance']").fill("https://company.sharepoint.com/sites/Finance");
await p.waitForTimeout(400);
const gh = p.locator(".modal >> text=Grant one SharePoint site to this connection").first();
await gh.scrollIntoViewIfNeeded();
await m.locator(".modal-body").evaluate((el) => { el.scrollTop = el.scrollHeight; });
await p.waitForTimeout(300);
await highlight(p, [{ sel: ".modal input[placeholder='https://yourcompany.sharepoint.com/sites/Finance']", n: 1, pos: "tl" }, { sel: ".modal button:text-is('Copy') >> nth=0", n: 2, pos: "r" }, { sel: ".modal button:text-is('Copy') >> nth=1", n: 3, pos: "r" }, { sel: ".modal button:text-is('Save connection')", n: 4, pos: "r" }]);
{ const r = await rect(p, ".modal"); await shot(p, "integrations/ms-04-grant", { x: Math.round(r.x - 40), y: Math.max(0, Math.round(r.y - 12)), w: Math.round(r.width + 80), h: Math.min(1000, Math.round(r.height + 24)) }); }
await clear(p);
await p.locator(".modal button:text-is('Cancel')").click(); await p.waitForTimeout(300);
// apps page
await go(s, "/console/microsoftsvc/default");
await highlight(p, [{ sel: "button:text-is('Edit connection')", n: 1, pos: "tl" }, { text: "Apps that asked for this connection", n: 2, pos: "t" }]);
{ const l = await rect(p, "table.ver"); await shot(p, "integrations/ms-05-apps", { x: 300, y: 64, w: 940, h: Math.round(l.y + l.height + 30 - 64) }); }
await s.close();
