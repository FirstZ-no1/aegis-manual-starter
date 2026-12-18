// Review queue chapter. Store: tools/up.sh 5450. Needs an access-change request on lunch-vote:
//   POST /api/apps/lunch-vote/access-request {mode:"list",emails:["nok@company.co.th","ploy@company.co.th"],groups:[]}
import { start, settle, highlight, clear, shotter, rect, toasts, api, go, noPlan, BASE } from "../members/lib.mjs";
const shot = shotter("reviews");
const step = process.argv[2] || "all";
const run = (k) => step === "all" || step === k;
const s = await start({ base: BASE, height: 1100 }); const p = s.page;
const M = ".modal";
const txt = async (sel, n = 900) => console.log("TXT", sel, (await p.locator(sel).first().innerText()).slice(0, n).replace(/\n+/g, " | "));
async function page(path) { await go(s, path, 1800); await noPlan(p); await toasts(p, false); }
const main = (y, h) => ({ x: 310, y, w: 930, h });
if (run("nav")) {
  await page("/console/review");
  const r = await rect(p, "text=App Reviews");
  await highlight(p, [{ sel: ":is(a,button):has-text('App Reviews')", n: 1, pad: 4 }, { sel: ":is(a,button):has-text('Server Access')", n: 2, pad: 4 }, { sel: ":is(a,button):has-text('AI Access')", n: 3, pad: 4 }, { sel: ":is(a,button):has-text('Data Access')", n: 4, pad: 4 }, { sel: ":is(a,button):has-text('Bug Reports')", n: 5, pad: 4 }]);
  await shot(p, "nav", { clip: { x: 40, y: r.y - 60, w: 560, h: 380 } }); await clear(p);
}
if (run("golive")) {
  await page("/console/review");
  const card = "[data-rv] >> nth=0";
  await highlight(p, [{ text: "→ Go live", n: 1, pad: 4 }, { sel: "[data-rv]:has-text('Payroll Peek') :is(a,button):has-text('Preview')", n: 2, pad: 4 }, { sel: "[data-rv]:has-text('Payroll Peek') button:text-is('Approve & go live')", n: 3, pad: 4 }, { sel: "[data-rv]:has-text('Payroll Peek') button:text-is('Decline')", n: 4, pad: 4 }, { sel: "[data-rv]:has-text('Payroll Peek') button:text-is('Delete')", n: 5, pad: 4 }]);
  { const b = await rect(p, "[data-rv]:has-text('Payroll Peek')"); await shot(p, "golive-card", { clip: main(b.y - 12, 160) }); } await clear(p);
  { const b = await rect(p, "text=What changed since live"); await shot(p, "golive-notes", { clip: main(b.y - 14, 640) }); }
  await txt(".content, #root", 50);
  // approve dialog
  await p.locator("button:text-is('Approve & go live')").first().click(); await settle(p, 1000);
  await txt(M, 1000); await shot(p, "golive-approve", { sel: M, margin: 8 });
  await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 500);
  await p.locator("[data-rv]:has-text('Payroll Peek') button:text-is('Decline')").first().click(); await settle(p, 800);
  await p.locator(M + " textarea").fill("หน้า History ยังแสดงเลขบัญชีเต็ม — กรุณาซ่อนให้เหลือ 4 ตัวท้ายก่อน Go live"); await settle(p, 300);
  await txt(M, 500); await shot(p, "golive-decline", { sel: M, margin: 8 });
  await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 500);
  await p.locator("button:text-is('Delete')").first().click(); await settle(p, 800);
  await txt(M, 600); await shot(p, "golive-delete", { sel: M, margin: 8 });
  await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 500);
  // access-change card
  const ac = await p.locator("text=Lunch Vote").count();
  if (ac) {
    await p.locator("text=Lunch Vote").first().scrollIntoViewIfNeeded(); await settle(p, 400);
    const b = await rect(p, "text=Lunch Vote");
    await highlight(p, [{ text: "→ Who can see it", n: 1, pad: 4 }, { text: "Review & approve", n: 2, pad: 4 }]);
    await shot(p, "access-card", { clip: main(b.y - 40, 270) }); await clear(p);
    await txt("[data-rv] >> nth=1", 600);
    await p.locator("button:text-is('Review & approve')").first().click(); await settle(p, 900);
    await txt(M, 800); await shot(p, "access-approve", { sel: M, margin: 8 });
    await p.locator(M + " button:text-is('Cancel')").click(); await settle(p, 400);
  }
}
if (run("server")) {
  await page("/console/serveraccess");
  await txt(".content, #root", 2500);
  await highlight(p, [{ sel: ".seg:visible", n: 1, pad: 3 }, { sel: "button:text-is('View code')", n: 2, pad: 3 }, { sel: "button:text-is('Approve')", n: 3, pad: 3 }, { sel: "button:text-is('Decline')", n: 4, pad: 3 }]);
  await shot(p, "server-pending", { clip: main(70, 540) }); await clear(p);
  await p.locator("button:text-is('View code')").first().click().catch(() => {}); await settle(p, 800);
  await shot(p, "server-code", { clip: main(70, 900) });
  await p.locator("button:text-is('Approve')").first().click(); await settle(p, 800);
  if (await p.locator(M).count()) { await txt(M, 600); await shot(p, "server-approve", { sel: M, margin: 8 }); await p.locator(M + " button:text-is('Cancel')").click(); }
  for (const t of ["Approved", "Monitor"]) {
    await p.locator(".seg button:visible").filter({ hasText: t }).first().click(); await settle(p, 1200);
    await txt(".content, #root", 1800);
    await shot(p, "server-" + t.toLowerCase(), { clip: main(70, t === "Monitor" ? 930 : 600) });
  }
}
if (run("ai")) {
  await page("/console/llmaccess");
  await txt(".content, #root", 1800);
  await shot(p, "ai-pending", { clip: main(70, 600) });
  await p.locator("button:text-is('Decline')").first().click(); await settle(p, 800);
  if (await p.locator(M).count()) { await txt(M, 500); await shot(p, "ai-decline", { sel: M, margin: 8 }); await p.locator(M + " button:text-is('Cancel')").click(); }
  for (const t of ["Approved", "Past"]) {
    await p.locator(".seg button:visible").filter({ hasText: t }).first().click(); await settle(p, 1000);
    await txt(".content, #root", 1200); await shot(p, "ai-" + t.toLowerCase(), { clip: main(70, 520) });
  }
}
if (run("data")) {
  await page("/console/dataaccess");
  await txt(".content, #root", 1800);
  await shot(p, "data-pending", { clip: main(70, 600) });
  for (const t of ["Active", "Past"]) {
    await p.locator(".seg button:visible").filter({ hasText: t }).first().click(); await settle(p, 1000);
    await txt(".content, #root", 1200); await shot(p, "data-" + t.toLowerCase(), { clip: main(70, 600) });
  }
}
if (run("bugs")) {
  await page("/console/reports");
  await txt(".content, #root", 2500);
  await shot(p, "bugs-list", { clip: main(70, 820) });
  const ans = p.locator("button:text-is('Answer')");
  if (await ans.count()) { await ans.first().click(); await settle(p, 900); await txt(M, 900); await shot(p, "bugs-answer", { sel: M, margin: 8 }); await p.locator(M + " button:text-is('Cancel')").click(); }
  await p.locator("button:text-is('Dismiss')").first().click(); await settle(p, 700);
  if (await p.locator(M).count()) { await txt(M, 400); await shot(p, "bugs-dismiss", { sel: M, margin: 8 }); await p.locator(M + " button:text-is('Cancel')").click(); }
}
await s.close();
