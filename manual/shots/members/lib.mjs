// Shared helpers for the members + reviews shot scripts. Store: tools/up.sh 5450 (port 5000 is taken by macOS AirPlay).
// Start the store with EXTERNAL_AUTH_METHOD=password so the External tab shows email + password guests:
//   EXTERNAL_AUTH_METHOD=password REPO=<aegis-source> bash tools/up.sh 5450
export * from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
import { capture as cap } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
import fs from "node:fs";
export const BASE = Number(process.env.BASE || 5450);
const MAN = "/Users/firstz/Downloads/aegis-manual-starter/manual";
const SIZES = MAN + "/shots/sizes.json";
export function shotter(page_id) {
  return async function shot(page, name, opts) {
    const r = await cap(page, `${MAN}/img/${page_id}/${name}.webp`, opts);
    const w = r.w ?? page.viewportSize().width, h = r.h ?? page.viewportSize().height;
    console.log("SHOT", name, w, h, Math.round(r.bytes / 1024) + "KB");
    let all = {}; try { all = JSON.parse(fs.readFileSync(SIZES, "utf8")); } catch {}
    all[`${page_id}/${name}`] = [w, h]; fs.writeFileSync(SIZES, JSON.stringify(all, null, 1));
    return r;
  };
}
export async function rect(page, sel) { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error("no rect " + sel); return b; }
/** a clip around a locator, widened to at least minW and clamped to the viewport */
export async function around(page, sel, { pad = 12, minW = 0, extraH = 0, top = 0 } = {}) {
  const b = await rect(page, sel);
  let x = b.x - pad, w = b.width + 2 * pad;
  if (w < minW) { x -= (minW - w) / 2; w = minW; }
  return { x: Math.max(0, x), y: Math.max(0, b.y - pad - top), w, h: b.height + 2 * pad + extraH + top };
}
export async function toasts(page, show) { await page.evaluate((show) => { let st = document.getElementById("__nt"); if (!st) { st = document.createElement("style"); st.id = "__nt"; document.head.appendChild(st); } st.textContent = show ? "" : ".toast{display:none!important}"; }, show); }
const API = `http://localhost:${BASE}`;
export async function api(path, method = "GET", body, as = "picha@company.co.th") {
  const r = await fetch(API + path, { method, headers: { "x-goog-authenticated-user-email": as, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); try { return JSON.parse(t); } catch { return t; }
}
/** open a console page and wait until the brand logo and data have loaded */
export async function go(s, path, ms = 1500) {
  await s.page.goto(s.console + path);
  const { settle } = await import("/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs");
  await settle(s.page, ms);
}
/** plan badges are commercial wording the manual does not show */
export async function noPlan(page) { await page.addStyleTag({ content: ".planchip{display:none!important}" }); }
