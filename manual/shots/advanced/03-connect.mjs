// Google resources, Microsoft 365, AI/audio states, data decline.
import { open, go, shot, highlight, clear, bb, around, topBoxes, fixUrls } from "../app-page/common.mjs";
const C = "advanced";
const s = await open(); const p = s.page;
await go(s, "/console/app/expense-tracker/google");
const GB = ".box:has(h3:text-is('Google resources'))";
let [a, z] = await topBoxes(p, GB, GB);
await highlight(p, [{ sel: GB + " button:has-text('Copy') >> nth=0", n: 1 }, { sel: GB + " button:has-text('Test') >> nth=0", n: 2 }, { sel: GB + " button:has-text('Remove') >> nth=0", n: 3 }, { sel: GB + " button:has-text('Disconnect all')", n: 4 }]);
if (!process.argv.includes("skip")) await shot(s, C, "google-list", { clip: { x: a.x - 16, y: a.y - 14, w: a.width + 32, h: a.height + 28 } });   // whole box, last row included
await clear(p);
const inputs = p.locator(GB + " input");
const n = await inputs.count();
await inputs.nth(n - 2).fill("https://docs.google.com/spreadsheets/d/1DemoCostCentres_0007/edit");
await inputs.nth(n - 1).fill("Cost centres");
const add = p.locator(GB + " button:text-is('Add')");
const ab = await add.boundingBox();
await highlight(p, [{ sel: GB + " button:text-is('Add')", n: 2, pos: "r" }]);
await p.evaluate((y) => scrollTo(0, scrollY + y - 300), ab.y); await p.waitForTimeout(200);
const ab2 = await add.boundingBox();
await shot(s, C, "google-add", { clip: { x: a.x - 16, y: ab2.y - 190, w: a.width + 32, h: 250 } });
await clear(p);
await add.click(); await p.waitForTimeout(2000); await fixUrls(p);
const ab3 = await add.boundingBox();
await shot(s, C, "google-add-result", { clip: { x: a.x - 16, y: Math.max(0, ab3.y - 260), w: a.width + 32, h: 320 } });
// Microsoft: a connection to ask for
await go(s, "/console/app/line-notify/microsoft");
const MB = ".box:has(h3:text-is('Microsoft 365'))";
let b = await bb(p, MB);
await highlight(p, [{ sel: MB + " button:has-text('Request access') >> nth=0", n: 1 }], { dim: true });
await shot(s, C, "ms-01-request", { clip: around(b) });
await clear(p);
await go(s, "/console/app/expense-tracker/microsoft");
b = await bb(p, MB);
await shot(s, C, "ms-02-approved", { clip: around(b) });
// AI states
for (const [app, name] of [["kudos-wall", "ai-pending"], ["okr-board", "ai-revoked"]]) {
  await go(s, `/console/app/${app}/usage`);
  b = await bb(p, ".box:has(h3:text-is('AI'))");
  await shot(s, C, name, { clip: around(b) });
}
await go(s, "/console/app/okr-board/usage");
b = await bb(p, ".box:has(h3:has-text('Audio transcription'))");
await shot(s, C, "audio-none", { clip: around(b) });
// data: decline dialog (asset-log)
await go(s, "/console/app/asset-log/datasharing");
await p.click("button:has-text('Decline')"); await p.waitForTimeout(500);
b = await bb(p, ".modal");
await shot(s, C, "data-decline", { clip: around(b, { padX: 20, padY: 20 }) });
await p.click(".modal-actions button:has-text('Cancel')");
await s.close();
