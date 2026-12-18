// Admin apps shots (persona picha@ super admin). node manual/shots/admin-apps/a-settings.mjs [part...]
import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const OUT = "/Users/firstz/Downloads/aegis-manual-starter/manual/img/admin-apps/";
const want = (k) => process.argv.length < 3 || process.argv.includes(k);
const s = await start({ base: Number(process.env.BASE || 4900), persona: "picha@company.co.th", height: 1000 });
const p = s.page;
const go = async (path, ms = 1200) => { await p.goto(s.console + path); await settle(p, ms); };
const box = async (sel) => { const b = await p.locator(sel).first().boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
const log = (r) => console.log(JSON.stringify(r));
const boxShot = async (name, h3, opts = {}) => {
  const sel = `div.box:has(> h3:text-is('${h3}')), div.box:has(h3:text-is('${h3}'))`;
  await p.locator(sel).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(250);
  log(await capture(p, OUT + name + ".webp", { sel, ...opts }));
};

if (want("myapps")) {
  await go("/console/myapps");
  await highlight(p, [{ sel: "[role=tablist][aria-label=Scope]", n: 1, pos: "l" }], { dim: true });   // "l": no room above the tabs
  // h 292: end the crop just under the first app row (a cut second row looks broken)
  log(await capture(p, OUT + "myapps-scope.webp", { clip: { x: 300, y: 70, w: 960, h: 292 } }));
  await clear(p);
}
if (want("list")) {
  await go("/console/access");
  await highlight(p, [
    { sel: "[role=tablist][aria-label=Scope]", n: 1, pos: "tr" }, { sel: "input[placeholder^='Search apps']", n: 2 },
    { sel: ".listbar button:has-text('All teams')", n: 3 }, { sel: ".listbar button:has-text('All (')", n: 4, pos: "tr" }, { sel: "button.scard >> nth=0", n: 5 },
  ]);
  log(await capture(p, OUT + "list.webp", { clip: { x: 300, y: 70, w: 960, h: 520 } }));
  await clear(p);
}
if (want("form")) {
  await go("/console/access/expense-tracker");
  await highlight(p, [{ sel: "button.lnk:has-text('All apps')", n: 1, pos: "r" }, { sel: "[role=tablist][aria-label='App settings sections']", n: 2 }, { sel: ".ph .pill >> nth=0", n: 3, pos: "tr" }]);
  log(await capture(p, OUT + "form-tabs.webp", { clip: { x: 300, y: 70, w: 960, h: 330 } }));
  await clear(p);
  await boxShot("who", "Who can see it");
  // Code check: the whole card, with the note about this test store ("No code scanner is set up") hidden
  await p.getByText("No code scanner is set up").first().evaluate((el) => { el.style.display = "none"; }).catch(() => {});
  await boxShot("codecheck", "Code check");
  await boxShot("storefront", "Storefront");
  await boxShot("builders", "Builders");
}
if (want("tabs")) {
  await go("/console/access/expense-tracker/data");
  log(await capture(p, OUT + "data.webp", { clip: { x: 300, y: 300, w: 960, h: 660 } }));
  await go("/console/access/expense-tracker/storage");
  await boxShot("storage-files", "File storage");
  await go("/console/access/okr-board/ai");
  await boxShot("quota-ai", "AI");
  await boxShot("quota-server", "Invocation quota");
  await go("/console/access/expense-tracker/ai");
  await boxShot("quota-ocr", "OCR");
  await go("/console/access/okr-board/assistant");
  await highlight(p, [{ sel: "div.box:has(h3:text-is('Assistant actions')) [role=switch], div.box:has(h3:text-is('Assistant actions')) input[type=checkbox]", n: 1, pos: "l" }, { sel: "button:has-text('Unblock')", n: 2, pos: "l" }]).catch((e) => console.log("hl", e.message));
  log(await capture(p, OUT + "assistant.webp", { clip: { x: 300, y: 300, w: 960, h: 700 } }));
  await clear(p);
  await go("/console/access/expense-tracker/connections", 1800);
  log(await capture(p, OUT + "connections.webp", { clip: { x: 300, y: 300, w: 960, h: 520 } }));
  await go("/console/access/lunch-vote/history");
  await boxShot("history", "Version history");
  await go("/console/access/expense-tracker/activity");
  log(await capture(p, OUT + "activity.webp", { clip: { x: 300, y: 300, w: 960, h: 700 } }));
}
if (want("apppage")) {
  await go("/console/app/okr-board");
  await highlight(p, [{ sel: "button:has-text('App Settings →')", n: 1 }], { dim: true });
  log(await capture(p, OUT + "apppage-settings-btn.webp", { clip: { x: 300, y: 70, w: 960, h: 420 } }));
  await clear(p);
}
await s.close();
