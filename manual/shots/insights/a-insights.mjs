// Insights shots (picha@ super admin). Crops start below the page title.
import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const OUT = "/Users/firstz/Downloads/aegis-manual-starter/manual/img/insights/";
const want = (k) => process.argv.length < 3 || process.argv.includes(k);
const s = await start({ base: 4900, persona: "picha@company.co.th", height: 1000 });
const p = s.page;
const go = async (path, ms = 2500) => { await p.goto(s.console + path); await settle(p, ms); await p.addStyleTag({ content: ".ins-titlerow{visibility:hidden}" }); };
const log = (r) => console.log(JSON.stringify(r));
const bb = async (sel) => { const b = await p.locator(sel).first().boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
const pick = async (aria, label) => { await p.locator(`[aria-label='${aria}']`).first().click(); await p.waitForTimeout(300); await p.getByRole("option", { name: label }).first().click().catch(async () => { await p.getByText(label, { exact: true }).last().click(); }); await settle(p, 2000); };

if (want("controls")) {
  await go("/console/insights");
  const row = await bb(".ins-controlrow");
  const sels = ["[aria-label='Team scope'], [aria-label$=' scope']:not([aria-label='Scope'])", "[aria-label='Scope']", "[aria-label='Dashboard']", "[aria-label='Period']", "[aria-label='Create or edit a dashboard'], .ins-controlrow button:has-text('New')", "[aria-label='Export this dashboard']"];
  const t = []; let n = 1;
  for (const sel of sels) { const b = await p.locator(sel).first().boundingBox().catch(() => null); if (b) t.push({ box: { x: b.x, y: b.y, w: b.width, h: b.height }, n: n++, pad: 3 }); else console.log("missing", sel); }
  await highlight(p, t);
  log(await capture(p, OUT + "controls.webp", { clip: { x: 300, y: row.y - 30, w: 960, h: row.h + 60 } }));
  await clear(p);
}
if (want("overview")) {
  await go("/console/insights");
  const row = await bb(".ins-controlrow");
  log(await capture(p, OUT + "dash-overview.webp", { clip: { x: 300, y: row.y + row.h + 4, w: 960, h: 900 } }));
}
if (want("menus")) {
  await go("/console/insights");
  for (const [aria, name] of [["Dashboard", "menu-dashboard"], ["Period", "menu-period"]]) {
    await p.locator(`[aria-label='${aria}']`).first().click(); await p.waitForTimeout(400);
    const b = await bb(`[aria-label='${aria}']`);
    log(await capture(p, OUT + name + ".webp", { clip: { x: b.x - 16, y: b.y - 12, w: 320, h: 260 } }));
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  }
  await p.locator("[aria-label='Export this dashboard']").click(); await p.waitForTimeout(400);
  const e = await bb("[aria-label='Export this dashboard']");
  log(await capture(p, OUT + "menu-export.webp", { clip: { x: e.x + e.w - 380, y: e.y - 12, w: 400, h: 220 } }));
  await p.keyboard.press("Escape");
}
if (want("others")) {
  for (const [label, name] of [["Adoption", "dash-adoption"], ["Delivery", "dash-delivery"]]) {
    await go("/console/insights");
    await pick("Dashboard", label);
    const row = await bb(".ins-controlrow");
    log(await capture(p, OUT + name + ".webp", { clip: { x: 300, y: row.y + row.h + 4, w: 960, h: 900 } }));
  }
  await go("/console/insights/expense-tracker", 3000);
  const row = await bb(".ins-controlrow");
  log(await capture(p, OUT + "dash-app.webp", { clip: { x: 300, y: row.y + row.h + 4, w: 960, h: 900 } }));
}
if (want("new")) {
  await go("/console/insights");
  const btn = p.locator(".ins-controlrow button:has-text('New')").first();
  console.log("new disabled?", await btn.isDisabled(), await btn.getAttribute("title"));
  if (!(await btn.isDisabled())) {
    await btn.click(); await p.waitForTimeout(400);
    await p.locator(".ins-ask textarea").fill("which apps reached a lot of people but nobody came back");
    const b = await bb(".ins-ask");
    await highlight(p, [{ sel: ".ins-ask button:has-text('Draft it')", n: 1 }]);
    log(await capture(p, OUT + "ask.webp", { clip: { x: 300, y: b.y - 20, w: 960, h: b.h + 40 } }));
    await clear(p);
    await p.locator(".ins-ask button:has-text('Draft it')").click();
    await p.waitForTimeout(15000); await settle(p, 1000);
    console.log("after draft:", (await p.locator(".ins-draft, .ins-declined, .toast, [role=status]").allInnerTexts()).join(" | ").slice(0, 400));
    log(await capture(p, OUT + "draft.webp", { clip: { x: 300, y: 150, w: 960, h: 500 } }));
  }
}
await s.close();
// Saved dashboards: draft → Save → the New menu of a saved one → delete it again. Run alone: node … saved
if (process.argv.includes("saved")) {
  const s2 = await start({ base: 4900, persona: "picha@company.co.th", height: 1000 });
  const q = s2.page;
  await q.goto(s2.console + "/console/insights"); await settle(q, 2500); await q.addStyleTag({ content: ".ins-titlerow{visibility:hidden}" });
  await q.locator(".ins-controlrow button:has-text('New')").first().click();
  await q.locator(".ins-ask textarea").fill("apps people come back to");
  await q.locator(".ins-ask button:has-text('Draft it')").click();
  await q.locator(".ins-draft button:has-text('Save')").waitFor({ timeout: 30000 });
  await q.locator(".ins-draft input").fill("Apps people return to");
  await q.locator(".ins-draft button:has-text('Save')").click(); await settle(q, 2000);
  const row = await q.locator(".ins-controlrow").boundingBox();
  log(await capture(q, OUT + "saved.webp", { clip: { x: 300, y: row.y - 16, w: 960, h: row.height + 32 } }));
  await q.locator("[aria-label='Create or edit a dashboard']").click(); await q.waitForTimeout(400);
  const nb = await q.locator("[aria-label='Create or edit a dashboard']").boundingBox();
  log(await capture(q, OUT + "menu-new.webp", { clip: { x: Math.max(0, nb.x + nb.width - 400), y: nb.y - 12, w: 420, h: 240 } }));
  await q.getByText("Delete this dashboard").click(); await q.waitForTimeout(400);
  log(await capture(q, OUT + "delete-confirm.webp", { sel: "[role=dialog], .modal" }));
  await q.locator("[role=dialog] button:has-text('Delete'), .modal button:has-text('Delete')").last().click(); await settle(q, 1000);
  await s2.close();
}
