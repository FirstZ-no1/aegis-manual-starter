// Render the built manual (manual/site/index.html) to A4 PDFs in manual/site/pdf/:
//   aegis-manual.pdf            the whole manual: cover, contents with page numbers, part dividers, every chapter
//   aegis-manual-<chapter>.pdf  one chapter each (the "PDF บทนี้" link on that chapter's web page)
//   aegis-manual-role-<role>.pdf one booklet per role (ROLES below: whole chapters or chosen sections of them)
//
//   node tools/make-pdf.mjs                         # all of them (run python3 manual/build.py first)
//   node tools/make-pdf.mjs reviews,role:approver   # only these
//
// Page numbers: Chromium cannot print a "page N" reference itself, so every heading a contents line or a
// cross-reference points at carries an invisible marker; we render, ask PDFKit (tools/pdf-find.swift)
// which page each marker landed on, write the numbers in, and render again until they stop moving. The
// markers are absolutely positioned, so removing them for the final render does not move anything.
// Screenshots are re-encoded once to JPEG (1000 px, q50) in tools/.cache/pdf-img: Chromium embeds a JPEG
// as is but re-encodes WebP losslessly, which made the whole manual ~70 MB.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "manual/site/index.html");
const OUT = path.join(ROOT, "manual/site/pdf");
const CACHE = path.join(ROOT, "tools/.cache");
const FIND = path.join(CACHE, "pdf-find");
const ONLINE = process.env.MANUAL_URL || "https://apps.company.co.th/aegis-manual/";   // the manual app on the AEGIS store (change if its slug differs)
const MK = "QZMK";

export const PARTS = [
  ["Getting started", ["about"]],
  ["ใช้งาน store", ["signin", "store", "account", "assistant"]],
  ["สร้าง App", ["build-start", "kit-start", "kit-workflow", "app-page", "advanced", "capabilities"]],
  ["Builder Kit", ["kit-reference"]],
  ["Admin", ["admin-overview", "admin-apps", "insights", "members", "reviews", "settings", "app-patches", "activity", "integrations", "datasets", "extensions", "arsenals"]],
  ["Reference", ["reference"]],
];
const ALL = PARTS.flatMap(([, ids]) => ids);

// Role booklets. An item is a chapter id (the whole chapter) or [chapter id, [h2 ids to keep]].
// A cross-reference to something a booklet leaves out points at the online manual instead.
const SIGNIN = ["signin", ["signin", "signin-google", "signin-external", "signin-signout", "signin-noaccess"]];
const FAQ = ["reference", ["faq", "glossary"]];
export const ROLES = {
  admin: { name: "Admin", intro: "ดูแล store: ดูภาพรวมและการใช้งาน จัดการ app และสมาชิก ตัดสิน request ใน Review queue และตั้งค่า store เมนูที่เห็นขึ้นกับ permission ของ role คุณ",
    items: ["about", "signin", "account", "admin-overview", "admin-apps", "insights", "members", "reviews", "settings", "app-patches", "activity", "integrations", "datasets", "extensions", "arsenals", "reference"] },
  builder: { name: "Builder", intro: "สร้าง app กับ AI agent ผ่าน Builder Kit ทดสอบบน Staging ขอ go-live และดูแล app ของคุณหลัง live",
    items: ["about", "signin", "store", ["account", ["account"]], "build-start", "kit-start", "kit-workflow", "app-page", "advanced", "capabilities", "kit-reference", "reference"] },
  approver: { name: "Approver", intro: "ตรวจและตัดสิน request ใน Review queue เช่น การขอ go-live ของ app ลองใช้ build บน Staging ก่อนตัดสิน queue ที่เห็นขึ้นกับ permission ที่ role ของคุณได้รับ",
    items: [["about", ["lifecycle", "conventions"]], SIGNIN, ["store", ["store-staging"]], ["account", ["account", "email-prefs"]], "reviews", FAQ] },
  tester: { name: "Tester", intro: "ลองใช้ build ใหม่ของ app บน Staging ก่อนขึ้นจริง แล้วแจ้งผลหรือปัญหาให้ builder ของ app",
    items: [["about", ["lifecycle", "conventions"]], SIGNIN, ["store", ["store-open", "store-staging"]], ["account", ["account"]], FAQ] },
};

const only = (process.argv[2] || "").split(",").filter(Boolean);
for (const id of only) if (!ALL.includes(id) && !(id.startsWith("role:") && ROLES[id.slice(5)])) throw new Error("unknown chapter or role " + id);
if (!fs.existsSync(SITE)) throw new Error("build the site first: python3 manual/build.py");
if (!fs.existsSync(FIND)) execFileSync("swiftc", ["-O", path.join(ROOT, "tools/pdf-find.swift"), "-o", FIND], { stdio: "inherit" });
fs.mkdirSync(OUT, { recursive: true });

// ---- screenshots -> JPEG once (re-made only when the WebP is newer) ----
const html = fs.readFileSync(SITE, "utf8");
const jpg = {};
for (const src of new Set([...html.matchAll(/<img[^>]+src="(img\/[^"]+\.webp)"/g)].map((m) => m[1]))) {
  const from = path.join(ROOT, "manual/site", src), to = path.join(CACHE, "pdf-img", src.replace(/\.webp$/, ".jpg"));
  if (!fs.existsSync(to) || fs.statSync(to).mtimeMs < fs.statSync(from).mtimeMs) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    execFileSync("sips", ["-Z", "1000", "-s", "format", "jpeg", "-s", "formatOptions", "50", from, "--out", to], { stdio: "ignore" });
  }
  jpg[src] = "file://" + to;
}

const CSS = fs.readFileSync(path.join(ROOT, "tools/print.css"), "utf8");
const today = new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });

const browser = await chromium.launch();
const ctx = await browser.newContext({ colorScheme: "light" });

async function render(target) {
  const page = await ctx.newPage();
  await page.goto("file://" + SITE);
  const role = target.startsWith("role:") ? { key: target.slice(5), ...ROLES[target.slice(5)] } : null;
  const info = await page.evaluate(setup, { target, role, PARTS, ONLINE, MK, CSS, jpg, today });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: "print", colorScheme: "light" });
  const foot = `<div style="font:8px 'IBM Plex Sans Thai','Thonburi',sans-serif;color:#888;width:100%;padding:0 16mm;display:flex;justify-content:space-between">
    <span>${info.footLeft}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
  const opts = { format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: foot, preferCSSPageSize: true, outline: true, tagged: true };
  const tmp = path.join(CACHE, "pass.pdf");
  let prev = "";
  for (let pass = 1; pass <= 4; pass++) {
    await page.pdf({ ...opts, path: tmp });
    const map = {};
    for (const line of execFileSync(FIND, [tmp, MK], { encoding: "utf8" }).split("\n")) {
      const [k, v] = line.split(" ");
      if (k?.startsWith(MK) && !(k in map)) map[k] = +v;
    }
    const key = JSON.stringify(map);
    const missing = await page.evaluate(fillNumbers, map);
    if (missing.length) console.warn("  markers not found:", missing.slice(0, 5).join(", "), missing.length > 5 ? `(+${missing.length - 5})` : "");
    if (key === prev) break;
    prev = key;
    if (pass === 4) console.warn("  page numbers still moving after 4 passes");
  }
  await page.evaluate(() => document.querySelectorAll(".pdfmk").forEach((m) => m.remove()));
  await page.pdf({ ...opts, path: path.join(OUT, info.file) });
  await page.close();
  const st = fs.statSync(path.join(OUT, info.file));
  console.log(info.file, (st.size / 1048576).toFixed(1) + " MB");
}

// ---------- runs in the page ----------
function setup({ target, role, PARTS, ONLINE, MK, CSS, jpg, today }) {
  const full = target === "*";
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  const pages = $$("article.page");
  const byId = Object.fromEntries(pages.map((a) => [a.dataset.page, a]));
  const version = (document.querySelector("p.foot")?.textContent || "").trim();
  const host = pages[0].parentElement;
  const items = role ? role.items.map((it) => typeof it === "string" ? [it, null] : it) : null;
  const keep = full ? PARTS.flatMap(([, ids]) => ids) : role ? items.map(([id]) => id) : [target];
  for (const a of pages) { a.id = "pg-" + a.dataset.page; a.hidden = false; if (!keep.includes(a.dataset.page)) a.remove(); }
  for (const i of $$("img")) { i.loading = "eager"; const s = i.getAttribute("src"); if (jpg[s]) i.src = jpg[s]; }
  // a role booklet keeps only the sections it names (an h2 and everything up to the next one)
  if (role) for (const [id, secs] of items) {
    if (!secs) continue;
    let on = true;
    for (const n of [...byId[id].querySelector(".content").childNodes]) {
      if (n.nodeType === 1 && n.tagName === "H2") on = secs.includes(n.id);
      if (!on) n.remove();
    }
  }
  for (const d of $$("details.mtoc")) d.remove();
  for (const d of $$("details")) d.open = true;
  const title = (id) => byId[id].querySelector("h1").textContent.trim();
  const h2s = (id) => $$(".content h2[id]", byId[id]).map((h) => [h.id, h.textContent.trim()]);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const row = (cls, id, text) => `<div class="toc-row ${cls}"><a href="#${id}">${esc(text)}</a><span class="ld"></span><span class="pg" data-for="${id}">888</span></div>`;
  const online = ONLINE.replace(/^https:\/\/|\/$/g, "");
  const head = [];
  if (full) {
    const cover = document.createElement("section"); cover.className = "pdf-cover";
    cover.innerHTML = `<div><div class="k">AXONS AEGIS</div><h1>คู่มือการใช้งาน</h1>
      <p>ใช้งาน store, สร้าง app ด้วย Builder Kit และงานดูแล store สำหรับ admin พร้อมภาพหน้าจอทุกขั้นตอน</p></div>
      <div class="meta">${esc(version)}<br>พิมพ์เมื่อ ${today}<br>ฉบับออนไลน์ (ล่าสุดเสมอ): ${online}</div>`;
    head.push(cover);
    const toc = document.createElement("section"); toc.className = "pdf-toc";
    let t = "<h2>สารบัญ</h2>";
    for (const [part, ids] of PARTS) {
      t += `<div class="part">${esc(part)}</div>`;
      for (const id of ids) { t += row("ch", "pg-" + id, title(id)); for (const [hid, ht] of h2s(id)) t += row("sec", hid, ht); }
    }
    toc.innerHTML = t; head.push(toc);
  } else if (role) {
    const cover = document.createElement("section"); cover.className = "pdf-cover";
    cover.innerHTML = `<div><div class="k">AXONS AEGIS · คู่มือการใช้งาน</div><h1>คู่มือสำหรับ ${esc(role.name)}</h1>
      <p>${esc(role.intro)}</p></div>
      <div class="meta">${esc(version)}<br>พิมพ์เมื่อ ${today}<br>ฉบับออนไลน์และคู่มือส่วนอื่น: ${online}</div>`;
    head.push(cover);
    const toc = document.createElement("section"); toc.className = "pdf-toc";
    toc.innerHTML = "<h2>สารบัญ</h2>" + items.map(([id]) => row("ch", "pg-" + id, title(id)) + h2s(id).map(([hid, ht]) => row("sec", hid, ht)).join("")).join("");
    head.push(toc);
  } else {
    const ch = document.createElement("section"); ch.className = "pdf-chead";
    ch.innerHTML = `<div class="k">AXONS AEGIS · คู่มือการใช้งาน</div><div class="meta">${esc(version)} · พิมพ์เมื่อ ${today}<br>ฉบับออนไลน์ (ล่าสุดเสมอ): ${online}</div>`;
    head.push(ch);
    const secs = h2s(target);
    if (secs.length >= 3) {
      const toc = document.createElement("section"); toc.className = "pdf-toc mini";
      toc.innerHTML = `<h2>${esc(title(target))}: ในบทนี้</h2>` + secs.map(([hid, ht]) => row("sec", hid, ht)).join("");
      head.push(toc);
    }
  }
  host.prepend(...head);
  if (full) {
    for (const a of $$("article.page")) a.remove();
    for (const [part, ids] of PARTS) {
      const s = document.createElement("section"); s.className = "pdf-part";
      s.innerHTML = `<div class="k">ส่วน</div><h1>${esc(part)}</h1>`; host.appendChild(s);
      for (const id of ids) host.appendChild(byId[id]);
    }
  } else if (role) {
    for (const a of $$("article.page")) a.remove();
    for (const [id] of items) host.appendChild(byId[id]);
  } else byId[target].classList.add("first");
  // links: "#page.anchor" / "#page" -> an anchor in this file + "(หน้า N)", otherwise the online manual
  for (const a of $$('a[href^="#"]')) {
    if (a.closest(".pdf-toc")) continue;
    const h = a.getAttribute("href").slice(1); const [p, anc] = h.split(".");
    const id = anc || (byId[p] ? "pg-" + p : p);
    if (document.getElementById(id)) {
      a.setAttribute("href", "#" + id);
      a.insertAdjacentHTML("afterend", `<span class="pref"> (หน้า <span class="pg" data-for="${id}">888</span>)</span>`);
    } else a.setAttribute("href", ONLINE + "#" + h);
  }
  // (named before the markers go into the headings)
  const file = full ? "aegis-manual.pdf" : role ? `aegis-manual-role-${role.key}.pdf` : `aegis-manual-${target}.pdf`;
  const footLeft = role ? "AXONS AEGIS · คู่มือสำหรับ " + esc(role.name) : "AXONS AEGIS · คู่มือการใช้งาน" + (full ? "" : " · " + esc(title(target)));
  // one invisible marker per heading that a page number points at
  const targets = [...new Set($$(".pg[data-for]").map((s) => s.dataset.for))];
  targets.forEach((id, n) => {
    const el = document.getElementById(id); const h = el.matches("article") ? el.querySelector("h1") : el;
    h.classList.add("pdfmk-host");
    h.insertAdjacentHTML("afterbegin", `<span class="pdfmk" data-for="${id}">${MK}${String(n).padStart(4, "0")}</span>`);
  });
  return { file, footLeft };
}

function fillNumbers(map) {
  const byTarget = {}; const missing = [];
  for (const m of document.querySelectorAll(".pdfmk")) {
    if (m.textContent in map) byTarget[m.dataset.for] = map[m.textContent]; else missing.push(m.dataset.for);
  }
  for (const s of document.querySelectorAll(".pg[data-for]")) s.textContent = byTarget[s.dataset.for] ?? "–";
  return missing;
}

// ---------- go ----------
const targets = only.length ? only : ["*", ...Object.keys(ROLES).map((r) => "role:" + r), ...ALL];
for (const t of targets) await render(t);
await browser.close();
