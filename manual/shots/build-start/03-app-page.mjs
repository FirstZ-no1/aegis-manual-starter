// build-start: the new app's page — Get started (EN + ไทย), tabs, Draft, Delete dialog.
// NOTE: run right after 01-create.mjs, while Equipment Loans is still an unsubmitted draft (Get started only shows then).
import { M, BASE, start, settle, highlight, clear, muzeHosts, noToast, around } from "./lib.mjs";
const O = M + "/img/build-start/";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1100 });
const p = s.page;
await p.addInitScript(() => { try { localStorage.setItem("mzGuideLang", "en"); } catch {} });
await p.goto(s.console + "/console/app/equipment-loans"); await settle(p, 1500); await muzeHosts(p);
console.log((await p.locator("body").innerText()).slice(0, 1500));
const box = p.locator(".box:has(h3:has-text('Get started'))");
await highlight(p, [{ sel: ".ph h1", n: 1, pos: "tl" }, { sel: ".ph .pill", n: 2, pos: "tr" }, { sel: "[role=tablist] >> nth=0", n: 3, pos: "tl" }, { sel: ".langtoggle", n: 4, pos: "tr" }, { sel: "a.btn.pri:has-text('Download the kit')", n: 5, pos: "r" }]);
await around(p, O + "app-get-started-tour.webp", [".ph", box], { x0: 250, w: 1030, padY: 12 });
await clear(p);
// chat sample, then "Already built an app?" (two shots: together they are taller than the viewport)
await around(p, O + "app-get-started-chat.webp", [".box:has(h3:has-text('Get started')) .chat"], { x0: 250, w: 1030, padY: 16, top: 140 });
await around(p, O + "app-already-built.webp", [".box:has(h3:has-text('Already built an app?'))"], { x0: 250, w: 1030, padY: 14, top: 140 });
// Thai
await p.click(".langtoggle button:has-text('ไทย')"); await settle(p, 400); await muzeHosts(p);
await highlight(p, [{ sel: ".langtoggle button:has-text('ไทย')", n: 1, pos: "tr" }, { sel: "a.btn.pri", n: 2, pos: "r" }]);
await around(p, O + "app-get-started-th.webp", [".box:has(h3:has-text('เริ่มต้นใช้งาน'))"], { x0: 250, w: 1030, padY: 12 });
await clear(p);
await p.click(".langtoggle button:has-text('EN')");
// Delete
await highlight(p, [{ sel: ".ph .btn.danger", n: 1, pos: "l" }], { dim: true });
await around(p, O + "app-delete-btn.webp", [".ph"], { x0: 250, w: 1030, padY: 12 });
await clear(p);
await p.click(".ph .btn.danger"); await settle(p, 500);
const dlg = p.locator(".modal, [role=dialog]").first();
console.log("DELETE", await dlg.innerText());
await around(p, O + "app-delete-dialog.webp", [dlg], { pad: 24 });
await s.close();
