// Screenshot helper for the AEGIS user manual.
// Sharp output: deviceScaleFactor 2, PNG capture, re-encoded to high-quality WebP by Chromium itself.
//
//   import { start, highlight, clear, capture } from "<tools>/shot.mjs";
//   const s = await start({ base: 4400, persona: "picha@company.co.th" });   // console = base+2, apps = base+1
//   await s.page.goto(s.console + "/console/apps");
//   await highlight(s.page, [{ sel: "button:has-text('Create app')", n: 1 }, { text: "My Apps", n: 2, label: "เมนู" }]);
//   await capture(s.page, "/abs/out/dir/my-apps-create.webp", { area: "main" });   // or { sel }, { clip }, { full: true }
//   await s.close();
//
// Target forms for highlight(): { sel } any Playwright selector · { text } exact visible text · { box:{x,y,w,h} } CSS px.
// Options per target: n (number badge), label (short Thai text beside the badge), pad (px, default 6),
//   pos ("tr" | "tl" | "br" | "bl" | "r" | "l", where the badge sits; default "tl"), shape ("rect" | "pill").
// highlight(page, targets, { dim: true }) darkens everything outside the boxes (spotlight) — use for "click here" steps.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const HL = "#E5243B";          // highlight red — reads on light and dark UI

export async function start({ base = 4400, persona = "picha@company.co.th", width = 1280, height = 800, dark = false } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: 2, locale: "en-US", timezoneId: "Asia/Bangkok",
    colorScheme: dark ? "dark" : "light",
    extraHTTPHeaders: persona ? { "x-goog-authenticated-user-email": persona } : {},
  });
  if (persona) await ctx.addInitScript((e) => { try { localStorage.setItem("mzDevEmail", e); } catch {} }, persona);
  // Hide the text caret + make animations instant so every capture is deterministic.
  await ctx.addInitScript(() => {
    const css = "*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;caret-color:transparent!important}";
    const add = () => { const st = document.createElement("style"); st.textContent = css; document.documentElement.appendChild(st); };
    if (document.documentElement) add(); else document.addEventListener("DOMContentLoaded", add);
  });
  const page = await ctx.newPage();
  return {
    browser, ctx, page,
    console: `http://localhost:${base + 2}`, apps: `http://localhost:${base + 1}`, api: `http://localhost:${base}`,
    // Switch persona: call start() again with another persona (separate browser, no state leaks).
    close: () => browser.close(),
  };
}

/** Let the SPA finish: network idle + fonts + a short settle. */
export async function settle(page, ms = 400) {
  try { await page.waitForLoadState("networkidle", { timeout: 8000 }); } catch {}
  try { await page.evaluate(() => document.fonts && document.fonts.ready); } catch {}
  await page.waitForTimeout(ms);
}

async function rectOf(page, t) {
  if (t.box) return t.box;
  const loc = t.sel ? page.locator(t.sel).first() : page.getByText(t.text, { exact: t.exact ?? true }).first();
  await loc.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
  const b = await loc.boundingBox({ timeout: 5000 });
  if (!b) throw new Error("highlight target not found: " + JSON.stringify(t));
  // boundingBox is viewport-relative; convert to document coords for the absolute overlay.
  const sc = await page.evaluate(() => ({ x: scrollX, y: scrollY }));
  return { x: b.x + sc.x, y: b.y + sc.y, w: b.width, h: b.height };
}

/** Draw highlight boxes (+ numbered badges / labels) on top of the page. Returns the union rect (doc coords). */
export async function highlight(page, targets, { dim = false } = {}) {
  await clear(page);
  const rects = [];
  for (const t of targets) rects.push({ ...(await rectOf(page, t)), n: t.n, label: t.label, pad: t.pad ?? 6, pos: t.pos || (t.label ? "t" : "tl"), shape: t.shape || "rect" });
  await page.evaluate(({ rects, dim, HL }) => {
    const root = document.createElement("div"); root.id = "__mhl"; document.body.appendChild(root);
    root.style.cssText = `position:absolute;left:0;top:0;width:${document.documentElement.scrollWidth}px;height:${document.documentElement.scrollHeight}px;pointer-events:none;z-index:2147483647`;
    if (dim) {
      // Spotlight: one SVG with a mask that cuts the boxes out of a translucent veil.
      const W = document.documentElement.scrollWidth, H = document.documentElement.scrollHeight;
      const holes = rects.map((r) => `<rect x="${r.x - r.pad}" y="${r.y - r.pad}" width="${r.w + 2 * r.pad}" height="${r.h + 2 * r.pad}" rx="${r.shape === "pill" ? (r.h + 2 * r.pad) / 2 : 8}" fill="black"/>`).join("");
      root.insertAdjacentHTML("beforeend", `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0"><defs><mask id="__m"><rect width="100%" height="100%" fill="white"/>${holes}</mask></defs><rect width="100%" height="100%" fill="rgba(15,18,25,.38)" mask="url(#__m)"/></svg>`);
    }
    for (const r of rects) {
      const b = document.createElement("div");
      const rad = r.shape === "pill" ? (r.h + 2 * r.pad) / 2 : 8;
      b.style.cssText = `position:absolute;left:${r.x - r.pad}px;top:${r.y - r.pad}px;width:${r.w + 2 * r.pad}px;height:${r.h + 2 * r.pad}px;border:3px solid ${HL};border-radius:${rad}px;box-shadow:0 0 0 2px #fff,0 0 0 5px rgba(229,36,59,.18);box-sizing:border-box`;
      root.appendChild(b);
      if (r.n != null || r.label) {
        const tag = document.createElement("div");
        tag.style.cssText = `position:absolute;display:flex;align-items:center;gap:6px;font:600 13px/1 "IBM Plex Sans Thai",-apple-system,"Segoe UI",sans-serif;white-space:nowrap`;
        if (r.n != null) tag.insertAdjacentHTML("beforeend", `<span style="display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:${HL};color:#fff;font-size:13px;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.25)">${r.n}</span>`);
        if (r.label) tag.insertAdjacentHTML("beforeend", `<span style="background:${HL};color:#fff;padding:5px 9px;border-radius:6px;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.2)">${r.label}</span>`);
        root.appendChild(tag);
        const L = r.x - r.pad, T = r.y - r.pad, R = r.x + r.w + r.pad, B = r.y + r.h + r.pad, tw = tag.offsetWidth, th = tag.offsetHeight;
        const M = (T + B) / 2 - th / 2;
        const p = { tl: [L - tw + 8, T - th + 8], tr: [R - 8, T - th + 8], bl: [L - tw + 8, B - 8], br: [R - 8, B - 8],
          t: [L, T - th - 8], b: [L, B + 8], r: [R + 10, M], l: [L - tw - 10, M] }[r.pos] || [L - tw + 8, T - th + 8];
        if (r.pos === "t" && p[1] < 4) { p[1] = B + 8; }   // no room above -> below
        tag.style.left = Math.max(2, p[0]) + "px"; tag.style.top = Math.max(2, p[1]) + "px";
      }
    }
  }, { rects, dim, HL });
  const x = Math.min(...rects.map((r) => r.x - r.pad)), y = Math.min(...rects.map((r) => r.y - r.pad));
  return { x, y, w: Math.max(...rects.map((r) => r.x + r.w + r.pad)) - x, h: Math.max(...rects.map((r) => r.y + r.h + r.pad)) - y };
}

export async function clear(page) { await page.evaluate(() => document.getElementById("__mhl")?.remove()); }

/**
 * Save a screenshot as WebP (quality .92, 2x pixels).
 *   area: "viewport" (default) | "main" (the console content column, without the left nav) | "full" (whole page)
 *   sel:  crop to this element (+margin)       clip: {x,y,w,h} CSS px (viewport coords)
 *   margin: px added around sel crops (default 16)
 */
export async function capture(page, out, { area = "viewport", sel, clip, margin = 16, quality = 0.92 } = {}) {
  await settle(page, 250);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let opts = { type: "png", animations: "disabled", caret: "hide" };
  if (sel) {
    const b = await page.locator(sel).first().boundingBox();
    if (!b) throw new Error("capture sel not found: " + sel);
    const vp = page.viewportSize();
    const x = Math.max(0, b.x - margin), y = Math.max(0, b.y - margin);
    opts.clip = { x, y, width: Math.min(vp.width - x, b.width + 2 * margin), height: Math.min(vp.height - y, b.height + 2 * margin) };
  } else if (clip) {
    const vp = page.viewportSize();
    const x = Math.max(0, clip.x), y = Math.max(0, clip.y);
    opts.clip = { x, y, width: Math.min(vp.width - x, clip.w), height: Math.min(vp.height - y, clip.h) };   // clamp: report the REAL size
  }
  else if (area === "full") opts.fullPage = true;
  else if (area === "main") {
    const b = await page.locator("main, .main, [role=main]").first().boundingBox().catch(() => null);
    const vp = page.viewportSize();
    if (b) opts.clip = { x: Math.max(0, b.x), y: Math.max(0, b.y), width: Math.min(vp.width - Math.max(0, b.x), b.width), height: Math.min(vp.height - Math.max(0, b.y), b.height) };
  }
  if (opts.clip) {
    // Grow the crop so no highlight box, badge or label is cut at the image edge.
    const vp = page.viewportSize(), M = 8;
    const marks = await page.evaluate(() => [...(document.getElementById("__mhl")?.children || [])].filter((e) => e.tagName !== "svg").map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    let { x, y, width, height } = opts.clip, x2 = x + width, y2 = y + height;
    for (const [l, t, r, b] of marks) {
      const cut = l < x || t < y || r > x2 || b > y2, inside = r > x && l < x2 && b > y && t < y2;
      if (!cut || !inside) continue;
      x = Math.min(x, l - M); y = Math.min(y, t - M); x2 = Math.max(x2, r + M); y2 = Math.max(y2, b + M);
    }
    x = Math.max(0, x); y = Math.max(0, y); x2 = Math.min(vp.width, x2); y2 = Math.min(vp.height, y2);
    opts.clip = { x, y, width: x2 - x, height: y2 - y };
  }
  const png = await page.screenshot(opts);
  // Re-encode via a throwaway page so we need no image library.
  const enc = await page.context().newPage();
  const dataUrl = await enc.evaluate(async ({ b64, q }) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext("2d").drawImage(img, 0, 0); return c.toDataURL("image/webp", q);
  }, { b64: png.toString("base64"), q: quality });
  await enc.close();
  const buf = Buffer.from(dataUrl.split(",")[1], "base64");
  if (out.endsWith(".png")) fs.writeFileSync(out, png); else fs.writeFileSync(out, buf);
  return { out, bytes: buf.length, ...(opts.clip ? { w: Math.round(opts.clip.width), h: Math.round(opts.clip.height) } : {}) };
}
