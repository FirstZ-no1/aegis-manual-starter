import { start, settle, highlight, clear, go, shot, rect, around, toTop, hideChips } from "./h.mjs";
const s = await start({ base: 5100, persona: "picha@company.co.th" });
const p = s.page;
const pad = { l: 12, t: 12, r: 12, b: 12 };
const M = { l: 40, t: 20, r: 40, b: 20 };
// ---- Scan Prompts: the local store has no code scanner, so the switch reads "skipped"; show the normal (review on) state
await go(s, "/console/settings/scanprompts", 1200); await hideChips(p);
await p.evaluate(() => { document.querySelectorAll("p.hint").forEach((e) => { if (/No code scanner is set up/.test(e.textContent)) e.remove(); }); document.querySelector("button.sw[aria-label='AI code review']")?.classList.remove("off"); });
await highlight(p, [{ sel: "button.sw[aria-label='AI code review']", n: 1, pos: "l" }, { sel: "textarea", n: 2, pos: "r" }, { sel: ".box button:has-text('Save')", n: 3, pos: "r" }]);
await shot(p, "settings/scan-01", around([await rect(p, ".ph"), await rect(p, ".box >> nth=1")], pad));
await clear(p);
// ---- CSP Allow List
await go(s, "/console/settings/cspallowlist", 1200);
for (const h of ["maps.googleapis.com", "fonts.googleapis.com", "api.line.me"]) {
  await p.click("button:has-text('Add a site')"); await p.waitForSelector(".modal input");
  if (h === "maps.googleapis.com") {
    await p.fill(".modal input", h);
    await highlight(p, [{ sel: ".modal input", n: 2, pos: "l" }, { sel: ".modal button:has-text('Add')", n: 3, pos: "r" }]);
    await shot(p, "settings/csp-02-add", around([await rect(p, ".modal")], M)); await clear(p);
  } else await p.fill(".modal input", h);
  await p.click(".modal button:has-text('Add')"); await settle(p, 800);
}
await highlight(p, [{ sel: "button:has-text('Add a site')", n: 1, pos: "l" }, { sel: "button.sw[role=switch]", n: 2, pos: "l" }, { sel: ".listbar .seg", n: 3, pos: "tr" }, { sel: ".rcard >> nth=0 >> .phactions", n: 4, pos: "l" }]);
await shot(p, "settings/csp-01-tour", around([await rect(p, ".ph"), await rect(p, ".rcard >> nth=2")], pad));
await clear(p);
// allow two, block one
await p.click("button[aria-label='Allow maps.googleapis.com']"); await settle(p, 600);
await p.click("button[aria-label='Allow fonts.googleapis.com']"); await settle(p, 600);
await p.click("button[aria-label='Block api.line.me']"); await settle(p, 600);
await p.click(".listbar .seg button:has-text('Allow')"); await settle(p, 400);
await highlight(p, [{ sel: ".listbar .seg button.on", n: 1, pos: "tl" }, { sel: ".rcard >> nth=0 >> button[role=switch]", n: 2, pos: "l" }, { sel: ".rcard >> nth=0 >> button:has-text('History')", n: 3, pos: "r" }]);
await shot(p, "settings/csp-03-allowed", around([await rect(p, ".listbar"), await rect(p, ".rcard >> nth=1")], pad));
await clear(p);
await p.click(".rcard >> nth=0 >> button:has-text('History')"); await p.waitForSelector(".modal");
await shot(p, "settings/csp-04-history", around([await rect(p, ".modal")], M));
await p.click(".modal button:has-text('Close')"); await p.waitForTimeout(300);
await p.click("button.sw[role=switch]"); await p.waitForSelector(".modal");
await highlight(p, [{ sel: ".modal button:has-text('Turn on blocking')", n: 1, pos: "r" }]);
await shot(p, "settings/csp-05-enforce", around([await rect(p, ".modal")], M)); await clear(p);
await p.click(".modal button:has-text('Cancel')"); await p.waitForTimeout(300);
// ---- Email
await go(s, "/console/settings/email", 1200);
await p.fill("input[placeholder='AEGIS Store'], .field:has(label:has-text('Sender name')) input", "AEGIS Store");
await p.fill(".field:has(label:text-is('From email')) input", "appstore-noreply@company.co.th");
await p.fill(".field:has(label:text-is('SMTP host')) input", "smtp.gmail.com");
await p.fill(".field:has(label:text-is('Port')) input", "587");
await p.fill(".field:has(label:text-is('Username')) input", "appstore-noreply@company.co.th");
await p.fill(".field:has(label:text-is('Password')) input", "example-app-password");
await highlight(p, [{ sel: "[aria-label='Provider']", n: 1, pos: "r" }, { sel: ".field:has(label:text-is('From email')) input", n: 2, pos: "r" }, { sel: ".field:has(label:text-is('SMTP host')) input", n: 3, pos: "l" }, { sel: "button:has-text('+ Add header')", n: 4, pos: "r" }, { sel: "button:has-text('Save email settings')", n: 5, pos: "r" }]);
const eb = ".box:has(h3:text-is('Email credentials'))";
await toTop(p, eb, 20);
await shot(p, "settings/email-01-form", around([await rect(p, eb)], pad));
await clear(p);
await p.click("[aria-label='Provider']"); await p.waitForTimeout(300);
await highlight(p, [{ sel: ".as-sel-menu", n: 1, pos: "r" }]);
await shot(p, "settings/email-02-provider", around([await rect(p, "[aria-label='Provider']"), await rect(p, ".as-sel-menu")], { l: 24, t: 24, r: 60, b: 16 }));
await clear(p); await p.keyboard.press("Escape"); await p.waitForTimeout(200);
await p.click("button:has-text('Save email settings')"); await settle(p, 1200);
await toTop(p, eb, 20);
await highlight(p, [{ text: "✓ Configured", exact: false, n: 1, pos: "r" }, { sel: `${eb} button:text-is('Remove')`, n: 2, pos: "r" }, { sel: "button:has-text('Send test')", n: 3, pos: "r" }]);
await shot(p, "settings/email-03-saved", { x: 300, y: 0, w: 932, h: 800 });
await clear(p);
await p.click(`${eb} button:text-is('Remove')`); await p.waitForSelector(".modal");
await shot(p, "settings/email-04-remove", around([await rect(p, ".modal")], M));
await p.click(".modal button:has-text('Cancel')"); await p.waitForTimeout(300);
// ---- Sign-in
await go(s, "/console/settings/signin", 1200);
await highlight(p, [{ sel: ".frow >> nth=0 >> .pill", n: 1, pos: "l" }, { sel: ".frow >> nth=0 >> button", n: 2, pos: "r" }]);
await shot(p, "settings/signin-01", around([await rect(p, ".tabbar"), await rect(p, ".box >> nth=0")], pad));
await clear(p);
// ---- Approvals: seed has all three automatic; put them back to review first
await go(s, "/console/settings/approvals", 1200);
for (let i = 0; i < 3; i++) { const b = p.locator("button:has-text('Review these')").first(); if (await b.count()) { await b.click(); await settle(p, 700); } }
await highlight(p, [{ sel: ".frow >> nth=0 >> .pill", n: 1, pos: "l" }, { sel: ".frow >> nth=0 >> button", n: 2, pos: "r" }]);
await shot(p, "settings/appr-01", around([await rect(p, ".ph"), await rect(p, ".box")], pad));
await clear(p);
await p.click(".frow >> nth=0 >> button"); await p.waitForSelector(".modal");
await highlight(p, [{ sel: ".modal button:has-text('Turn on')", n: 3, pos: "r" }]);
await shot(p, "settings/appr-02-dialog", around([await rect(p, ".modal")], M)); await clear(p);
await p.click(".modal button:has-text('Cancel')"); await p.waitForTimeout(300);
await p.click(".frow >> nth=1 >> button"); await settle(p, 900);
await highlight(p, [{ sel: ".frow >> nth=1 >> .pill", n: 4, pos: "l" }, { sel: ".frow >> nth=1 >> button", n: 5, pos: "r" }]);
await shot(p, "settings/appr-03-auto", around([await rect(p, ".box")], pad));
await clear(p);
await p.click(".frow >> nth=1 >> button"); await settle(p, 700);
await s.close();
