// build-start: re-shoot of the Delete button on an unsubmitted app (Receipt Scanner, somchai@ is a builder).
import { M, BASE, start, settle, highlight, clear, muzeHosts, noToast, around } from "./lib.mjs";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 900 });
const p = s.page;
await p.goto(s.console + "/console/app/receipt-scanner"); await settle(p, 1300); await noToast(p); await muzeHosts(p);
await highlight(p, [{ sel: ".ph .btn.danger", n: 1, pos: "l" }], { dim: true });
await around(p, M + "/img/build-start/app-delete-btn.webp", [".ph"], { x0: 262, w: 1018, padY: 26 });
await clear(p); await s.close();
