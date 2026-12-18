import { open, go, highlight, clear, shot, rect, around, toTop } from "../integrations/h.mjs";
const s = await open("picha@company.co.th", 1100); const p = s.page;
const W = { x: 300, w: 940 };
const full = async (name, lastSel, extra = 24) => { const l = await rect(p, lastSel); await shot(p, name, { x: W.x, y: 64, w: W.w, h: Math.round(l.y + l.height - 64 + extra) }); };
const fld = (lab) => `.field:has(> label:text-is('${lab}')) .inp`;
// list (empty) — via Integrations > Data
await go(s, "/console/integrations");
await highlight(p, [{ sel: ".intg-card:has(h3:text-is('Data'))", n: 1, pos: "l" }]);
{ const r = await rect(p, ".intg-card:has(h3:text-is('Data'))"); await shot(p, "datasets/01-card", around([r], { l: 60, t: 40, r: 200, b: 30, top: 0 })); }
await clear(p);
await go(s, "/console/refdata");
await highlight(p, [{ sel: "button:text-is('New dataset')", n: 1, pos: "l" }]);
await full("datasets/02-empty", ".empty", 30);
await clear(p);
// sheet
await p.click("button:text-is('New dataset')"); await p.waitForTimeout(1200);
await p.fill(fld("Key"), "branches"); await p.fill(fld("Label"), "Branches");
await p.fill(fld("Google Sheet URL"), "https://docs.google.com/spreadsheets/d/1CompanyBranchSheet000000000001/edit");
await p.fill(fld("Range"), "Branches!A:D"); await p.waitForTimeout(300);
await highlight(p, [{ sel: fld("Key"), n: 1, pos: "l" }, { sel: fld("Label"), n: 2, pos: "r" }, { sel: ".seg", n: 3, pos: "l" }, { text: "Share it with this address", n: 4, pos: "l" }, { sel: fld("Google Sheet URL"), n: 5, pos: "l" }, { sel: fld("Range"), n: 6, pos: "l" }]);
await full("datasets/03-sheet", fld("Range"), 30);
await clear(p);
const sc = p.locator(".field:has(> label:text-is('Which apps can use this'))"); await toTop(p, sc, 90);
await highlight(p, [{ sel: ".field:has(> label:text-is('Which apps can use this'))", n: 1, pos: "l" }, { sel: "label:has-text('Available to external users')", n: 2, pos: "l" }, { sel: "button:text-is('Check & save')", n: 3, pos: "tl" }]);
{ const a = await rect(p, ".field:has(> label:text-is('Which apps can use this'))"); const b = await rect(p, "button:text-is('Check & save')"); await shot(p, "datasets/04-scope", around([a, b], { l: 50, t: 20, r: 30, b: 20, minW: 940, top: 60 })); }
await clear(p);
await p.click("button:text-is('Check & save')"); await p.waitForTimeout(2500);
await shot(p, "datasets/05-saved", { x: 300, y: 0, w: 940, h: 420 });
// calendar
await p.click("button:text-is('New dataset')"); await p.waitForTimeout(1200);
await p.fill(fld("Key"), "holidays"); await p.fill(fld("Label"), "Company holidays");
await p.click(".seg button:has-text('Google Calendar')"); await p.waitForTimeout(300);
await p.fill(fld("Calendar ID"), "c_companyholidays@group.calendar.google.com"); await p.waitForTimeout(300);
await highlight(p, [{ sel: ".seg button:has-text('Google Calendar')", n: 1, pos: "tl" }, { sel: fld("Calendar ID"), n: 2, pos: "l" }]);
await full("datasets/06-calendar", fld("Calendar ID"), 60);
await clear(p);
await p.click("button:text-is('Check & save')"); await p.waitForTimeout(2500);
// api
await p.click("button:text-is('New dataset')"); await p.waitForTimeout(1200);
await p.fill(fld("Key"), "products"); await p.fill(fld("Label"), "Products");
await p.click(".seg button:has-text('API')"); await p.waitForTimeout(300);
await p.fill(".field:has(> label:text-is('Endpoint URL (GET)')) .inp", "https://api.company.co.th/v1/products");
await p.click("button:has-text('+ Add header')"); await p.waitForTimeout(300);
await p.fill("input[placeholder='Authorization']", "Authorization"); await p.fill("input[placeholder='Bearer …']", "Bearer demo-token");
await p.click("button:text-is('Test request')"); await p.waitForTimeout(2500);
await highlight(p, [{ sel: ".field:has(> label:text-is('Paste a curl command (optional)'))", n: 1, pos: "l" }, { sel: ".field:has(> label:text-is('Endpoint URL (GET)')) .inp", n: 2, pos: "l" }, { sel: ".field:has(> label:text-is('Headers'))", n: 3, pos: "l" }, { sel: "button:text-is('Test request')", n: 4, pos: "r" }]);
{ const a = await rect(p, ".field:has(> label:text-is('Paste a curl command (optional)'))"); const b = await rect(p, "button:text-is('Test request')"); await toTop(p, p.locator(".field:has(> label:text-is('Paste a curl command (optional)'))"), 80);
  const a2 = await rect(p, ".field:has(> label:text-is('Paste a curl command (optional)'))"); const b2 = await rect(p, "button:text-is('Test request')"); await shot(p, "datasets/07-api", around([a2, b2], { l: 50, t: 16, r: 30, b: 16, minW: 940, top: 60 })); }
await clear(p);
const lf = p.locator("text=Lists found in the response"); await toTop(p, lf, 80);
await p.waitForTimeout(300);
await highlight(p, [{ text: "Lists found in the response", n: 1, pos: "l" }]);
{ const a = await rect(p, "text=Lists found in the response"); const pv = p.locator(".lbl:has-text('Preview')").last(); const b = (await pv.count()) ? await rect(p, ".lbl:has-text('Preview') >> nth=-1") : a; const t = p.locator("table").last(); const c = (await t.count()) ? await rect(p, "table >> nth=-1") : b;
  await shot(p, "datasets/08-api-test", around([a, b, c], { l: 50, t: 16, r: 30, b: 20, minW: 940, top: 60 })); }
await clear(p);
await p.click("button:text-is('Check & save')"); await p.waitForTimeout(2500);
// list
await go(s, "/console/refdata");
await highlight(p, [{ sel: ".row >> nth=0 .info", n: 1, pos: "l" }, { sel: ".row >> nth=0 a.btn", n: 2, pos: "tl" }, { sel: ".row >> nth=0 button:text-is('Preview rows')", n: 3, pos: "tl" }, { sel: ".row >> nth=0 button:text-is('Edit')", n: 4, pos: "tl" }, { sel: ".row >> nth=0 button:text-is('Delete')", n: 5, pos: "r" }]);
await full("datasets/09-list", ".rows", 30);
await clear(p);
await p.click(".row >> nth=0 >> button:text-is('Preview rows')"); await p.waitForTimeout(1500);
await shot(p, "datasets/10-preview", around([await rect(p, ".modal")], { l: 12, t: 12, r: 12, b: 12, top: 0 }));
await p.keyboard.press("Escape"); await p.waitForTimeout(300);
if (await p.locator(".modal").count()) await p.click(".modal button:text-is('Close')");
await p.click(".row >> nth=0 >> .info"); await p.waitForTimeout(1500);
await full("datasets/11-usage", ".box >> nth=-1", 30).catch(async () => shot(p, "datasets/11-usage", { x: 300, y: 64, w: 940, h: 400 }));
await go(s, "/console/refdata");
await p.click(".row >> nth=0 >> button:text-is('Delete')"); await p.waitForTimeout(700);
await shot(p, "datasets/12-delete", around([await rect(p, ".modal")], { l: 12, t: 12, r: 12, b: 12, top: 0 }));
await p.click(".modal button:text-is('Cancel')");
// excel form (not saved)
await p.click("button:text-is('New dataset')"); await p.waitForTimeout(1200);
await p.click(".seg button:has-text('Excel')"); await p.waitForTimeout(400);
await highlight(p, [{ sel: ".seg button:has-text('Excel')", n: 1, pos: "tl" }, { sel: fld("Excel file link (SharePoint)"), n: 2, pos: "l" }]);
await full("datasets/13-excel", fld("Excel file link (SharePoint)"), 120);
await s.close();
