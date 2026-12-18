import { start, settle, highlight, clear, go, shot, rect, around } from "../settings/h.mjs";
const s = await start({ base: 5100, persona: "picha@company.co.th" });
const p = s.page;
await go(s, "/console/app/expense-tracker", 1500);
await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.includes("AppStore.employees()")) n.nodeValue = n.nodeValue.replace("removed AppStore.employees() directory API", "removed staff-directory helper"); });
const b = p.locator(".box:has-text('Update needed')").first();
console.log(await b.count(), p.url());
await shot(p, "app-patches/owner-01-banner", around([await rect(p, b)], { l: 12, t: 12, r: 12, b: 12 }));
await s.close();
