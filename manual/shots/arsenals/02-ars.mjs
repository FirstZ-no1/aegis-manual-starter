import { open, go, highlight, clear, shot, rect, around } from "../integrations/h.mjs";
setTimeout(() => { console.log("TIMEOUT"); process.exit(2); }, 280000);
const s = await open("picha@company.co.th", 1600); const p = s.page;
const step = async (label, fn) => { try { await fn(); } catch (e) { console.log("FAIL", label, e.message.split("\n")[0]); await clear(p).catch(()=>{}); } };
const tab = async (t) => { await p.click(`[role=tab]:has-text('${t}')`); await p.waitForTimeout(1200); };
const fromTabs = async (name, lastSel, extra = 20) => { const t = await rect(p, "[role=tablist]"); const l = await rect(p, lastSel); await shot(p, name, { x: 300, y: Math.round(t.y - 16), w: 940, h: Math.round(l.y + l.height + extra - t.y + 16) }); };
await go(s, "/console/arsenals");
await step("list", async () => {
  await highlight(p, [{ sel: "button:text-is('Import arsenal')", n: 1, pos: "l" }, { sel: "button:text-is('Create arsenal')", n: 2, pos: "b" }, { sel: ".box:has-text('LINE Notify')", n: 3, pos: "tl" }]);
  // x 284: room for badge 3 left of the card; badge 2 sits under Create arsenal (no room above it)
  const b = await rect(p, ".box:has-text('LINE Notify')"); await shot(p, "arsenals/01-list", { x: 284, y: 64, w: 956, h: Math.round(b.y + b.height + 20 - 64) }); await clear(p); });
await step("create", async () => { await p.click("button:text-is('Create arsenal')"); await p.waitForTimeout(1200);
  await p.locator("section input.inp").first().fill("SMS Gateway"); await p.waitForTimeout(1500);
  await highlight(p, [{ sel: "section input.inp >> nth=0", n: 1, pos: "l" }, { sel: "section input.inp >> nth=1", n: 2, pos: "l" }, { sel: "button:text-is('Create')", n: 3, pos: "r" }]);
  const b = await rect(p, "button:text-is('Create')"); await shot(p, "arsenals/03-create", { x: 300, y: 64, w: 940, h: Math.round(b.y + b.height + 40 - 64) }); await clear(p); });
await go(s, "/console/arsenals/line-notify");
await step("overview", async () => {
  await highlight(p, [{ sel: "[role=tablist]", n: 1, pos: "tl" }, { sel: ".box:has-text('Available to apps') .sw", n: 2, pos: "l" }, { sel: ".box:has(h3:text-is('Exposed routes'))", n: 3, pos: "tl" }]);
  await fromTabs("arsenals/04-overview", ".box:has(h3:text-is('Exposed routes'))"); await clear(p);
  await highlight(p, [{ sel: "button:text-is('Download arsenal kit')", n: 1, pos: "tl" }, { sel: "button:text-is('Download working copy')", n: 2, pos: "tl" }, { sel: "button:text-is('Export package')", n: 3, pos: "tl" }, { sel: "button:text-is('Delete arsenal')", n: 4, pos: "r" }]);
  await shot(p, "arsenals/04b-build", around([await rect(p, ".box:has(h3:text-is('Build'))")], { l: 20, t: 20, r: 40, b: 16, top: 0 })); await clear(p); });
await step("apps", async () => { await tab("Apps");
  await highlight(p, [{ sel: "button:text-is('Approve')", n: 1, pos: "tl" }, { sel: "button:text-is('Decline')", n: 2, pos: "r" }, { sel: "button:text-is('Routes')", n: 3, pos: "tl" }, { sel: "button:text-is('Pause')", n: 4, pos: "tl" }, { sel: "button:text-is('Revoke')", n: 5, pos: "r" }]);
  await fromTabs("arsenals/05-apps", ".box:has-text('Apps with access')"); await clear(p);
  await p.click("button:text-is('Approve')"); await p.waitForTimeout(1500);
  const m = await p.locator(".modal").count(); console.log("modal", m);
  if (m) await shot(p, "arsenals/05b-approve", around([await rect(p, ".modal")], { l: 12, t: 12, r: 12, b: 12, top: 0 }));
  else { console.log((await p.locator(".box >> nth=0").innerText()).slice(0, 600)); await shot(p, "arsenals/05b-approve", around([await rect(p, ".box:has-text('Meeting Rooms') >> nth=0")], { l: 20, t: 16, r: 20, b: 16, top: 0 })); } });
await go(s, "/console/arsenals/line-notify");
await step("secrets", async () => { await tab("Secrets");
  await highlight(p, [{ sel: "input[placeholder='Paste value…'] >> nth=0", n: 1, pos: "tl" }, { sel: ".box button:text-is('Save') >> nth=0", n: 2, pos: "r" }]);
  await fromTabs("arsenals/06-secrets", ".box >> nth=-1"); await clear(p); });
await step("usage", async () => { await tab("Usage"); await fromTabs("arsenals/07-usage", ".box >> nth=-1"); });
await step("quotas", async () => { await tab("Quotas"); await highlight(p, [{ sel: "button:text-is('Save quotas')", n: 1, pos: "r" }]); await fromTabs("arsenals/08-quotas", ".box >> nth=-1"); await clear(p); });
await step("play", async () => { await tab("Playground");
  await highlight(p, [{ sel: ".box select, .box .dd >> nth=0", n: 1, pos: "tl" }, { sel: ".box textarea", n: 3, pos: "l" }, { sel: ".box button:text-is('Run')", n: 2, pos: "r" }]);
  await fromTabs("arsenals/09-playground", ".box >> nth=-1"); await clear(p); });
await s.close(); process.exit(0);
