// kit-workflow: request go-live for Equipment Loans, the waiting stepper, and the reviewer's card (cropped).
import { M, BASE, start, settle, highlight, clear, capture, muzeHosts, noToast, around } from "../build-start/lib.mjs";
const O = M + "/img/kit-workflow/";
if (process.argv[2] !== "review") {
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1000 });
const p = s.page; const stepper = ".box:has(.steps)";
await p.goto(s.console + "/console/app/equipment-loans"); await settle(p, 1300); await noToast(p);
await p.click(stepper + " button:has-text('Request go-live')"); await settle(p, 600);
await highlight(p, [{ sel: ".modal .seg", n: 1, pos: "tl" }, { sel: ".modal .btn.pri", n: 2, pos: "tr" }]);
await capture(p, O + "golive-dialog.webp", { sel: ".modal", margin: 24 }).then((r) => console.log("golive-dialog", r.w, r.h));
await clear(p);
await p.click(".modal .btn.pri"); await settle(p, 1500); await noToast(p);
await highlight(p, [{ sel: ".step.active", n: 1, pos: "tl" }, { sel: stepper + " button:has-text('Cancel request')", n: 2, pos: "bl" }]);
await around(p, O + "golive-waiting.webp", [stepper], { x0: 262, w: 1018, padY: 30 });
await clear(p); await s.close();
}
// reviewer (admin) — crop to the queue card only
const a = await start({ base: BASE, persona: "picha@company.co.th", height: 1000 });
await a.page.goto(a.console + "/console/review"); await settle(a.page, 1500); await noToast(a.page);
const card = a.page.locator(".revitem:has-text('Equipment Loans')").first();
console.log("CARD", await card.innerText());
await around(a.page, O + "reviewer-card.webp", [card], { pad: 14, top: 120 });
await a.close();
