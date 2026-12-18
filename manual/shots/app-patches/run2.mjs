// Second pass: uses an open run started from the New incident form (run.mjs) — its sample reasons are replaced with plain words.
import { start, settle, highlight, clear, go, shot, rect, around } from "../settings/h.mjs";
const s = await start({ base: 5100, persona: "picha@company.co.th", height: 1400 });
const p = s.page;
const M = { l: 40, t: 20, r: 40, b: 20 };
const bb = async (sel) => p.locator(sel).first().boundingBox();
const plain = () => p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) {
  if (n.nodeValue.includes("APP_PATCH_AFFECTED")) n.nodeValue = "Imports the PDF library at version 3.1.";
  if (n.nodeValue.includes("AppStore.employees()")) n.nodeValue = n.nodeValue.replace("the removed AppStore.employees() directory API", "the removed staff-directory helper").replace("Calls the removed AppStore.employees() directory API.", "Calls the removed staff-directory helper."); } });
const box = ".box:has(h3:text-is('Incident scan'))";
await go(s, "/console/apppatch", 1500);
if (await p.locator("button:has-text('+ New incident')").count()) {
  await p.click("button:has-text('+ New incident')"); await settle(p, 800);
  const ta = p.locator(".box:has(h3:text-is('New incident')) textarea");
  await ta.nth(0).fill("มีประกาศช่องโหว่ใน library สร้าง PDF ที่หลาย app ใช้ (version ต่ำกว่า 3.2)");
  await ta.nth(1).fill("app ที่ใช้ library สร้าง PDF ตัวนี้ หรือเรียกฟังก์ชันพิมพ์ใบเสร็จที่มีช่องโหว่");
  await p.click("button:has-text('Start scan')"); await settle(p, 4000);
  await go(s, "/console/apppatch", 1500);
}
await p.click("button:has-text('Open the current incident')"); await settle(p, 1000); await plain();
await highlight(p, [{ sel: `${box} .pill >> nth=0`, n: 1, pos: "l" }, { text: "9 scanned", exact: false, n: 2, pos: "tl", pad: 4 }, { sel: `${box} .pill.bad >> nth=0`, n: 3, pos: "l" }, { sel: "[aria-label='Action for expense-tracker']", n: 4, pos: "tl" }, { text: "Not affected (7)", n: 5, pos: "tl", pad: 4 }]);
await p.evaluate(() => scrollTo(0, 0));
await shot(p, "app-patches/run-01-report", around([await bb(box + " h3"), await bb(`${box} .pill >> nth=0`), await bb("text=Not affected (7)")], { l: 30, t: 16, r: 16, b: 120 }));
await clear(p);
await p.click("[aria-label='Action for lunch-vote']"); await p.waitForTimeout(300);
await highlight(p, [{ sel: ".as-sel-menu", n: 1, pos: "l" }]);
await shot(p, "app-patches/run-02-actions", around([await bb("[aria-label='Action for lunch-vote']"), await bb(".as-sel-menu"), await bb("text=lunch-vote")], { l: 16, t: 16, r: 16, b: 16 }));
await clear(p);
await p.click(".as-sel-menu >> text=Leave as-is + note"); await p.waitForTimeout(200);
await p.fill("input[placeholder^='Note']", "กำลังติดต่อเจ้าของ app ให้แก้ภายในสัปดาห์นี้");
await p.fill("input[type=number]", "7");
await p.evaluate(() => scrollTo(0, 0));
await highlight(p, [{ sel: "input[placeholder^='Note']", n: 1, pos: "tl" }, { sel: "input[type=number]", n: 2, pos: "r" }, { sel: "button:has-text('Apply actions')", n: 3, pos: "tl" }]);
await p.evaluate(() => scrollTo(0, 0));
await shot(p, "app-patches/run-03-apply", around([await bb("text=expense-tracker"), await bb("[aria-label='Action for expense-tracker']"), await bb("button:has-text('Close without acting')")], { l: 30, t: 16, r: 16, b: 16 }, { width: 1280, height: 1400 }));
await clear(p);
await p.click("button:has-text('Close without acting')"); await p.waitForSelector(".modal");
await shot(p, "app-patches/run-06-close", around([await bb(".modal")], M));
await p.click(".modal button:has-text('Cancel')"); await p.waitForTimeout(300);
await p.click("button:has-text('Delete run')"); await p.waitForSelector(".modal");
await shot(p, "app-patches/run-07-delete", around([await bb(".modal")], M));
await p.click(".modal button:has-text('Delete')"); await settle(p, 1200);
// list now: no open incident -> + New incident, seed run done
await go(s, "/console/apppatch", 1200); await plain();
await highlight(p, [{ sel: "button:has-text('+ New incident')", n: 1, pos: "l" }, { sel: ".box:has(h3:text-is('Recent runs')) .pill >> nth=0", n: 2, pos: "l" }]);
await shot(p, "app-patches/list-02", around([await bb(".ph"), await bb(".box:has(h3:text-is('Recent runs'))")], { l: 30, t: 12, r: 12, b: 12 }));
await clear(p);
await p.click(".box:has(h3:text-is('Recent runs')) button:has-text('Open')"); await settle(p, 900); await plain();
await p.evaluate(() => scrollTo(0, 0));
await highlight(p, [{ sel: `${box} .pill >> nth=0`, n: 1, pos: "l" }, { sel: `${box} .pill.approved >> nth=1`, n: 2, pos: "r" }, { sel: `${box} .pill.approved >> nth=2`, n: 3, pos: "r" }]);
await shot(p, "app-patches/run-05-done", around([await bb(box + " h3"), await bb(`${box} .pill >> nth=0`), await bb("text=lunch-vote")], { l: 24, t: 16, r: 16, b: 50 }));
await s.close();
