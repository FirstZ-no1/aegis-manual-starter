// build-start: re-crops (slug messages + name, narrower so the STORE PREVIEW column stays out; Get started chat on a draft app).
// Does NOT click Create app.
import { M, BASE, start, settle, highlight, clear, muzeHosts, noToast, around } from "./lib.mjs";
const O = M + "/img/build-start/";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1000 });
const p = s.page;
await p.addInitScript(() => { try { localStorage.setItem("mzGuideLang", "en"); } catch {} });
await p.goto(s.console + "/console/create"); await settle(p, 1000); await muzeHosts(p);
const F = (lbl) => `.field:has(> label:has-text('${lbl}'))`;
await p.locator(F("App name") + " input").fill("Equipment Loans 2"); await p.waitForTimeout(400);
const slugIn = p.locator(F("Short name") + " input");
await slugIn.fill("equipment-loans-2"); await p.waitForTimeout(1200); await muzeHosts(p);
await highlight(p, [{ sel: F("App name") + " input", n: 1 }, { sel: F("Short name") + " .slugrow", n: 2 }, { sel: ".slughint.ok", n: 3, pos: "tr" }]);
await around(p, O + "create-name.webp", [F("App name"), F("Short name")], { x0: 258, w: 640, padY: 18 });
await clear(p);
for (const [v, f] of [["expense-tracker", "slug-taken"], ["admin", "slug-reserved"], ["old-test", "slug-deleted"], ["ab", "slug-invalid"]]) {
  await slugIn.fill(v); await p.waitForTimeout(1100); await muzeHosts(p);
  await around(p, O + f + ".webp", [F("Short name")], { x0: 258, w: 640, padY: 10 });
}
await p.goto(s.console + "/console/app/receipt-scanner"); await settle(p, 1300); await noToast(p); await muzeHosts(p);
await around(p, O + "app-get-started-chat.webp", [".box:has(h3:has-text('Get started')) .chat"], { x0: 262, w: 1018, padY: 3, top: 160 });
await s.close();
