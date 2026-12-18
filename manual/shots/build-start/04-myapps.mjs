// build-start: My Apps list as somchai@ (builder of Equipment Loans + several seeded apps in every state).
import { M, BASE, start, settle, highlight, clear, capture, muzeHosts, noToast, around } from "./lib.mjs";
const O = M + "/img/build-start/";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1300 });
const p = s.page;
await p.goto(s.console + "/console/myapps"); await settle(p, 1500); await noToast(p);
const row = (name) => `.rows .row:has(.nm:has-text('${name}'))`;
// tour
await highlight(p, [{ sel: ".ph .btn.pri", n: 1, pos: "tl" }, { sel: ".search2", n: 2, pos: "tl" }, { sel: ".listbar > :nth-child(2)", n: 3, pos: "tl" }, { sel: ".listbar > :nth-child(3)", n: 4, pos: "tr" }, { sel: ".rows .row >> nth=0", n: 5, pos: "tl" }]);
await around(p, O + "myapps-tour.webp", [".ph", ".rows .row >> nth=2"], { x0: 262, w: 1018, padY: 14 });
await clear(p);
// rows with notes
const tb = (sel) => p.locator(sel).first().evaluate((el) => { const n = [...el.childNodes].find((c) => c.nodeType === 3 && c.nodeValue.trim()); const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; });
await highlight(p, [{ box: await tb(row("Asset Log") + " .nm"), n: 1, pos: "tl", pad: 4 }, { box: await tb(row("Asset Log") + " .sub"), n: 2, pos: "l", pad: 3 }, { sel: row("Asset Log") + " .pillrow", n: 3, pos: "tr" }, { sel: row("Asset Log") + " .lnk >> nth=0", n: 4, pos: "bl", pad: 3 }, { sel: row("Asset Log") + " .lnk >> nth=1", n: 5, pos: "br", pad: 3 }]);
await around(p, O + "myapps-row.webp", [row("Asset Log")], { x0: 262, w: 1018, padY: 26 });
await clear(p);
for (const [nm, f] of [["Visitor Pass", "myapps-row-scanning"], ["Shift Swap", "myapps-row-scanfail"], ["Time Tracker", "myapps-row-rejected"], ["Payroll Peek", "myapps-row-pending"], ["Equipment Loans", "myapps-row-staging"], ["Receipt Scanner", "myapps-row-expiring"]]) {
  if (!(await p.locator(row(nm)).count())) { console.log("MISSING", nm); continue; }
  await around(p, O + f + ".webp", [row(nm)], { x0: 262, w: 1018, padY: 8 });
}
// team filter (open the dropdown)
await p.locator(".listbar > :nth-child(2)").click(); await settle(p, 400);
{ const b = await p.locator(".listbar").boundingBox(); console.log(await capture(p, O + "myapps-teamfilter.webp", { clip: { x: 262, y: b.y - 12, w: 700, h: 300 } })); }
await p.keyboard.press("Escape"); await settle(p, 300);
// quick request go-live from the row
await highlight(p, [{ sel: row("Asset Log") + " .lnk:has-text('Request go-live')", n: 1, pos: "tl" }], { dim: true });
await around(p, O + "myapps-quick-golive-1.webp", [row("Asset Log")], { x0: 262, w: 1018, padY: 10 });
await clear(p);
await p.locator(row("Asset Log") + " .lnk:has-text('Request go-live')").click(); await settle(p, 400);
let dlg = p.locator(".modal, [role=dialog]").first(); console.log("GOLIVE", await dlg.innerText());
await highlight(p, [{ sel: ".modal .btn.pri, [role=dialog] .btn.pri", n: 1, pos: "tr" }]);
await around(p, O + "myapps-quick-golive-2.webp", [dlg], { pad: 24 });
await clear(p);
await p.locator(".modal .btn:not(.pri) >> nth=0").click(); await settle(p, 300);
// cancel a waiting request
await highlight(p, [{ sel: row("Payroll Peek") + " .lnk:has-text('Cancel request')", n: 1, pos: "tr" }], { dim: true });
await around(p, O + "myapps-cancel-1.webp", [row("Payroll Peek")], { x0: 262, w: 1018, padY: 10 });
await clear(p);
await p.locator(row("Payroll Peek") + " .lnk:has-text('Cancel request')").click(); await settle(p, 400);
dlg = p.locator(".modal, [role=dialog]").first(); console.log("CANCEL", await dlg.innerText());
await around(p, O + "myapps-cancel-2.webp", [dlg], { pad: 24 });
await p.locator(".modal .btn:not(.pri):not(.danger) >> nth=0").click().catch(() => {});
await s.close();
