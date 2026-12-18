// Banners and states on the Overview tab.
import { open, go, shot, highlight, clear, bb, around } from "./common.mjs";
const C = "app-page";
const s = await open(); const p = s.page;
await go(s, "/console/app/okr-board");
let b = await bb(p, ".box.attn");
await shot(s, C, "banner-failing", { clip: around(b) });
await go(s, "/console/app/time-tracker");
let a = await bb(p, ".ph"); b = await bb(p, ".box:has(h3:text-is('Changes requested'))");
await highlight(p, [{ sel: ".box:has(h3:text-is('Changes requested'))", n: 1 }, { sel: ".ph .phactions button:has-text('Delete')", n: 2, pos: "l" }]);
await shot(s, C, "state-changes-requested", { clip: { x: a.x - 16, y: a.y - 14, w: a.width + 32, h: b.y + b.height - a.y + 30 } });
await clear(p);
await go(s, "/console/app/wfh-planner");
b = await bb(p, ".box:has-text('Security scan failed')");
await shot(s, C, "state-scan-failed", { clip: around(b) });
await go(s, "/console/app/receipt-scanner");
a = await bb(p, ".ph"); b = await bb(p, ".box.danger");
await highlight(p, [{ sel: ".box.danger", n: 1 }, { sel: ".ph .phactions button:has-text('Delete')", n: 2, pos: "l" }]);
await shot(s, C, "state-draft", { clip: { x: a.x - 30, y: a.y - 14, w: a.width + 46, h: b.y + b.height - a.y + 30 } });   // 30 px left so badge 1 is not cut
await clear(p);
await p.click(".ph button:has-text('Delete')"); await p.waitForTimeout(600);
b = await bb(p, ".modal");
await highlight(p, [{ sel: ".modal input", n: 1 }, { sel: ".modal-actions button.danger, .modal-actions button:has-text('Delete')", n: 2 }]);
await shot(s, C, "delete-dialog", { clip: around(b, { padX: 20, padY: 20 }) });
await clear(p); await p.click(".modal-actions button:has-text('Cancel')");
await go(s, "/console/app/payroll-peek");
b = await bb(p, ".box:has(h3:text-is('Who can see it'))");
await shot(s, C, "access-locked", { clip: { ...around(b), h: 300 } });
await s.close();
