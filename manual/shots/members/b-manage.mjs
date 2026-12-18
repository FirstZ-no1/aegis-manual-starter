// Members tab: remove, import, export. Run after a-tour.mjs.
import { start, settle, highlight, clear, shotter, rect, toasts, api, go, noPlan, BASE } from "./lib.mjs";
const shot = shotter("members");
{ const m = await api("/api/members"); if (!m.members.some((x) => x.email === "temp1@company.co.th")) await api("/api/members", "PUT", { members: [...m.members, { email: "temp1@company.co.th", displayName: "Temp Contractor 1" }, { email: "temp2@company.co.th", displayName: "Temp Contractor 2" }] }); }
const s = await start({ base: BASE }); const p = s.page;
await go(s, "/console/members/members"); await noPlan(p); await toasts(p, false);
const box = "div.box:has(h3:text-is('Store membership'))";
// 6. remove selected
await p.locator(box + " input[placeholder^='Search by email']").fill("temp"); await settle(p, 800);
await p.locator(box + " input[type=checkbox]").first().check({ force: true });
await settle(p, 400);
console.log((await p.locator(box).innerText()).slice(300, 700));
await highlight(p, [{ sel: box + " input[type=checkbox] >> nth=0", n: 1, pad: 4 }, { sel: box + " button:has-text('Delete selected')", n: 2, pad: 3 }], { dim: true });
{ const b = await rect(p, box); await shot(p, "remove-01-select", { clip: { x: b.x - 12, y: b.y + 200, w: b.width + 24, h: 300 } }); }
await clear(p);
await p.locator(box + " button:has-text('Delete selected')").click(); await settle(p, 700);
await shot(p, "remove-02-confirm", { sel: ".modal", margin: 8 });
await p.locator(".modal button:has-text('Remove member')").click(); await settle(p, 1200);
await p.locator(box + " input[placeholder^='Search by email']").fill(""); await settle(p, 600);
// 7. import / export
await p.locator(box + " button:text-is('Import')").click(); await settle(p, 700);
await shot(p, "import", { sel: ".modal", margin: 8 });
console.log("IMPORT", (await p.locator(".modal").innerText()).slice(0, 600));
await p.keyboard.press("Escape"); await settle(p, 400);
if (await p.locator(".modal").count()) await p.locator(".modal button:text-is('Cancel')").click();
await p.locator(box + " button:text-is('Export')").click(); await settle(p, 700);
await shot(p, "export", { sel: ".modal", margin: 8 });
console.log("EXPORT", (await p.locator(".modal").innerText()).slice(0, 600));
await s.close();
