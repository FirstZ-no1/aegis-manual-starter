// Admin overview shots (persona picha@ super admin). Run from KIT: node manual/shots/admin-overview/a-overview.mjs [part...]
import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const OUT = "/Users/firstz/Downloads/aegis-manual-starter/manual/img/admin-overview/";
const want = (k) => process.argv.length < 3 || process.argv.includes(k);
const s = await start({ base: 4900, persona: "picha@company.co.th", height: 1000 });
const p = s.page;
const go = async (path, ms = 1200) => { await p.goto(s.console + path); await settle(p, ms); };
const box = async (sel) => { const b = await p.locator(sel).first().boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
const union = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x), h: Math.max(a.y + a.h, b.y + b.h) - Math.min(a.y, b.y) });
const log = (r) => console.log(JSON.stringify(r));

if (want("nav")) {
  await go("/console/overview");
  const g1 = await box("aside.side .grp:text-is('Admin')"), l1 = await box("aside.side button.nav:has-text('Privacy')");
  const g2 = await box("aside.side >> text=Reviews"), l2 = await box("aside.side button.nav:has-text('Bug Reports')");
  const i1 = await box("aside.side button.nav:has-text('Integrations')"), i2 = await box("aside.side button.nav:has-text('Arsenal')");
  const b1 = await box("aside.side .grp:text-is('Build')"), b2 = await box("aside.side button.nav:has-text('Create App')");
  await highlight(p, [
    { box: union(b1, b2), n: 1, pos: "tr", pad: 2 }, { box: union(g1, l1), n: 2, pos: "tr", pad: 2 }, { box: union(g2, l2), n: 3, pos: "tr", pad: 2 }, { box: union(i1, i2), n: 4, pos: "tr", pad: 2 },
  ]);
  const sb = await box("aside.side");
  await p.addStyleTag({ content: "aside.side ~ * { visibility: hidden !important }" });
  log(await capture(p, OUT + "nav-admin.webp", { clip: { x: 0, y: 60, w: sb.x + sb.w + 40, h: i2.y + i2.h + 24 - 60 } }));
  await clear(p);
}
if (want("tour")) {
  await go("/console/overview");
  const c1 = await box("text=Apps >> nth=2");
  const tabs = await box("[role=tablist]:has-text('Store usage')");
  const card1 = await p.getByText("Opens (30d)", { exact: true }).boundingBox();
  const cards = await p.evaluate(() => { const el = [...document.querySelectorAll("div")].find((d) => d.children.length >= 6 && /Opens \(30d\)/.test(d.textContent) && /Database/.test(d.textContent) && d.getBoundingClientRect().height < 160); const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const lane = await box("button:has-text('All teams (')");
  const filt = await box("button:has-text('All (12)')");
  const search = await box("input[placeholder^='Search app']");
  const cols = await box("button:has-text('Columns')");
  const exp = await box("button:has-text('Export')");
  await highlight(p, [
    { box: tabs, n: 1 }, { box: { x: lane.x, y: card1.y - 22, w: exp.x + exp.w - lane.x, h: lane.y - 30 - (card1.y - 22) }, n: 2, pad: 4 }, { box: lane, n: 3, pad: 3 }, { box: filt, n: 4, pad: 3 }, { box: search, n: 5, pad: 3 }, { box: cols, n: 6, pad: 3, pos: "tr" }, { box: exp, n: 7, pad: 3, pos: "tr" },
  ]);
  log(await capture(p, OUT + "ov-tour.webp", { clip: { x: 300, y: 70, w: 960, h: exp.y + exp.h + 70 - 70 } }));
  await clear(p);
}
if (want("attention")) {
  await go("/console/overview");
  await p.evaluate(() => scrollTo(0, 330)); await p.waitForTimeout(200);
  const k = await box("tr:has-text('Kudos Wall')");
  await highlight(p, [
    { sel: "tr:has-text('Kudos Wall') >> text=an AI access request is waiting", n: 1, pad: 3, pos: "r" },
    { sel: "tr:has-text('Kudos Wall') .pill:has-text('pending')", n: 2, pad: 3, pos: "tr" },
    { sel: "tr:has-text('OKR Board') >> text=1 webhook route stopped", n: 3, pad: 3, pos: "r" },
    { sel: "tr:has-text('Standup Notes') .pill:has-text('off')", n: 4, pad: 3, pos: "tr" },
    { sel: "tr:has-text('LINE Notify') .pill:has-text('unused')", n: 5, pad: 3, pos: "tr" },
  ]);
  const l = await box("tr:has-text('LINE Notify')");
  log(await capture(p, OUT + "ov-attention.webp", { clip: { x: 300, y: k.y - 50, w: 960, h: l.y + l.h - k.y + 56 } }));
  await clear(p);
}
if (want("menus")) {
  await go("/console/overview");
  await p.locator("button:has-text('All (12)')").click(); await p.waitForTimeout(400);
  const f = await box("button:has-text('All (12)')");
  log(await capture(p, OUT + "ov-filter.webp", { clip: { x: f.x - 20, y: f.y - 16, w: 420, h: 560 } }));
  await p.keyboard.press("Escape"); await p.mouse.click(1200, 140); await p.waitForTimeout(300);
  await p.locator("button:has-text('Columns')").click(); await p.waitForTimeout(400);
  const c = await box("button:has-text('Columns')");
  log(await capture(p, OUT + "ov-columns.webp", { clip: { x: c.x - 260, y: c.y - 16, w: 560, h: 560 } }));
  await p.mouse.click(1200, 140); await p.waitForTimeout(300);
  await p.locator("button:has-text('Export')").click(); await p.waitForTimeout(400);
  const e = await box("button:has-text('Export')");
  log(await capture(p, OUT + "ov-export.webp", { clip: { x: e.x - 420, y: e.y - 16, w: 560, h: 260 } }));
}
if (want("usage")) {
  await go("/console/overview/usage", 1800);
  for (const [h, name] of [["Webhooks", "usage-webhooks"], ["Scheduled jobs", "usage-jobs"]]) {
    const sel = `div.box:has(h3:text-is('${h}'))`;
    await p.locator(sel).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
    log(await capture(p, OUT + name + ".webp", { sel }));
  }
  // Resource usage: rows only (the box's standfirst talks about the store's contract, which the manual leaves out)
  const rsel = "div.box:has(h3:text-is('Resource usage'))";
  await p.locator(rsel).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
  const rb = await box(rsel); const r1 = await p.getByText("AI spend (this month)").first().boundingBox();
  log(await capture(p, OUT + "usage-resources.webp", { clip: { x: rb.x - 8, y: r1.y - 14, w: rb.w + 16, h: rb.y + rb.h - r1.y + 22 } }));
}
await s.close();
