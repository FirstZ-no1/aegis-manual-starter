// Admin tasks on the app page + delete/restore (changes data: run LAST, then re-run up.sh).
import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const OUT = "/Users/firstz/Downloads/aegis-manual-starter/manual/img/admin-apps/";
const want = (k) => process.argv.length < 3 || process.argv.includes(k);
const s = await start({ base: 4900, persona: "picha@company.co.th", height: 1000 });
const p = s.page;
const go = async (path, ms = 1200) => { await p.goto(s.console + path); await settle(p, ms); };
const log = (r) => console.log(JSON.stringify(r));

if (want("server")) {
  await go("/console/app/okr-board/servercode", 1500);
  await highlight(p, [{ sel: "button:has-text('Block server code')", n: 1 }], { dim: true }).catch((e) => console.log("hl", e.message));
  const b = await p.locator("button:has-text('Block server code')").first().boundingBox().catch(() => null);
  log(await capture(p, OUT + "server-block.webp", { clip: { x: 300, y: b ? Math.max(70, b.y - 420) : 300, w: 960, h: 480 } }));
  await clear(p);
}
if (want("docs")) {
  await go("/console/app/okr-board/docs", 1500);
  log(await capture(p, OUT + "docs.webp", { clip: { x: 300, y: 330, w: 960, h: 420 } }));
}
if (want("delete")) {
  await go("/console/access/time-tracker/data");
  await highlight(p, [{ sel: "button:has-text('Delete this app')", n: 1 }], { dim: true });
  const b = await p.locator("button:has-text('Delete this app')").boundingBox();
  log(await capture(p, OUT + "delete-01.webp", { clip: { x: 300, y: b.y - 150, w: 960, h: 220 } }));
  await clear(p);
  await p.locator("button:has-text('Delete this app')").click(); await p.waitForTimeout(500);
  await p.locator("[role=dialog] input, .modal input").first().fill("time-tracker");
  await p.waitForTimeout(200);
  log(await capture(p, OUT + "delete-02-confirm.webp", { sel: "[role=dialog], .modal" }));
  await p.locator("[role=dialog] button:has-text('Delete'), .modal button:has-text('Delete')").last().click();
  await settle(p, 1500);
  await go("/console/overview/deleted", 1500);
  await highlight(p, [{ sel: "button:has-text('Restore')", n: 1 }], { dim: true });
  log(await capture(p, OUT + "deleted-tab.webp", { clip: { x: 300, y: 70, w: 960, h: 480 } }));
  await clear(p);
  await p.locator("button:has-text('Restore')").first().click(); await p.waitForTimeout(500);
  log(await capture(p, OUT + "restore-confirm.webp", { sel: "[role=dialog], .modal" }));
  await p.locator("[role=dialog] button:has-text('Restore'), .modal button:has-text('Restore')").last().click();
  await settle(p, 1200);
}
await s.close();
