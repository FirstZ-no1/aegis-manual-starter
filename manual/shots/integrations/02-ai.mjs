import { open, go, highlight, clear, shot, rect, around, toTop } from "./h.mjs";
const s = await open("picha@company.co.th", 1000); const p = s.page;
await go(s, "/console/llmsettings", 3500);
// 1 usage + switch
const sw = p.locator(".box:has(.lbl:text-is('AI enabled'))").first();
await highlight(p, [{ sel: ".box:has(.lbl:text-is('AI enabled')) .sw", n: 2, pos: "tl" }, { text: "Store usage", n: 1, pos: "tl" }]);
{ const u = await rect(p, "text=Store usage"); const b = await rect(p, sw); await shot(p, "integrations/ai-01-usage", around([u, b], { l: 40, t: 20, r: 16, b: 12, top: 0 })); }
await clear(p);
// 2 keys
const keys = p.locator(".box:has(h3:text-is('Provider API keys'))");
await toTop(p, keys, 70);
await p.locator(".box:has(h3:text-is('Provider API keys')) input").nth(3).fill("vertex-demo-key-1234");
await highlight(p, [
  { sel: ".box:has(h3:text-is('Provider API keys')) .frow >> nth=0", n: 1, pos: "tl" },
  { sel: ".box:has(h3:text-is('Provider API keys')) input >> nth=3", n: 2, pos: "tl" },
  { sel: ".box:has(h3:text-is('Provider API keys')) .frow >> nth=3 >> button:text-is('Save')", n: 3, pos: "tl" },
], { dim: true });
await shot(p, "integrations/ai-02-keys", around([await rect(p, keys)], { l: 40, t: 8, r: 40, b: 8, top: 0 }));
await clear(p);
await p.locator(".box:has(h3:text-is('Provider API keys')) input").nth(3).fill("");
// 3 models list
const mb = p.locator(".box:has(h3:text-is('Models (allowlist + pricing)'))");
await toTop(p, mb, 70);
await highlight(p, [
  { sel: ".box:has(h3:text-is('Models (allowlist + pricing)')) .seg", n: 1, pos: "tl" },
  { sel: ".usepill >> nth=0", n: 2, pos: "r" },
  { sel: "button:text-is('Remove later…') >> nth=0", n: 3, pos: "tl" },
  { sel: "button:text-is('Edit') >> nth=0", n: 4, pos: "tl" },
]);
await toTop(p, mb, 70);
{ const h = await rect(p, ".box:has(h3:text-is('Models (allowlist + pricing)')) h3"); const r2 = await rect(p, ".box:has(h3:text-is('Models (allowlist + pricing)')) .row >> nth=1"); await shot(p, "integrations/ai-03-models", { x: Math.round(h.x - 40), y: Math.round(h.y - 16), w: 940, h: Math.round(r2.y + r2.height - h.y + 32) }); }
await clear(p);
// 4 usage pill -> apps modal
await p.locator(".usepill").first().click(); await p.waitForTimeout(1200);
{ const m = await rect(p, ".modal"); await shot(p, "integrations/ai-04-modelapps", around([m], { l: 16, t: 16, r: 16, b: 16, top: 0 })); }
await p.keyboard.press("Escape"); await p.waitForTimeout(300);
const close = p.locator(".modal button:has-text('Close')"); if (await close.count()) await close.first().click();
await p.waitForTimeout(300);
try {
// 5 add model dialog
await p.click("button:text-is('+ Add model')"); await p.waitForTimeout(800);
await p.locator(".modal button[aria-label='Model']").click(); await p.waitForTimeout(600);
await highlight(p, [{ sel: ".as-sel-menu", n: 1, pos: "tr" }]);
await shot(p, "integrations/ai-05-addmodel", around([await rect(p, ".modal"), await rect(p, ".as-sel-menu")], { l: 40, t: 16, r: 60, b: 16, top: 0 }));
await clear(p);
{ const o = p.locator(".as-sel-menu [role=option]:has-text('Claude Opus 4.8')"); await (await o.count() ? o : p.locator(".as-sel-menu [role=option]")).first().click(); } await p.waitForTimeout(500);
await highlight(p, [{ sel: ".modal button[aria-label='Model']", n: 2, pos: "tl" }, { sel: ".modal button:text-is('Done')", n: 3, pos: "tr" }]);
await shot(p, "integrations/ai-06-done", around([await rect(p, ".modal")], { l: 40, t: 16, r: 50, b: 16, top: 0 }));
await clear(p);
await p.click(".modal button:text-is('Done')"); await p.waitForTimeout(400);
// 7 defaults + code checks + save
const dflt = p.locator("button:text-is('+ Add model')").first();
await toTop(p, dflt, 90);
await highlight(p, [
  { sel: "button:text-is('+ Add model')", n: 1, pos: "tr" },
  { text: "Global default model (chat)", n: 2, pos: "tl" },
  { text: "Rate (req/min)", n: 3, pos: "tl" },
  { text: "Code checks", n: 4, pos: "tl" },
  { sel: "button:text-is('Save AI settings') >> nth=-1", n: 5, pos: "tr" },
]);
{ const a = await rect(p, "button:text-is('+ Add model')"); const b = await rect(p, "button:text-is('Save AI settings') >> nth=-1"); await shot(p, "integrations/ai-07-save", { x: Math.round(a.x - 50), y: Math.round(a.y - 24), w: 900, h: Math.round(b.y + b.height - a.y + 48) }); }
await clear(p);
} catch (e) { console.log("FAIL add-model / defaults steps:", e.message.split("\n")[0]); await clear(p).catch(() => {}); await p.keyboard.press("Escape").catch(() => {}); }
// 8 remove later dialog
await p.reload(); await p.waitForTimeout(3000);
await p.locator("button:text-is('Remove later…')").first().click(); await p.waitForTimeout(700);
await highlight(p, [{ sel: ".modal input >> nth=0", n: 2, pos: "tr", pad: 3 }, { sel: ".modal input[type=checkbox]", n: 3, pos: "tl" }, { sel: ".modal button:text-is('Schedule removal')", n: 4, pos: "tr" }]);
await shot(p, "integrations/ai-08-retire", around([await rect(p, ".modal")], { l: 16, t: 16, r: 16, b: 16, top: 0 }));
await clear(p);
await p.locator(".modal button:text-is('Cancel')").click(); await p.waitForTimeout(300);
// 9 add AI service dialog
await p.click("button:text-is('+ Add AI service')"); await p.waitForTimeout(600);
const m = p.locator(".modal").last();
await m.locator("input").nth(0).fill("Company AI Gateway");
await m.locator("input").nth(1).fill("https://ai-gateway.company.co.th/v1");
await highlight(p, [{ sel: ".modal input >> nth=1", n: 1, pos: "tl" }, { sel: ".modal button:text-is('Add service')", n: 2, pos: "tr" }], { dim: true });
// this dialog is ~1000 px wide on a 1280 screen, so it keeps its full width (the only integrations image over 900 besides the tour)
await shot(p, "integrations/ai-09-service", around([await rect(p, ".modal")], { l: 40, t: 16, r: 50, b: 16, top: 0 }), { keepWide: true });
await s.close();
