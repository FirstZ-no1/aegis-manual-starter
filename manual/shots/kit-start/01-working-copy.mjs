// kit-start: Build & update tab of a submitted app (working copy + blank kit), as somchai@.
import { M, BASE, start, settle, highlight, clear, muzeHosts, noToast, around } from "../build-start/lib.mjs";
const O = M + "/img/kit-start/";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1000 });
const p = s.page;
await p.addInitScript(() => { try { localStorage.setItem("mzGuideLang", "en"); } catch {} });
await p.goto(s.console + "/console/app/equipment-loans/build"); await settle(p, 1300); await noToast(p); await muzeHosts(p);
await highlight(p, [{ sel: "[role=tablist] button:has-text('Build & update'), [role=tablist] [role=tab]:has-text('Build & update')", n: 1, pos: "tl" }, { sel: "a.btn.pri:has-text('Download working copy')", n: 2, pos: "r" }, { sel: "a.btn:has-text('Download blank kit')", n: 3, pos: "r" }]);
await around(p, O + "build-update-tab.webp", ["[role=tablist] >> nth=0", ".box:has(h3:has-text('Start this app over'))"], { x0: 262, w: 1018, padY: 30, top: 120 });
await clear(p);
// the tab in My Apps → app (download step 1: open the app)
await p.goto(s.console + "/console/myapps"); await settle(p, 1000); await noToast(p);
await highlight(p, [{ sel: ".rows .row:has(.nm:has-text('Equipment Loans'))", n: 1, pos: "tl" }], { dim: true });
await around(p, O + "open-app.webp", [".rows .row:has(.nm:has-text('Equipment Loans'))"], { x0: 262, w: 1018, padY: 16 });
await clear(p); await s.close();
