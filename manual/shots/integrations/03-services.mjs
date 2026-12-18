import { open, go, highlight, clear, shot, rect, around, toTop } from "./h.mjs";
const s = await open("picha@company.co.th", 1100); const p = s.page;
const main = async () => ({ x: 300, width: 940 });
const pageShot = async (name, lastSel, extra = 24) => { const m = await main(); const l = await rect(p, lastSel); await shot(p, name, { x: Math.round(m.x), y: 64, w: Math.min(940, Math.round(m.width)), h: Math.round(l.y + l.height - 64 + extra) }); };
// OCR
await go(s, "/console/ocrsettings");
await highlight(p, [{ sel: ".box:has(.lbl:text-is('OCR enabled')) .sw", n: 1, pos: "tl" }, { text: "Default language hints", n: 2, pos: "tl" }, { text: "Per-app quota (calls/mo)", n: 3, pos: "tl" }, { sel: "button:text-is('Save OCR settings')", n: 4, pos: "r" }]);
await pageShot("integrations/ocr-01", "button:text-is('Save OCR settings')");
// Audio
await go(s, "/console/audiosvc");
await highlight(p, [{ sel: ".box:has(.lbl:text-is('Audio transcription enabled')) .sw", n: 1, pos: "tl" }, { sel: ".box:has(h3:text-is('OpenAI API key')) h3", n: 2, pos: "tl" }]);
await pageShot("integrations/audio-01-key", ".box:has(h3:text-is('OpenAI API key'))", 16);
await clear(p);
const mb = p.locator(".box:has(h3:text-is('Models apps may use'))"); await toTop(p, mb, 70);
await highlight(p, [{ sel: "button:text-is('Make default') >> nth=0", n: 1, pos: "tl" }, { sel: "button:text-is('Save models')", n: 2, pos: "r" }], { dim: true });
await shot(p, "integrations/audio-02-models", around([await rect(p, mb)], { l: 40, t: 8, r: 16, b: 8, top: 60 }));
await clear(p);
const qb = p.locator(".box:has(h3:text-is('Quotas'))"); await toTop(p, qb, 70);
await highlight(p, [{ sel: "button:text-is('Save quotas')", n: 1, pos: "r" }], { dim: true });
await shot(p, "integrations/audio-03-quotas", around([await rect(p, qb)], { l: 16, t: 8, r: 16, b: 8, top: 60 }));
await clear(p);
// Storage + DB
await go(s, "/console/storagesvc");
await highlight(p, [{ text: "Live (GB)", n: 1, pos: "tl" }, { text: "Staging (GB)", n: 2, pos: "tl" }, { sel: "button:text-is('Save defaults')", n: 3, pos: "r" }]);
await pageShot("integrations/storage-01", "button:text-is('Save defaults')");
await go(s, "/console/dbsvc");
await highlight(p, [{ sel: ".box:has(h3) input", n: 1, pos: "tl" }, { sel: "button:text-is('Save default')", n: 2, pos: "r" }]);
await pageShot("integrations/db-01", "button:text-is('Save default')");
// Email
await go(s, "/console/emailsvc");
await highlight(p, [{ sel: ".box:has(.lbl:text-is('Email service')) .sw", n: 1, pos: "tl" }, { text: "Quotas (emails / month)", n: 2, pos: "tl" }, { sel: ".notifrow", n: 3, pos: "tl" }, { sel: "button:text-is('Send test')", n: 4, pos: "r" }, { sel: "button:text-is('Save email service')", n: 5, pos: "r" }]);
await pageShot("integrations/email-01", "button:text-is('Save email service')");
await clear(p);
await p.locator(".notifrow input").uncheck(); await p.waitForTimeout(500);
{ const b = p.locator(".box:has(h3:text-is('Credential'))"); await toTop(p, b, 70); await shot(p, "integrations/email-02-own", around([await rect(p, b)], { l: 16, t: 8, r: 16, b: 8, top: 60 })); }
await p.reload(); await p.waitForTimeout(2500);
await p.locator(".box:has(.lbl:text-is('Email service')) .sw").click(); await p.waitForTimeout(600);
await shot(p, "integrations/email-03-off", around([await rect(p, ".modal")], { l: 16, t: 16, r: 16, b: 16, top: 0 }));
await p.locator(".modal button:text-is('Cancel')").click();
// Google Workspace
await go(s, "/console/googlesvc");
await highlight(p, [{ sel: ".box .sw", n: 1, pos: "tl" }, { text: "Service account address", n: 2, pos: "tl" }, { text: "How a builder connects a Sheet, Doc, folder, or calendar", n: 3, pos: "tl" }]);
await pageShot("integrations/google-01", ".box >> nth=0", 16);
await clear(p);
// Google Picker
await go(s, "/console/drivesvc");
await highlight(p, [{ sel: "button:text-is('Setup guide')", n: 1, pos: "tl" }, { text: "OAuth client ID", n: 2, pos: "l" }, { text: "API key", n: 3, pos: "l" }, { sel: ".box .sw", n: 4, pos: "tl" }, { sel: ".box button:text-is('Save')", n: 5, pos: "r" }]);
await pageShot("integrations/gpicker-01", ".box button:text-is('Save')");
await clear(p);
// OneDrive Picker
await go(s, "/console/mspickersvc");
await highlight(p, [{ sel: "button:text-is('Setup guide')", n: 1, pos: "tl" }, { text: "Application (client) ID", n: 2, pos: "l" }, { text: "Directory (tenant) ID", n: 3, pos: "l", exact: false }, { sel: ".box .sw", n: 4, pos: "tl" }, { sel: ".box button:text-is('Save')", n: 5, pos: "r" }]);
await pageShot("integrations/odpicker-01", ".box button:text-is('Save')");
await clear(p);
// Assistant connector
await go(s, "/console/mcpsvc");
await highlight(p, [{ sel: ".box:has(.lbl:text-is('Assistant connector')) .sw", n: 1, pos: "tl" }, { text: "Connector address", n: 2, pos: "tl", pad: 3 }, { text: "Connected members", n: 3, pos: "tl" }]);
await pageShot("integrations/mcp-01", ".box:has(h3:text-is('Connected members'))", 16);
await clear(p);
const ab = p.locator(".box:has(h3:text-is('Actions in apps'))"); await toTop(p, ab, 70);
await highlight(p, [{ sel: ".box:has(h3:text-is('Actions in apps')) .sw", n: 4, pos: "tl" }, { sel: "input[aria-label='Assistant submits per app per day']", n: 5, pos: "tl" }, { sel: "button:text-is('Disconnect all')", n: 6, pos: "r" }]);
await shot(p, "integrations/mcp-02", around([await rect(p, ab), await rect(p, "button:text-is('Disconnect all')")], { l: 40, t: 8, r: 16, b: 16, top: 60 }));
await clear(p);
// App APIs
await go(s, "/console/apisvc");
await highlight(p, [{ sel: ".box .sw", n: 1, pos: "tl" }, { text: "Apps that can be called", n: 2, pos: "tl" }]);
await pageShot("integrations/api-01", ".box >> nth=1", 16);
await s.close();
