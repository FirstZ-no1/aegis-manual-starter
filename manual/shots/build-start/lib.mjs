// Shared helpers for the build-start / kit-start / kit-workflow shot scripts (store at BASE 4700).
export const M = "/Users/firstz/Downloads/aegis-manual-starter/manual";
export const BASE = 4700;
export { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
import { capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
/** Swap local hosts for the real AEGIS Store hosts in visible text (screenshots only). */
export async function muzeHosts(page) {
  await page.evaluate(() => {
    const map = [[/https?:\/\/localhost:4701/g, "https://apps.company.co.th"], [/https?:\/\/localhost:470[02]/g, "https://appstore.company.co.th"], [/localhost:4701/g, "apps.company.co.th"], [/localhost:470[02]/g, "appstore.company.co.th"]];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { let t = n.nodeValue; for (const [re, v] of map) t = t.replace(re, v); if (t !== n.nodeValue) n.nodeValue = t; }
  });
}
export async function noToast(page) { await page.addStyleTag({ content: ".toast,.toasts{display:none!important}" }).catch(() => {}); }
/** Capture a clip around the union of locators (+pad), clamped to the viewport. Logs w x h. */
export async function around(page, out, sels, { pad = 20, padX, padY, x0, w, top = 80 } = {}) {
  const L = (s) => (typeof s === "string" ? page.locator(s).first() : s);
  { const a = await L(sels[0]).boundingBox(), z = await L(sels[sels.length - 1]).boundingBox(), vp = page.viewportSize();
    if (a && z && (a.y < 0 || z.y + z.height > vp.height - 10)) { await page.evaluate((dy) => window.scrollBy(0, dy), a.y - top); await page.waitForTimeout(200); } }
  const bs = [];
  for (const s of sels) { const b = await L(s).boundingBox(); if (!b) throw new Error("no box " + s); bs.push(b); }
  const vp = page.viewportSize(), px = padX ?? pad, py = padY ?? pad;
  let x = Math.min(...bs.map((b) => b.x)) - px, y = Math.min(...bs.map((b) => b.y)) - py;
  let r = Math.max(...bs.map((b) => b.x + b.width)) + px, btm = Math.max(...bs.map((b) => b.y + b.height)) + py;
  if (x0 != null) x = x0; if (w != null) r = x + w;
  x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y)); r = Math.min(vp.width, Math.round(r)); btm = Math.min(vp.height, Math.round(btm));
  const res = await capture(page, out, { clip: { x, y, w: r - x, h: btm - y } });
  console.log(out.split("/").slice(-2).join("/"), res.w, res.h, Math.round(res.bytes / 1024) + "KB");
  return res;
}
