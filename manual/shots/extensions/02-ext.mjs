import { open, go, highlight, clear, shot, rect, around } from "../integrations/h.mjs";
import fs from "node:fs";
setTimeout(() => { console.log("TIMEOUT"); process.exit(2); }, 240000);
const s = await open("picha@company.co.th", 1100); const p = s.page;
const pageBottom = async () => p.evaluate(() => { const sec = [...document.querySelectorAll('h1')].pop().closest('section'); return Math.round(sec.getBoundingClientRect().bottom); });
const full = async (name, maxH = 1000) => { const b = await pageBottom(); await shot(p, name, { x: 300, y: 64, w: 940, h: Math.min(maxH, b - 64 + 10) }); };
const modal = async (name) => shot(p, name, around([await rect(p, ".modal")], { l: 12, t: 12, r: 12, b: 12, top: 0 }));
const step = async (label, fn) => { try { await fn(); } catch (e) { console.log("FAIL", label, e.message.split("\n")[0]); await clear(p).catch(()=>{}); } };
await go(s, "/console/extsvc");
await step("list", async () => {
  await highlight(p, [{ sel: "button:text-is('How to create one')", n: 1, pos: "l" }, { sel: "button:text-is('Install extension')", n: 2, pos: "tl" }, { sel: ".box:has-text('Contoso CRM')", n: 3, pos: "tl" }, { sel: ".box:has-text('Contoso CRM') .sw", n: 4, pos: "l" }]);
  await full("extensions/01-list"); await clear(p); });
const MAN = "/Users/firstz/Downloads/aegis-manual-starter/manual/shots/extensions/fixtures/contoso.json";
await go(s, "/console/extsvc/contoso-crm");
await step("download", async () => { await p.click("[role=tab]:text-is('Overview')"); await p.waitForTimeout(800);
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 8000 }), p.click("button:text-is('Download manifest')")]);
  await dl.saveAs(MAN); const j = JSON.parse(fs.readFileSync(MAN, "utf8")); j.version = "1.3.0"; fs.writeFileSync(MAN, JSON.stringify(j, null, 2)); console.log("manifest ok"); });
// credential set
await step("cred", async () => { await p.click("[role=tab]:text-is('Credentials')"); await p.waitForTimeout(800);
  await p.click("button:text-is('Set') >> nth=0"); await p.waitForTimeout(600); await p.locator(".modal input").first().fill("ck_live_demo_8842"); await p.click(".modal button:text-is('Confirm')"); await p.waitForTimeout(1500);
  await highlight(p, [{ sel: "button:text-is('Replace') >> nth=0", n: 1, pos: "tl" }, { sel: "button:text-is('Clear') >> nth=0", n: 2, pos: "r" }]);
  await full("extensions/09-creds-set"); await clear(p); });
// approve
await step("approve", async () => { await p.click("[role=tab]:has-text('Apps') >> nth=0"); await p.waitForTimeout(800);
  await p.click("button:text-is('Approve') >> nth=0"); await p.waitForTimeout(1500);
  const m = await p.locator(".modal").count(); console.log("approve modal", m); if (m) { await modal("extensions/10-approve-modal"); await p.locator(".modal button.primary, .modal button.pri").last().click(); await p.waitForTimeout(1500); }
  await p.click("[role=tab]:has-text('Can use it')"); await p.waitForTimeout(800);
  await highlight(p, [{ sel: "[role=tab]:has-text('Can use it')", n: 1, pos: "tl" }, { sel: "button:text-is('Limit') >> nth=0", n: 2, pos: "tl" }, { sel: "button:text-is('Pause') >> nth=0", n: 3, pos: "tl" }, { sel: "button:text-is('Revoke') >> nth=0", n: 4, pos: "r" }]);
  const r = await rect(p, "[role=tablist][aria-label='Which apps']"); const t = await rect(p, "table >> nth=-1");
  await shot(p, "extensions/11-canuse", around([r, t], { l: 50, t: 16, r: 40, b: 16, minW: 940, top: 60 })); await clear(p); });
// install preview with updated manifest
await go(s, "/console/extsvc");
await step("install", async () => { await p.click("button:text-is('Install extension')"); await p.waitForTimeout(800);
  await p.locator(".modal input[type=file]").setInputFiles(MAN); await p.waitForTimeout(1500);
  await highlight(p, [{ sel: ".modal button:text-is('Install')", n: 1, pos: "tr" }]);   // "l" would cover Cancel
  await shot(p, "extensions/12-install-check", around([await rect(p, ".modal")], { l: 12, t: 12, r: 30, b: 12, top: 0 })); await clear(p); await p.locator(".modal button:text-is('Cancel')").click(); });
await s.close(); process.exit(0);
