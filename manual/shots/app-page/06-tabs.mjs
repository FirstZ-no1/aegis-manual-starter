// One shot per tab (builder view). Usage: node 06-tabs.mjs [name ...] to redo only some.
import { open, go, shot, highlight, clear, bb, around, topBoxes } from "./common.mjs";
const C = "app-page";
const only = process.argv.slice(2);
const s = await open(); const p = s.page;
// name, app, tab, crop-from selector, crop-to selector (optional), highlights, max height
const L = [
  ["testing", "asset-log", "testing", ".box:has(h3:has-text('Staging preview'))", ".box:has(h3:text-is('Testers'))", [{ sel: "a:has-text('Open staging')", n: 1 }, { sel: "button:has-text('Publish this update')", n: 2 }, { sel: ".box:has(h3:text-is('Testers')) input", n: 3 }]],
  ["build-continue", "okr-board", "build", ".box:has(h3:has-text('Continue building'))", ".box:has(h3:has-text('Start this app over'))", [{ sel: "a:has-text('Download working copy')", n: 1 }, { sel: ".langtoggle", n: 2, pos: "l" }, { sel: "a:has-text('Download blank kit')", n: 3 }]],
  ["build-getstarted", "receipt-scanner", "build", ".box:has(h3:has-text('Get started'))", null, [{ sel: "a:has-text('Download the kit')", n: 1 }], 640],
  ["usage-storage", "expense-tracker", "usage", ".box:has(h3:has-text('File storage'))", ".box:has(h3:has-text('Database'))", []],
  ["usage-meters", "expense-tracker", "usage", ".box:has(h3:text-is('AI'))", ".box:has(h3:has-text('Audio transcription'))", [{ sel: ".box:has(h3:text-is('AI'))", n: 1 }]],
  ["personal-data", "meeting-rooms", "personaldata", ".box:has(h3:has-text('Personal data'))", null, []],
  ["visitors", "lunch-vote", "publicaccess", ".box:has(h3:has-text('Visitors without'))", ".box:has(h3:has-text('Link for visitors'))", []],
  ["history", "asset-log", "history", ".box:has(h3:has-text('Version history'))", null, [], 520],
  ["analytics", "okr-board", "analytics", ".box:has(h3:text-is('Usage'))", null, []],
  ["insights", "okr-board", "insights", ".tabbar", null, [], 760],
  ["docs", "okr-board", "docs", ".box:has(h3:has-text('Documents')), .box:has-text('No documentation')", null, []],
  ["connections", "expense-tracker", "connections", ".tabbar", null, [], 620],
  ["arsenals", "expense-tracker", "arsenals", ".box:has(h3:text-is('Arsenals'))", null, []],
  ["data-in", "asset-log", "datasharing", ".box:has(h3:has-text('Requests to use this app'))", null, [{ sel: "button:has-text('Approve')", n: 1 }, { sel: "button:has-text('Decline')", n: 2 }]],
  ["data-out", "okr-board", "datasharing", ".box:has(h3:has-text('requests for other apps'))", null, [{ sel: "button:has-text('Withdraw')", n: 1 }], 520],
  ["assistant", "okr-board", "assistant", ".tabbar", null, [{ sel: "button:has-text('Turn all on')", n: 1 }], 900],
  ["api", "okr-board", "api", ".tabbar", null, [{ sel: "button:has-text('Create a key')", n: 1 }], 840],
];
for (const [name, app, tab, top, bot, hl, maxH] of L) {
  if (only.length && !only.includes(name)) continue;
  await go(s, `/console/app/${app}/${tab}`); await p.waitForTimeout(800);
  if (hl.length) await highlight(p, hl);
  const [a, z] = await topBoxes(p, top, bot);
  let h = z.y + z.height - a.y + 28; if (maxH) h = bot ? Math.min(h, maxH) : maxH;
  await shot(s, C, "tab-" + name, { clip: { x: a.x - 16, y: a.y - 14, w: Math.max(a.width, z.width) + 32, h } });
  await clear(p);
}
await s.close();
