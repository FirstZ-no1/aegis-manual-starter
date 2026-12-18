import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const M = "/Users/firstz/Downloads/aegis-manual-starter/manual";
const IMG = (n) => `${M}/img/account/${n}.webp`;
const fixUrl = (p) => p.evaluate(() => document.querySelectorAll("input").forEach((i) => { if (/localhost/.test(i.value)) i.value = "https://appstore.company.co.th/mcp"; }));
const out = [];
// --- member (somchai) ---
{
  const s = await start({ base: 4600, persona: "somchai@company.co.th", height: 1000 }); const p = s.page;
  await p.goto(s.console + "/console/myapps"); await settle(p, 1500); await p.mouse.move(5, 700);
  await p.click("header.top .me-btn"); await p.waitForTimeout(300);
  await highlight(p, [{ sel: "header.top .me-btn", n: 1, pos: "l", pad: 3 }, { sel: ".usermenu .menu-item:has-text('My Account')", n: 2, pos: "l", pad: 2 }]);
  const m = await p.locator(".usermenu .menu").boundingBox();
  out.push(await capture(p, IMG("open-menu"), { clip: { x: 1280 - 600, y: 0, w: 600, h: Math.round(m.y + m.height + 24) } }));
  await clear(p);
  await p.click(".usermenu .menu-item:has-text('My Account')"); await settle(p, 1000); await p.mouse.move(5, 990); await fixUrl(p);
  await highlight(p, [
    { sel: ".box:has(h3:text-is('Signed in as'))", n: 1, pos: "l", pad: 4 },
    { sel: ".box:has(h3:text-is('Actions'))", n: 2, pos: "l", pad: 4 },
    { sel: ".box:has(h3:text-is('AI assistant'))", n: 3, pos: "l", pad: 4 },
  ]);
  out.push(await capture(p, IMG("member-page"), { clip: { x: 230, y: 56, w: 1040, h: 700 } }));
  await clear(p);
  await highlight(p, [{ sel: "button:has-text('Open →')", n: 1, pos: "l", pad: 4 }], { dim: true });
  out.push(await capture(p, IMG("prefs-01-open"), { clip: { x: 260, y: 290, w: 1000, h: 170 } }));
  await clear(p);
  await p.click("button:has-text('Open →')"); await settle(p, 800);
  await p.waitForSelector(".modal .toggle .sw"); await p.waitForTimeout(300);
  const md = await p.locator(".modal").boundingBox();
  console.log("modal", md);
  await highlight(p, [
    { sel: ".modal .toggle:has-text('All notifications') .sw", n: 1, pos: "l", pad: 4 },
    { sel: ".modal .toggle:has(.lbl:text-is('Your apps')) .sw", n: 2, pos: "l", pad: 4 },
    { sel: ".modal .toggle:has(.lbl:text-is('Invitations')) .sw", n: 3, pos: "l", pad: 4 },
    { sel: ".modal-actions .btn.pri", n: 4, pos: "tr", pad: 4 },
  ]);
  out.push(await capture(p, IMG("prefs-member"), { clip: { x: md.x - 20, y: md.y - 20, w: md.width + 40, h: md.height + 40 } }));
  await clear(p);
  await p.click(".modal .toggle:has(.lbl:text-is('Invitations')) .sw"); await p.waitForTimeout(200);
  await highlight(p, [{ sel: ".modal .toggle:has(.lbl:text-is('Invitations')) .sw", n: 1, pos: "l", pad: 4 }, { sel: ".modal-actions .btn.pri", n: 2, pos: "tr", pad: 4 }], { dim: true });
  const inv = await p.locator(".modal .toggle:has(.lbl:text-is('Invitations'))").boundingBox();
  out.push(await capture(p, IMG("prefs-02-toggle"), { clip: { x: md.x - 20, y: inv.y - 120, w: md.width + 40, h: md.y + md.height - inv.y + 140 } }));
  await clear(p);
  await p.click(".modal-actions .btn.pri"); await p.waitForTimeout(600);
  const t = await p.getByText("Email preferences saved").first().boundingBox();
  console.log("toast", t);
  out.push(await capture(p, IMG("prefs-03-saved"), { clip: { x: Math.max(0, t.x - 260), y: t.y - 60, w: Math.min(800, t.width + 520), h: t.height + 120 } }));
  // put it back
  await p.click("button:has-text('Open →')"); await settle(p, 600);
  await p.click(".modal .toggle:has(.lbl:text-is('Invitations')) .sw"); await p.click(".modal-actions .btn.pri"); await p.waitForTimeout(600);
  await s.close();
}
// --- phone drawer (somchai) ---
{
  const s = await start({ base: 4600, persona: "somchai@company.co.th", width: 390, height: 844 }); const p = s.page;
  await p.goto(s.console + "/console/myapps"); await settle(p, 1500);
  await p.click("header.top .hamburger"); await p.waitForTimeout(400);
  const nu = p.locator(".navuser").first(); await nu.scrollIntoViewIfNeeded();
  await highlight(p, [{ sel: ".navuser .nav:has-text('My Account')", n: 1, pos: "r", pad: 3 }]);
  out.push(await capture(p, IMG("phone-drawer"), {}));
  await s.close();
}
// --- admin (picha) ---
{
  const s = await start({ base: 4600, persona: "picha@company.co.th", height: 1900 }); const p = s.page;
  await p.goto(s.console + "/console/account"); await settle(p, 1500); await p.mouse.move(5, 1890); await fixUrl(p);
  await highlight(p, [{ sel: ".box:has(h3:text-is('Signed in as')) .rolechip", n: 1, pos: "r", pad: 4 }]);
  out.push(await capture(p, IMG("admin-chip"), { clip: { x: 320, y: 56, w: 600, h: 230 } }));
  await clear(p);
  await p.goto(s.console + "/console/account/email"); await settle(p, 1200); await p.waitForSelector(".modal .toggle .sw"); await p.waitForTimeout(300); await p.mouse.move(5, 1890);
  const md = await p.locator(".modal").boundingBox(); console.log("admin modal", md);
  await highlight(p, [
    { sel: ".modal .toggle:has(.lbl:text-is('Your apps'))", n: 1, pos: "l", pad: 4 },
    { sel: ".modal .toggle:has(.lbl:text-is('Reviews & requests'))", n: 2, pos: "l", pad: 4 },
    { sel: ".modal .toggle:has(.lbl:text-is('Store administration'))", n: 3, pos: "l", pad: 4 },
  ]);
  out.push(await capture(p, IMG("prefs-admin"), { clip: { x: md.x - 40, y: md.y - 20, w: md.width + 60, h: md.height + 40 } }));
  console.log(await p.locator(".modal").innerText());
  await s.close();
}
console.log(out.map((o) => [o.out.split("/").pop(), o.w, o.h, o.bytes]));
