// Server code: request (line-notify), secrets, panel tour (okr-board), blocked (standup-notes).
import { open, go, shot, highlight, clear, bb, around, topBoxes } from "../app-page/common.mjs";
const C = "advanced";
// reset line-notify to "never requested" so the run is repeatable
import fs from "node:fs";
const D = "/Users/firstz/Downloads/aegis-manual-starter/stacks/" + (process.env.BASE || 4800) + "/";
const db = JSON.parse(fs.readFileSync(D + "firestore.json", "utf8")); delete db.apps["line-notify"].serverAccess; fs.writeFileSync(D + "firestore.json", JSON.stringify(db, null, 2));
try { const sec = JSON.parse(fs.readFileSync(D + "appSecrets.json", "utf8")); sec["line-notify"] = { LINE_TOKEN: {} }; fs.writeFileSync(D + "appSecrets.json", JSON.stringify(sec, null, 2)); } catch {}
const s = await open(); const p = s.page;
const SP = ".box:has(h3:text-is('Server code'))";
await go(s, "/console/app/line-notify/servercode");
let [b] = await topBoxes(p, ".tabbar");
let z = await bb(p, SP);
await highlight(p, [{ sel: ".tabbar button:has-text('Server code') >> visible=true", n: 1 }, { sel: "button:has-text('Request server-code access')", n: 2 }], { dim: true });
await shot(s, C, "srv-01-request", { clip: { x: b.x - 16, y: b.y - 14, w: b.width + 32, h: z.y + z.height - b.y + 30 } });
await clear(p);
await p.click("button:has-text('Request server-code access')"); await p.waitForTimeout(500);
await p.locator(".modal textarea").fill("Send LINE messages to the team chat when a request is approved. The LINE token must stay secret.");
b = await bb(p, ".modal");
await highlight(p, [{ sel: ".modal textarea", n: 1, pos: "r" }, { sel: ".modal-actions button:has-text('Request')", n: 2 }]);
await shot(s, C, "srv-02-reason", { clip: around(b, { padX: 20, padY: 20 }) });
await clear(p);
await p.click(".modal-actions button:has-text('Request')"); await p.waitForTimeout(1800);
b = await bb(p, SP);
await highlight(p, [{ sel: SP + " p:has-text('Approved automatically')", n: 1 }]);
await shot(s, C, "srv-03-auto", { clip: around(b) });
await clear(p);
await go(s, "/console/app/kudos-wall/servercode");
b = await bb(p, SP);
await highlight(p, [{ sel: SP + " p:has-text('Waiting for an admin')", n: 1 }]);
await shot(s, C, "srv-03-pending", { clip: around(b) });
await clear(p);
await go(s, "/console/app/line-notify/servercode");
// secrets
await p.locator(SP + " .secret-slot button:has-text('Set value')").first().click(); await p.waitForTimeout(500);
await p.locator(".modal input").fill("U0demo-line-token-7c1e");
b = await bb(p, ".modal");
await highlight(p, [{ sel: ".modal input", n: 1, pos: "r" }, { sel: ".modal-actions button:has-text('Save')", n: 2 }]);
await shot(s, C, "srv-04-secret", { clip: around(b, { padX: 20, padY: 20 }) });
await clear(p);
await p.click(".modal-actions button:has-text('Save')"); await p.waitForTimeout(1800);
b = await bb(p, SP + " .secret-slot");
await highlight(p, [{ sel: SP + " .secret-slot .secret-env >> nth=0", n: 1 }, { sel: SP + " .secret-slot .secret-env >> nth=1", n: 2 }]);
await shot(s, C, "srv-05-secret-set", { clip: around(b, { padX: 24, padY: 18 }) });
await clear(p);
// panel tour (okr-board)
await go(s, "/console/app/okr-board/servercode");
[b] = await topBoxes(p, ".seg:has-text('Access & secrets')");
z = await bb(p, SP);
await highlight(p, [{ sel: ".seg:has-text('Access & secrets')", n: 1 }, { sel: SP + " p:has-text('Access:')", n: 2, pad: 3 }, { sel: SP + " p:has-text('APIs:')", n: 3, pad: 3 }, { sel: SP + " p:has-text('Egress:')", n: 4, pad: 3 }, { sel: SP + " p:has-text('Live:')", n: 5, pad: 3 }, { sel: SP + " .secret-slot >> nth=0", n: 6 }, { sel: SP + " .secret-slot >> nth=1", n: 7 }]);
// clip starts 30 px left/above the tab bar so badge 1 is not cut
await shot(s, C, "srv-panel", { clip: { x: z.x - 30, y: b.y - 30, w: z.width + 46, h: z.y + z.height - b.y + 46 } });
await clear(p);
// blocked
await go(s, "/console/app/standup-notes/servercode");
b = await bb(p, SP);
await shot(s, C, "srv-blocked", { clip: { ...around(b), h: Math.min(b.height + 28, 260) } });
await s.close();
