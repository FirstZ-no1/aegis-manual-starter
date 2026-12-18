// Opening apps, the app bar, error pages, the staging build (needs 00-staging-gateway.sh running on 4506).
import { open, highlight, clear, shot, settle, capture } from "./common.mjs";
import { start } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const s = await open(); const p = s.page;
const c = p.locator(".grid .scard:has-text('Expense Tracker')"); await c.evaluate((e) => e.scrollIntoView({ block: 'center' })); await settle(p, 400);
await highlight(p, [{ sel: ".grid .scard:has-text('Expense Tracker')", n: 1, pos: "tl" }], { dim: true });
const b = await c.boundingBox();
await shot(p, "open-01-card.webp", { clip: { x: 20, y: b.y - 50, w: 900, h: b.height + 90 } }); await clear(p);
// The seeded sample apps have no page of their own: draw the store's real app bar (what an app that turns it on shows).
const ap = s.page;
await ap.goto(s.apps + "/expense-tracker/"); await settle(ap, 800);
await ap.evaluate(async () => {
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/expense-tracker/lib/appstore.css"; document.head.appendChild(l);
  await new Promise((r) => (l.onload = r));
  const m = await import("/expense-tracker/lib/appstore.js"); await (m.AppStore || window.AppStore).appBar({ title: "Expense Tracker" });
});
await settle(ap, 1200);
await highlight(ap, [{ sel: ".appbar-logo", n: 1, pos: "bl" }, { sel: ".appbar-kick", n: 2, pos: "br" }, { sel: ".appbar-iconbtn", n: 3, pos: "l" }, { sel: "[data-appbar-menu]", n: 4, pos: "bl" }]).catch((e) => console.log("hl", e.message));
await shot(ap, "app-bar.webp", { clip: { x: 0, y: 0, w: 1280, h: 120 } }); await clear(ap);
await ap.click("[data-appbar-menu]"); await settle(ap, 500);
await highlight(ap, [{ text: "All apps", n: 1, pos: "l", pad: 0 }, { text: "Sign out", n: 2, pos: "l", pad: 0 }]);
await shot(ap, "app-menu.webp", { clip: { x: 720, y: 0, w: 560, h: 240 } }); await clear(ap);
// error pages on the apps host
await ap.goto(s.apps + "/standup-notes/"); await settle(ap, 500);
await highlight(ap, [{ text: "Back to the store", n: 1, pos: "r" }]);
await shot(ap, "err-404.webp", { clip: { x: 0, y: 0, w: 1280, h: 420 } }); await clear(ap);
await s.close();
// 403: nok on an app that is not open to her
const n = await start({ base: 4500, persona: "nok@company.co.th" });
await n.page.goto(n.apps + "/expense-tracker/"); await settle(n.page, 500);
console.log("err-403.webp", JSON.stringify(await capture(n.page, "/Users/firstz/Downloads/aegis-manual-starter/manual/img/store/err-403.webp", { clip: { x: 0, y: 0, w: 1280, h: 420 } })));
await n.close();
// staging: the tester
const t = await start({ base: 4500, persona: "somchai@company.co.th" });
// The seeded sample's own script rewrites the page body (which drops the badge); skip it so the store's badge shows.
await t.page.route("**/asset-log/app.js", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
await t.page.goto("http://127.0.0.1:4506/asset-log/"); await settle(t.page, 800);
await highlight(t.page, [{ text: "Staging", n: 1, pos: "r" }]);
console.log("staging-badge.webp", JSON.stringify(await capture(t.page, "/Users/firstz/Downloads/aegis-manual-starter/manual/img/store/staging-badge.webp", { clip: { x: 0, y: 640, w: 560, h: 160 } })));
await t.close();
