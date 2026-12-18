// build-start: empty My Apps + Create a new app form (as somchai@, non-admin builder). Creates "Equipment Loans".
import { M, BASE, start, settle, highlight, clear, capture, muzeHosts, noToast, around } from "./lib.mjs";
const O = M + "/img/build-start/";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1000 });
const p = s.page;
// a recently deleted app, for the "deleted" slug message
await fetch(s.console + "/api/apps", { method: "POST", headers: { "x-goog-authenticated-user-email": "somchai@company.co.th", "content-type": "application/json" }, body: JSON.stringify({ name: "Old Test", shortname: "old-test", description: "" }) });
await fetch(s.console + "/api/apps/old-test", { method: "DELETE", headers: { "x-goog-authenticated-user-email": "somchai@company.co.th" } });
await p.goto(s.console + "/console/myapps"); await settle(p, 1000);
await highlight(p, [{ sel: "aside .nav:has-text('Create App'), aside button:has-text('Create App')", n: 1 }, { sel: ".ph .btn.pri", n: 2 }], { dim: true });
await around(p, O + "myapps-empty.webp", ["aside", ".empty"], { x0: 0, w: 1280, padY: 16 });
await clear(p);
await p.goto(s.console + "/console/create"); await settle(p, 1000); await muzeHosts(p);
const F = (lbl) => `.field:has(> label:has-text('${lbl}'))`;
await highlight(p, [{ sel: F("App name"), n: 1, pos: "tr" }, { sel: F("Short name"), n: 2, pos: "tr" }, { sel: F("Description"), n: 3, pos: "tr" }, { sel: F("Teams"), n: 4, pos: "tr" }, { sel: F("Categories"), n: 5, pos: "tr" }, { sel: ".previewcol", n: 6, pos: "tl" }]);
await around(p, O + "create-tour.webp", [".ph h1", ".createwrap"], { x0: 250, w: 1030, padY: 14 });
await clear(p);
// name -> slug auto + availability
await p.locator(F("App name") + " input").fill("Equipment Loans"); await p.waitForTimeout(1200); await muzeHosts(p);
await highlight(p, [{ sel: F("App name") + " input", n: 1 }, { sel: F("Short name") + " .slugrow", n: 2 }, { sel: ".slughint.ok", n: 3, pos: "tr" }]);
await around(p, O + "create-name.webp", [F("App name"), F("Short name")], { x0: 258, w: 700, padY: 18 });
await clear(p);
// slug errors
const slugIn = p.locator(F("Short name") + " input");
for (const [v, f] of [["expense-tracker", "slug-taken"], ["admin", "slug-reserved"], ["old-test", "slug-deleted"], ["ab", "slug-invalid"]]) {
  await slugIn.fill(v); await p.waitForTimeout(1100); await muzeHosts(p);
  await around(p, O + f + ".webp", [F("Short name")], { x0: 258, w: 700, padY: 10 });
}
await slugIn.fill("equipment-loans"); await p.waitForTimeout(1100); await muzeHosts(p);
// description
await p.locator(F("Description") + " textarea").fill("Track who borrowed office equipment and when it comes back.");
await highlight(p, [{ sel: F("Description") + " textarea", n: 1 }, { sel: F("Description") + " .hint", n: 2, pos: "tl" }, { sel: ".scard.preview", n: 3, pos: "tl" }]);
await around(p, O + "create-desc.webp", [F("Description"), ".scard.preview"], { x0: 258, w: 1010, padY: 18 });
await clear(p);
// teams dialog
await p.click(".lanefield"); await settle(p, 500);
const modal = p.locator(".modal, [role=dialog]").first();
await highlight(p, [{ sel: "text=Finance >> visible=true >> nth=-1", n: 1, pos: "l" }, { sel: "text=included via Finance", n: 2, pos: "r" }, { sel: "button:has-text('Done')", n: 3, pos: "r" }]);
await around(p, O + "create-teams.webp", [modal], { pad: 30 });
await clear(p);
await p.click("button:has-text('Done')"); await settle(p, 500);
// category + create
await p.locator(F("Categories") + " .chip:has-text('Budgeting')").click();
await highlight(p, [{ sel: F("Categories") + " .chips", n: 1 }, { sel: ".createwrap .btn.pri", n: 2 }], { dim: true });
await around(p, O + "create-submit.webp", [F("Teams"), ".createwrap .btn.pri"], { x0: 258, w: 700, padY: 18 });
await clear(p);
await noToast(p);
await p.click(".createwrap .btn.pri"); await p.waitForURL(/console\/app\//, { timeout: 10000 }); await settle(p, 1500);
console.log("URL", p.url());
await s.close();
