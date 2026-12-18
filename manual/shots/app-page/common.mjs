// Shared helpers for the app-page / advanced / capabilities shots (store BASE 4800, run 00-setup.mjs first).
import { start, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
export { highlight, clear };
export const BASE = Number(process.env.BASE || 4800);
export const MANUAL = "/Users/firstz/Downloads/aegis-manual-starter/manual";
// ONLY=name1,name2 (image names without chapter or .webp) writes just those images; the rest of the flow still runs.
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
export async function open(persona = "somchai@company.co.th") { return start({ base: BASE, persona, height: 1500 }); }
/** Open a console path, wait for the page, and show the real store's addresses instead of local ones. */
export async function go(s, path, wait = ".ph") {
  await s.page.goto(s.console + path, { waitUntil: "domcontentloaded" });
  await s.page.waitForSelector(wait, { timeout: 20000 }).catch(() => {});
  await s.page.waitForTimeout(1500);
  await fixUrls(s.page);
}
export async function fixUrls(page) {
  await page.evaluate(() => {
    const map = [[/http:\/\/localhost:\d+1\//g, "https://apps.company.co.th/"], [/http:\/\/localhost:\d+/g, "https://appstore.company.co.th"],
      [/app-store-console@local-dev-not-a-real-account\.iam\.gserviceaccount\.com/g, "app-store-console@your-project.iam.gserviceaccount.com"]];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { let t = n.nodeValue; for (const [r, v] of map) t = t.replace(r, v); if (t !== n.nodeValue) n.nodeValue = t; }
    document.querySelectorAll("input,textarea").forEach((el) => { for (const [r, v] of map) el.value = el.value.replace(r, v); });
  });
}
/** capture into img/<chapter>/<name>.webp, print the size for the <img> tag */
export async function shot(s, chapter, name, opts) {
  if (ONLY && !ONLY.includes(name)) return { w: 0, h: 0, bytes: 0 };
  const r = await capture(s.page, `${MANUAL}/img/${chapter}/${name}.webp`, opts);
  console.log(name, r.w ?? 1280, r.h ?? 800, Math.round(r.bytes / 1024) + "KB");
  return r;
}
/** viewport rect of an element (for clips) */
export async function rect(page, sel) { const b = await page.locator(sel).first().boundingBox(); return b; }
/** clip around elements: from top of a to bottom of b (viewport coords), full content-column width */
export async function colClip(page, topSel, botSel, { pad = 14, x = 360, w = 900 } = {}) {
  const a = await page.locator(topSel).first().boundingBox(); const b = await page.locator(botSel ?? topSel).first().boundingBox();
  return { x, y: a.y - pad, w, h: b.y + b.height - a.y + 2 * pad };
}
/** capture without waiting for the network (for short-lived toasts). clip in viewport coords */
export async function fastShot(s, chapter, name, clip) {
  if (ONLY && !ONLY.includes(name)) return;
  const fs = await import("node:fs");
  const png = await s.page.screenshot({ type: "png", clip: { x: clip.x, y: clip.y, width: clip.w, height: clip.h } });
  const enc = await s.page.context().newPage();
  const url = await enc.evaluate(async ({ b64 }) => { const i = new Image(); i.src = "data:image/png;base64," + b64; await i.decode();
    const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", 0.92); }, { b64: png.toString("base64") });
  await enc.close();
  const buf = Buffer.from(url.split(",")[1], "base64"); fs.writeFileSync(`${MANUAL}/img/${chapter}/${name}.webp`, buf);
  console.log(name, clip.w, clip.h, Math.round(buf.length / 1024) + "KB");
}
/** bounding box of the visible match */
export async function bb(page, sel) { const l = page.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); return l.boundingBox(); }
/** clip around a box (viewport coords) with padding, clamped to the content column */
export function around(b, { padX = 16, padY = 14, minW = 0 } = {}) {
  const w = Math.max(minW, b.width + 2 * padX); return { x: Math.max(0, b.x - padX), y: Math.max(0, b.y - padY), w, h: b.height + 2 * padY };
}
/** scroll so `sel` sits near the top, then return viewport boxes for top/bottom selectors without scrolling again */
export async function topBoxes(page, top, bot) {
  const t = page.locator(top).filter({ visible: true }).first();
  const y = await t.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, Math.max(0, y - 40)), y); await page.waitForTimeout(200);
  const a = await t.boundingBox(); const z = bot ? await page.locator(bot).filter({ visible: true }).first().boundingBox() : a;
  return [a, z];
}
