// Members page tour + Members tab (self-managed list, add, edit, remove, import/export, filter).
import { start, settle, highlight, clear, shotter, rect, around, toasts, api, go, noPlan, BASE } from "./lib.mjs";
const shot = shotter("members");
// reset what this script creates
{ const m = await api("/api/members"); await api("/api/members", "PUT", { members: m.members.filter((x) => !["mali@company.co.th", "temp1@company.co.th", "temp2@company.co.th"].includes(x.email)) }); }
await api("/api/members", "PUT", { members: [...(await api("/api/members")).members, { email: "temp1@company.co.th", displayName: "Temp Contractor 1" }, { email: "temp2@company.co.th", displayName: "Temp Contractor 2" }] });
const s = await start({ base: BASE, height: 1000 }); const p = s.page;
await go(s, "/console/members/members"); await noPlan(p); await toasts(p, false);
// 1. tour: nav item + tabs
await highlight(p, [{ text: "Members", n: 1, pad: 4 }, { sel: ".seg >> nth=0", n: 2, pad: 4 }]);
await shot(p, "tour", { clip: { x: 40, y: 50, w: 900, h: 250 } }); await clear(p);
const box = "div.box:has(h3:text-is('Store membership'))";
// 2. list tour
await highlight(p, [
  { sel: box + " .seg", n: 1, pad: 3 },
  { sel: box + " [aria-label='Filter by team']", n: 2, pad: 3 },
  { sel: box + " input[placeholder^='Search by email']", n: 3, pad: 3 },
  { sel: box + " button:text-is('Import')", n: 4, pad: 3 },
  { sel: box + " button:text-is('Export')", n: 5, pad: 3 },
  { sel: box + " button:text-is('+ Add member') >> nth=0", n: 6, pad: 3 },
  { sel: box + " .pill:text-is('Operations') >> nth=0", n: 7, pad: 3, pos: "l" },
  { sel: box + " .pill:text-is('App pilots') >> nth=0", n: 8, pad: 3, pos: "tr" },
  { sel: box + " button:text-is('Edit') >> nth=3", n: 9, pad: 3, pos: "b" },
]);
{ const b = await rect(p, box); await shot(p, "list-tour", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: 640 } }); }
await clear(p);
// 3. add member
const addBtn = box + " button:text-is('+ Add member') >> nth=0";
await highlight(p, [{ sel: addBtn, n: 1 }], { dim: true });
{ const b = await rect(p, addBtn); await shot(p, "add-01-button", { clip: { x: b.x + b.width - 800, y: b.y - 40, w: 830, h: 110 } }); }
await clear(p);
await p.locator(addBtn).click(); await settle(p, 800);
const modal = ".modal.wide";
await p.locator(modal + " input[placeholder='email@company.com']").fill("mali@company.co.th");
await p.locator(modal + " input[placeholder^='Shown instead']").fill("Mali K.");
await highlight(p, [{ sel: modal + " input[placeholder='email@company.com']", n: 1, pad: 3 }, { sel: modal + " input[placeholder^='Shown instead']", n: 2, pad: 3 }]);
await shot(p, "add-02-form", { sel: modal, margin: 8 }); await clear(p);
// 4. teams picker
await p.locator(modal + " button:has-text('Global')").first().click(); await settle(p, 700);
const lm = ".modal:not(.wide)";
await p.locator(lm + " label:has-text('Operations')").first().click(); await settle(p, 300);
await highlight(p, [{ sel: lm + " label:has-text('Operations')", n: 1, pad: 3 }, { sel: lm + " button:text-is('Done')", n: 2, pad: 3 }]);
await shot(p, "add-03-teams", { sel: lm, margin: 8 }); await clear(p);
await p.locator(lm + " button:text-is('Done')").click(); await settle(p, 500);
await p.locator(modal + " button.chip:text-is('App pilots')").click(); await settle(p, 300);
await highlight(p, [{ sel: modal + " button:has-text('Operations')", n: 1, pad: 3 }, { sel: modal + " button.chip:text-is('App pilots')", n: 2, pad: 3 }, { sel: modal + " .modal-actions button.pri", n: 3, pad: 3 }]);
await shot(p, "add-04-ready", { sel: modal, margin: 8 }); await clear(p);
await p.locator(modal + " .modal-actions button.pri").click(); await settle(p, 1500);
await p.locator(box + " input[placeholder^='Search by email']").fill("mali"); await settle(p, 800);
await highlight(p, [{ text: "Mali K.", n: 1, pad: 4 }]);
{ const b = await rect(p, box); await shot(p, "add-05-done", { clip: { x: b.x - 12, y: b.y + 240, w: b.width + 24, h: 200 } }); }
await clear(p);
// 5. edit
await p.locator(box + " button:text-is('Edit')").first().click(); await settle(p, 800);
await shot(p, "edit-form", { sel: modal, margin: 8 });
await p.locator(modal + " button:text-is('Cancel')").click(); await settle(p, 400);
await s.close();
