// Shared helpers for the integrations / datasets / extensions / arsenals shot scripts (BASE 5200; override with BASE=<port>).
// ONLY=a,b (image names without .webp, e.g. integrations/ai-02-keys) writes just those images; the flow still runs.
export { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
import { start as _start, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
export const MANUAL = "/Users/firstz/Downloads/aegis-manual-starter/manual";
export const BASE = Number(process.env.BASE || 5200);
export const API = `http://localhost:${BASE}`;
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const ADMIN_H = { "x-goog-authenticated-user-email": "picha@company.co.th", "content-type": "application/json" };
export async function apiCall(method, path, body, who = "picha@company.co.th") {
  const r = await fetch(`http://localhost:${BASE + 2}` + path, { method, headers: { ...ADMIN_H, "x-goog-authenticated-user-email": who }, body: body == null ? undefined : JSON.stringify(body) });
  const t = await r.text(); try { return JSON.parse(t); } catch { return t; }
}
export async function open(persona = "picha@company.co.th", height = 1000) {
  const s = await _start({ base: BASE, persona, height });
  // integrations 02-04: narrow the console column by 36 px (908 -> 872 px) so a whole page plus its badges fits a 900 px crop
  if (/\/integrations\/0[2-9]/.test(process.argv[1] || "")) await s.ctx.addInitScript(() => {
    const add = () => { const st = document.createElement("style"); st.textContent = ".shell{padding-right:60px!important}"; document.documentElement.appendChild(st); };
    if (document.documentElement) add(); else document.addEventListener("DOMContentLoaded", add);
  });
  s.page.setDefaultTimeout(10000);
  return s;
}
/** go + fixed wait (networkidle never settles on some screens) + scrub dev artefacts */
export async function go(s, path, ms = 2500) {
  await s.page.goto(s.console + path, { timeout: 20000 }); await s.page.waitForTimeout(ms); await scrub(s.page);
}
export async function scrub(page) {
  await page.evaluate((B) => {
    const fix = (t) => t.replace(/app-store-console@local-dev-not-a-real-account\.iam\.gserviceaccount\.com/g, "app-store-console@your-project.iam.gserviceaccount.com")
      .replaceAll(`http://localhost:${B + 2}`, "https://appstore.company.co.th").replaceAll(`http://localhost:${B + 1}`, "https://apps.company.co.th").replaceAll(`http://localhost:${B}`, "https://appstore.company.co.th");
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { const v = fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    for (const i of document.querySelectorAll("input,textarea")) { const v = fix(i.value); if (v !== i.value) i.value = v; }
  }, BASE);
}
export async function rect(page, loc) {
  const l = typeof loc === "string" ? page.locator(loc).first() : loc;
  const b = await l.boundingBox(); if (!b) throw new Error("no box " + loc);
  return b;
}
/** union of rects + padding, clamped */
export function around(rs, { l = 16, t = 16, r = 16, b = 16, minW = 0, top = 64 } = {}) {
  const x0 = Math.max(0, Math.min(...rs.map((q) => q.x)) - l), y0 = Math.max(top, Math.min(...rs.map((q) => q.y)) - t);
  let x1 = Math.min(1280, Math.max(...rs.map((q) => q.x + q.width)) + r); const y1 = Math.max(...rs.map((q) => q.y + q.height)) + b;
  if (x1 - x0 < minW) x1 = Math.min(1280, x0 + minW);
  return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
}
export async function toTop(page, loc, off = 80) {
  const l = typeof loc === "string" ? page.locator(loc).first() : loc;
  await l.evaluate((el, off) => { const y = el.getBoundingClientRect().top + scrollY - off; scrollTo(0, Math.max(0, y)); }, off);
  await page.waitForTimeout(200);
}
/** Integrations images stay <= 900 CSS px wide: widen the clip to hold every red box + badge, then trim back to 900
 *  (first the right side, keeping ~6 px left of the content column, never cutting a box or badge).
 *  The full-width "where am I" tour (01-tour, x 0, w 1280) is left as it is. */
async function fit900(page, clip) {
  if (!clip || clip.w >= 1280) return clip;
  const vw = page.viewportSize().width;
  const hl = await page.evaluate(() => { const r = document.getElementById("__mhl"); if (!r) return null;
    let a = Infinity, b = -Infinity; for (const el of r.querySelectorAll(":scope > div")) { const q = el.getBoundingClientRect(); a = Math.min(a, q.left); b = Math.max(b, q.right); }
    return a === Infinity ? null : { a, b }; });
  let x0 = Math.max(0, clip.x), x1 = Math.min(vw, clip.x + clip.w);
  if (hl) { x0 = Math.max(0, Math.min(x0, Math.floor(hl.a - 1))); x1 = Math.min(vw, Math.max(x1, Math.ceil(hl.b + 1))); }
  let extra = x1 - x0 - 900;
  if (extra > 0) {
    const roomL = hl ? Math.max(0, Math.floor(hl.a - 1) - x0) : extra, roomR = hl ? Math.max(0, x1 - Math.ceil(hl.b + 1)) : extra;
    let cutL = Math.min(roomL, 12); let cutR = Math.min(roomR, extra - cutL); cutL = Math.min(roomL, extra - cutR);
    x0 += cutL; x1 -= cutR;
    if (x1 - x0 > 900) { console.log("WARN red boxes wider than 900 px:", x1 - x0, await page.evaluate(() => [...document.querySelectorAll("#__mhl > div")].map((e) => { const q = e.getBoundingClientRect(); return Math.round(q.left) + "-" + Math.round(q.right); }).join(" "))); x1 = x0 + 900; }
  }
  return { ...clip, x: x0, w: x1 - x0 };
}
export async function shot(page, name, clip, { keepWide = false } = {}) {
  if (ONLY && !ONLY.includes(name)) return { w: clip?.w, h: clip?.h, bytes: 0 };
  await scrub(page);
  if (name.startsWith("integrations/") && !keepWide) clip = await fit900(page, clip);
  const r = await capture(page, `${MANUAL}/img/${name}.webp`, { clip });
  console.log(name, r.w ?? 1280, "x", r.h ?? 800, Math.round(r.bytes / 1024) + "KB");
  return r;
}
