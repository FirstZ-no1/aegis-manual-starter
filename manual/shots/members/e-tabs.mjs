// Groups, Teams, Admins, Roles tabs + the people-who-left screen.
import { start, settle, highlight, clear, shotter, rect, toasts, api, go, noPlan, BASE } from "./lib.mjs";
const shot = shotter("members");
const step = process.argv[2] || "all";
await api("/api/admins", "PUT", { admins: ["picha@company.co.th", "kasidid@company.co.th"] });
{ const r = await api("/api/admin-roles"); for (const x of r.roles) { await api(`/api/admin-roles/${x.id}/members`, "PUT", { emails: [] }); await api(`/api/admin-roles/${x.id}`, "DELETE"); } }
const s = await start({ base: BASE, height: 1300 }); const p = s.page;
const M = ".modal";
const txt = async (sel, n = 900) => console.log("TXT", sel, (await p.locator(sel).first().innerText()).slice(0, n).replace(/\n+/g, " | "));
async function tab(name) { await go(s, "/console/members/" + name); await noPlan(p); await toasts(p, false); }
const run = (k) => step === "all" || step === k;
if (run("groups")) {
  await tab("groups");
  const gb = "div.box:has(h3:text-is('Member groups'))";
  await txt(gb, 700);
  await highlight(p, [{ sel: gb + " button:text-is('View members') >> nth=0", n: 1, pad: 3 }, { sel: gb + " button:text-is('Edit') >> nth=0", n: 2, pad: 3 }, { sel: gb + " button:text-is('Delete') >> nth=0", n: 3, pad: 3 }, { sel: gb + " button:has-text('Add group')", n: 4, pad: 3 }]);
  { const b = await rect(p, gb); await shot(p, "groups-list", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: b.height + 24 } }); } await clear(p);
  await p.locator(gb + " button:has-text('Add group')").click(); await settle(p, 800);
  await p.locator(M + " input").first().fill("Sales pilots"); await settle(p, 300);
  await txt(M, 1200);
  await shot(p, "groups-new", { sel: M, margin: 8 });
  await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 400);
  await p.locator(gb + " button:text-is('Edit') >> nth=1").click(); await settle(p, 900);
  await shot(p, "groups-rule", { sel: M, margin: 8 }); await txt(M, 1200);
  await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 400);
  await p.locator(gb + " button:text-is('View members') >> nth=0").click(); await settle(p, 900);
  await shot(p, "groups-view", { sel: M, margin: 8 }); await txt(M, 600);
  await p.keyboard.press("Escape"); await settle(p, 300);
}
if (run("teams")) {
  await tab("teams");
  await txt(".seg >> nth=1", 200);
  const tb = "button:text-is('App map')";
  const tclip = async (h) => { const b = await rect(p, tb); return { x: 310, y: b.y - 16, w: 930, h }; };
  await highlight(p, [{ sel: "button:text-is('App map')", n: 1, pad: 3 }, { sel: "button:text-is('Add team')", n: 2, pad: 3 }, { sel: "button:text-is('View members') >> nth=0", n: 3, pad: 3 }, { sel: "button:text-is('Edit members') >> nth=0", n: 4, pad: 3 }]);
  await shot(p, "teams-list", { clip: await tclip(720) }); await clear(p);
  await p.locator("button:text-is('Add team')").click(); await settle(p, 800);
  await p.locator(M + " input").first().fill("Sales"); await settle(p, 300);
  await shot(p, "teams-new", { sel: M, margin: 8 }); await txt(M, 800);
  await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 400);
  await p.locator("button:text-is('Edit members') >> nth=0").click(); await settle(p, 900);
  await shot(p, "teams-members", { sel: M, margin: 8 }); await txt(M, 900);
  await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 400);
  await p.locator("button:text-is('App map')").click(); await settle(p, 900);
  await shot(p, "teams-appmap", { clip: await tclip(640) });
  await txt(".content, #root", 1400);
  await p.locator("text=Expense Tracker").first().click(); await settle(p, 800);
  if (await p.locator(M).count()) { await shot(p, "teams-appmap-app", { sel: M, margin: 8 }); await txt(M, 600); }
}
if (run("admins")) {
  await tab("admins");
  await txt("div.box >> nth=0", 900);
  { const b = await rect(p, "div.box >> nth=0"); const b2 = await rect(p, "div.box >> nth=1"); await shot(p, "admins", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: Math.min(760 - b.y, b2.y + b2.height - b.y + 24) } }); }
}
if (run("roles")) {
  await tab("roles");
  await p.locator("button:has-text('Add role')").click(); await settle(p, 800);
  await p.locator(M + " input").first().fill("Finance reviewer");
  await p.locator(M + " input").nth(1).fill("Approves go-live and AI requests for Finance apps").catch(() => {});
  for (const l of ["Approve apps to go live", "Approve AI access", "See store overview & usage"]) await p.locator(M + ` label:has-text('${l}')`).first().click();
  await settle(p, 300);
  await txt(M, 1500);
  { const b = await rect(p, M); await shot(p, "roles-new", { clip: { x: b.x - 8, y: b.y - 8, w: b.width + 16, h: 820 } }); }
  await p.locator(M + " button:has-text('Every team'), " + M + " .lanepick button").first().click().catch(() => {}); await settle(p, 600);
  if (await p.locator(M).count() > 1) { const lm = ".modal:not(.wide)"; await p.locator(lm + " label:has-text('Finance')").first().click(); await settle(p, 300); await shot(p, "roles-teams", { sel: lm, margin: 8 }); await p.locator(lm + " button:text-is('Done')").click(); await settle(p, 400); }
  await p.locator(M + " button:has-text('Save role')").click(); await settle(p, 1200);
  await p.locator("button:has-text('Assign admins')").first().click(); await settle(p, 800);
  await p.locator(M + " input").first().fill("kasidid"); await settle(p, 600);
  await p.keyboard.press("Enter"); await settle(p, 400);
  await shot(p, "roles-assign", { sel: M, margin: 8 }); await txt(M, 600);
  await p.locator(M + " button:text-is('Save')").click(); await settle(p, 1200);
  const rb = "div.box:has(h3:text-is('Admin roles'))";
  await txt(rb, 600);
  { const b = await rect(p, rb); await shot(p, "roles-list", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: b.height + 24 } }); }
  await tab("admins");
  const wb = "div.box:has(h3:text-is('Who can do what'))";
  { const b = await rect(p, wb); await shot(p, "admins-who", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: b.height + 24 } }); }
}
if (run("cleanup")) {
  await tab("members");
  await p.locator("button:text-is('Review and clean up')").click(); await settle(p, 1200);
  await txt(".content, #root", 1500);
  await shot(p, "cleanup", { clip: { x: 310, y: 70, w: 930, h: 470 } });
}
await s.close();
