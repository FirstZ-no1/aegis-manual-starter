import { start, settle, highlight, clear, shotter, rect, toasts, api, go, noPlan, BASE } from "./lib.mjs";
const shot = shotter("members");
const g = await api("/api/external-members"); await api("/api/external-members", "PUT", { members: g.members.filter((x) => x.email !== "kim@vendorco.com") });
const s = await start({ base: BASE }); const p = s.page;
await go(s, "/console/members/members"); await noPlan(p); await toasts(p, false);
const box = "div.box:has(h3:text-is('Store membership'))";
await p.locator(box + " .seg button:has-text('From connected source')").click(); await settle(p, 1000);
// sources box
const sb = "div:has(> h4:text-is('Connected data sources'))";
await p.locator(sb).scrollIntoViewIfNeeded(); await settle(p, 400);
await highlight(p, [{ sel: sb + " button:text-is('Pause')", n: 1, pad: 3 }, { sel: sb + " button:text-is('Edit')", n: 2, pad: 3 }, { sel: sb + " button:text-is('Remove')", n: 3, pad: 3 }, { sel: sb + " button:has-text('Connect a data source')", n: 4, pad: 3 }]);
{ const b = await rect(p, sb); await shot(p, "sources", { clip: { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: b.height + 24 } }); }
await clear(p);
await p.locator(sb + " button:has-text('Connect a data source')").click(); await settle(p, 500);
{ const b = await rect(p, sb); await shot(p, "sources-menu", { clip: { x: b.x - 12, y: b.y - 12, w: 640, h: b.height + 24 } }); }
await p.keyboard.press("Escape"); await settle(p, 300);
// lanes-only modal on a source row
await p.evaluate(() => window.scrollTo(0, 0)); await settle(p, 300);
await p.locator(box + " button:text-is('Teams')").first().click(); await settle(p, 800);
await shot(p, "source-teams", { sel: ".modal", margin: 8 });
console.log("LANES", (await p.locator(".modal").innerText()).slice(0, 500));
await p.locator(".modal button:text-is('Cancel')").first().click().catch(() => p.keyboard.press("Escape")); await settle(p, 400);
// external
await p.locator(box + " .seg button:has-text('External')").click(); await settle(p, 1000);
if (!process.env.SKIP_TOUR) {
const row = box + " div:has(> div > div:text-is('lena@partnerco.com'))";
await highlight(p, [{ sel: box + " button:has-text('Not invited')", n: 1, pad: 3 }, { sel: box + " :text('Invited 17')", n: 2, pad: 3 }, { sel: box + " button:text-is('Resend')", n: 3, pad: 3 }, { sel: box + " button:text-is('Copy link')", n: 4, pad: 3 }, { sel: box + " button:text-is('Apps')", n: 5, pad: 3 }]);
{ const b = await rect(p, box); await shot(p, "ext-tour", { clip: { x: b.x - 12, y: b.y + 150, w: b.width + 24, h: 520 } }); }
}
await clear(p);
// add external
await p.locator(box + " button:text-is('+ Add external user')").first().click(); await settle(p, 800);
await p.locator(".modal input[placeholder='email@company.com']").fill("kim@vendorco.com").catch(() => p.locator(".modal input").first().fill("kim@vendorco.com"));
await p.locator(".modal input[placeholder^='Shown instead']").fill("Kim (Vendor Co)").catch(() => {});
console.log("ADDEXT", (await p.locator(".modal").innerText()).slice(0, 900));
await highlight(p, [{ sel: ".modal .modal-actions button.pri", n: 1, pad: 3 }]);
await shot(p, "ext-add", { sel: ".modal", margin: 8 }); await clear(p);
await p.locator(".modal .modal-actions button.pri").click(); await settle(p, 1500);
// apps dialog
await p.locator(box + " button:text-is('Apps')").first().click(); await settle(p, 1200);
await shot(p, "ext-apps", { sel: ".modal", margin: 8 });
console.log("APPS", (await p.locator(".modal").innerText()).slice(0, 900));
await p.locator(".modal button:text-is('Close')").click().catch(() => p.keyboard.press("Escape")); await settle(p, 400);
// copy link
await p.locator(box + " button:text-is('Copy link')").first().click(); await settle(p, 1200);
if (await p.locator(".modal").count()) { await p.evaluate(() => { const fix = (t) => t.replace(/https?:\/\/localhost:\d+/g, "https://appstore.company.co.th"); document.querySelectorAll(".modal input, .modal textarea").forEach((i) => { i.value = fix(i.value); }); const w = document.createTreeWalker(document.querySelector(".modal"), NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.nodeValue = fix(w.currentNode.nodeValue); }); await shot(p, "ext-link", { sel: ".modal", margin: 8 }); console.log("LINK", (await p.locator(".modal").innerText()).slice(0, 500)); }
await s.close();
