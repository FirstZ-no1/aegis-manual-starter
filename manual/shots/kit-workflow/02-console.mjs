// kit-workflow: what the console shows after submits (as somchai@), plus the reviewer's card (cropped, no admin chrome).
import { M, BASE, start, settle, highlight, clear, capture, muzeHosts, noToast, around } from "../build-start/lib.mjs";
const O = M + "/img/kit-workflow/";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1000 });
const p = s.page;
const go = async (path) => { await p.goto(s.console + path); await settle(p, 1300); await noToast(p); await muzeHosts(p); };
const stepper = ".box:has(.steps)";
const FROM = process.argv[2] || "all";
if (FROM === "all") {
await go("/console/app/equipment-loans");
await highlight(p, [{ sel: ".step.active", n: 1, pos: "tl" }, { sel: stepper + " button:has-text('Preview staging')", n: 2, pos: "bl" }, { sel: stepper + " button:has-text('Request go-live')", n: 3, pos: "br" }]);
await around(p, O + "after-submit.webp", [stepper], { x0: 262, w: 1018, padY: 30 });
await clear(p);
// version history
await go("/console/app/equipment-loans/history");
const vh = ".box:has(h3:has-text('Version history'))";
await highlight(p, [{ text: "v-1797519811-42tn", n: 1, pos: "l", pad: 3 }, { text: "เพิ่มคำอธิบายสั้น ๆ ใต้ปุ่มบันทึกการยืม", n: 2, pos: "r", pad: 3 }]);
await around(p, O + "version-history.webp", [vh], { x0: 262, w: 1018, padY: 12 });
await clear(p);
// personal data
await go("/console/app/equipment-loans/personaldata");
await around(p, O + "personal-data.webp", [".box:has(h3:has-text('Personal data'))"], { x0: 262, w: 1018, padY: 12 });
// testing
await go("/console/app/equipment-loans/testing");
console.log("TESTING", (await p.locator("body").innerText()).split("Version history").pop().slice(0, 900));
await highlight(p, [{ sel: "a:has-text('Open staging')", n: 1, pos: "bl" }, { sel: "button:has-text('Go Live')", n: 2, pos: "br" }]);
await around(p, O + "testing-tab.webp", [".box:has(h3:has-text('Staging preview'))", ".box:has(h3:has-text('Testers'))"], { x0: 262, w: 1018, padY: 12 });
await clear(p);
}
// scanning / scan failed / changes requested / update on staging
await go("/console/app/visitor-pass/overview");
await around(p, O + "scan-running.webp", [".box:has(h3:has-text('Security scan running'))"], { x0: 262, w: 1018, padY: 12 });
await go("/console/app/shift-swap/overview");
const sf = ".box:has(h3:has-text('Security scan failed'))";
await highlight(p, [{ sel: sf + " h3", n: 1, pos: "tl", pad: 3 }, { sel: sf + " .sub >> nth=0", n: 2, pos: "l", pad: 3 }]);
await around(p, O + "scan-failed.webp", [sf], { x0: 262, w: 1018, padY: 12 });
await clear(p);
await go("/console/app/time-tracker/overview");
await around(p, O + "changes-requested.webp", [".box:has(h3:has-text('Changes requested'))"], { x0: 262, w: 1018, padY: 12 });
await go("/console/app/asset-log");
await highlight(p, [{ sel: ".step.active", n: 1, pos: "tl" }, { sel: stepper + " a:has-text('Open app')", n: 2, pos: "bl" }, { sel: stepper + " button:has-text('Request go-live for this update')", n: 3, pos: "br" }]);
await around(p, O + "update-on-staging.webp", [stepper], { x0: 262, w: 1018, padY: 30 });
await clear(p);
// request go-live for Equipment Loans (dialog, then the waiting stepper)
await go("/console/app/equipment-loans");
await p.click(stepper + " button:has-text('Request go-live')"); await settle(p, 600);
const dlg = p.locator(".modal, [role=dialog]").first();
console.log("DIALOG", await dlg.innerText());
await capture(p, O + "golive-dialog.webp", { sel: ".modal", margin: 20 }).then((r) => console.log("golive-dialog", r.w, r.h));
await s.close();
