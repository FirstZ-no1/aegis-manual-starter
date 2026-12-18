import { open, go, highlight, clear, shot, rect, around } from "../integrations/h.mjs";
setTimeout(() => { console.log("TIMEOUT"); process.exit(2); }, 240000);
const s = await open("picha@company.co.th", 1100); const p = s.page;
const pageBottom = async () => p.evaluate(() => { const sec = [...document.querySelectorAll('h1')].pop().closest('section'); return Math.round(sec.getBoundingClientRect().bottom); });
const full = async (name, maxH = 1000) => { const b = await pageBottom(); await shot(p, name, { x: 300, y: 64, w: 940, h: Math.min(maxH, b - 64 + 10) }); };
const modal = async (name) => shot(p, name, around([await rect(p, ".modal")], { l: 12, t: 12, r: 12, b: 12, top: 0 }));
const step = async (label, fn) => { try { await fn(); } catch (e) { console.log("FAIL", label, e.message.split("\n")[0]); await clear(p).catch(()=>{}); } };
await go(s, "/console/extsvc");
await step("list", async () => {
  await highlight(p, [{ sel: "button:text-is('How to create one')", n: 1, pos: "l" }, { sel: "button:text-is('Install extension')", n: 2, pos: "tl" }, { sel: ".box:has-text('Contoso CRM')", n: 3, pos: "l" }, { sel: ".box:has-text('Contoso CRM') .sw", n: 4, pos: "l" }]);
  await full("extensions/01-list"); await clear(p); });
await step("howto", async () => { await p.click("button:text-is('How to create one')"); await p.waitForTimeout(800); await modal("extensions/02-howto"); await p.keyboard.press("Escape"); await p.waitForTimeout(300); if (await p.locator(".modal").count()) await p.locator(".modal button").last().click(); });
await step("install", async () => { await p.click("button:text-is('Install extension')"); await p.waitForTimeout(800); await modal("extensions/03-install"); await p.locator(".modal button:text-is('Cancel')").click(); });
await go(s, "/console/extsvc/contoso-crm");
await step("apps", async () => {
  await highlight(p, [{ sel: "[role=tab]:has-text('Apps') >> nth=0", n: 1, pos: "tl" }, { sel: "[role=tab]:has-text('Requests')", n: 2, pos: "tl" }, { sel: "button:text-is('Approve') >> nth=0", n: 3, pos: "tl" }, { sel: "button:text-is('Decline') >> nth=0", n: 4, pos: "r" }]);
  await full("extensions/04-apps", 1100); await clear(p); });
await step("overview", async () => { await p.click("[role=tab]:text-is('Overview')"); await p.waitForTimeout(1000); await full("extensions/05-overview", 1100); });
await step("creds", async () => { await p.click("[role=tab]:text-is('Credentials')"); await p.waitForTimeout(1000);
  await highlight(p, [{ sel: "button:text-is('Set') >> nth=0", n: 1, pos: "r" }]); await full("extensions/06-creds"); await clear(p);
  await p.click("button:text-is('Set') >> nth=0"); await p.waitForTimeout(800);
  if (await p.locator(".modal").count()) { await p.locator(".modal input, .modal textarea").first().fill("ck_live_demo_8842"); await modal("extensions/07-setcred"); }
  else { console.log("no modal for Set"); await full("extensions/07-setcred"); } });
await step("tryit", async () => { await go(s, "/console/extsvc/contoso-crm"); await p.click("[role=tab]:text-is('Try it')"); await p.waitForTimeout(1000); await full("extensions/08-tryit"); });
await s.close(); process.exit(0);
