// Overview stepper + request go-live + cancel (asset-log: live with an update on staging). Ends where it started.
import { open, go, shot, highlight, clear, bb, around, fastShot } from "./common.mjs";
const C = "app-page";
const s = await open(); const p = s.page;
await go(s, "/console/app/asset-log");
const STEP = ".box:has-text('Go-live requested')";
let b = await bb(p, STEP);
await highlight(p, [{ sel: "button:has-text('Request go-live for this update')", n: 1, pos: "r" }], { dim: true });   // badge right of the button, off the text
await shot(s, C, "golive-01-button", { clip: around(b) });
await clear(p);
await p.click("button:has-text('Request go-live for this update')"); await p.waitForTimeout(700);
let m = await bb(p, ".modal");
await highlight(p, [{ sel: ".modal .seg, .modal [role=tablist]", n: 1 }, { sel: ".modal button:has-text('Request go-live')", n: 2 }]);
await shot(s, C, "golive-02-dialog", { clip: around(m, { padX: 20, padY: 20 }) });
await clear(p);
await p.click(".modal button:has-text('Request go-live')"); await p.waitForTimeout(2500);
b = await bb(p, STEP);
await highlight(p, [{ sel: STEP + " button:has-text('Cancel request')", n: 1, pos: "r" }]);
await shot(s, C, "golive-03-requested", { clip: around(b) });
await clear(p);
// cancel the request
await p.click("button:has-text('Cancel request')"); await p.waitForTimeout(600);
m = await bb(p, ".modal");
await highlight(p, [{ sel: ".modal button:has-text('Cancel request')", n: 1 }]);
await shot(s, C, "golive-04-cancel", { clip: around(m, { padX: 20, padY: 20 }) });
await clear(p);
await p.click(".modal button:has-text('Cancel request')"); await p.waitForTimeout(1500);
// live stepper (okr-board)
await go(s, "/console/app/okr-board");
b = await bb(p, ".box:has-text('Live in the Store')");
await shot(s, C, "stepper-live", { clip: around(b) });
await s.close();
