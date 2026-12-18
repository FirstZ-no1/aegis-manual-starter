// Shared helpers for the settings / app-patches / activity shot scripts (store BASE 5100).
// Start the store with: EXTERNAL_AUTH_METHOD=password REPO=<aegis-source> bash tools/up.sh 5100   (external users sign in with a password, as on AEGIS Store)
export { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
import { capture, settle } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
export const MANUAL = "/Users/firstz/Downloads/aegis-manual-starter/manual";
export const BASE = 5100;
export let TOPCLAMP = 0; export function setTopClamp(v) { TOPCLAMP = v; }
export const API = "http://localhost:5100";
export const ADMIN_H = { "x-goog-authenticated-user-email": "picha@company.co.th", "content-type": "application/json" };
export async function apiCall(method, path, body) {
  const r = await fetch(API + path, { method, headers: ADMIN_H, body: body == null ? undefined : JSON.stringify(body) });
  const t = await r.text(); try { return JSON.parse(t); } catch { return t; }
}
export async function rect(page, loc) {
  const l = typeof loc === "string" ? page.locator(loc).first() : loc;
  await l.scrollIntoViewIfNeeded().catch(() => {});
  const b = await l.boundingBox(); if (!b) throw new Error("no box " + loc);
  return b;
}
export function around(rs, { l = 16, t = 16, r = 16, b = 16, minW = 0 } = {}, vp = { width: 1280, height: 800 }) {
  const x0 = Math.max(0, Math.min(...rs.map((q) => q.x)) - l), y0 = Math.max(TOPCLAMP, Math.min(...rs.map((q) => q.y)) - t);
  let x1 = Math.min(vp.width, Math.max(...rs.map((q) => q.x + q.width)) + r), y1 = Math.min(vp.height, Math.max(...rs.map((q) => q.y + q.height)) + b);
  if (x1 - x0 < minW) x1 = Math.min(vp.width, x0 + minW);
  return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
}
export async function toTop(page, loc, off = 90) {
  const l = typeof loc === "string" ? page.locator(loc).first() : loc;
  await l.evaluate((el, off) => { const y = el.getBoundingClientRect().top + scrollY - off; scrollTo(0, Math.max(0, y)); }, off);
  await page.waitForTimeout(150);
}
export async function shot(page, name, clip) {
  const r = await capture(page, `${MANUAL}/img/${name}.webp`, clip ? { clip } : {});
  console.log(name, r.w ?? 1280, "x", r.h ?? 800, Math.round((r.bytes ?? 0) / 1024) + "KB");
  return r;
}
export async function go(s, path, ms = 900) { await s.page.goto(s.console + path); await settle(s.page, ms); }
/** hide plan chips (Launch / Premium) next to page titles — not part of Muze's manual */
export async function hideChips(page) { await page.addStyleTag({ content: "h1 .planchip, h1 [class*=plan], .ph h1 > span:not(.pill){display:none!important}" }); }
