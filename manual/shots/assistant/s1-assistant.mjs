import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
import crypto from "node:crypto";
const M = "/Users/firstz/Downloads/aegis-manual-starter/manual";
const IMG = (n) => `${M}/img/assistant/${n}.webp`;
const API = "http://localhost:4600";
const RED = "https://claude.ai/api/mcp/auth_callback";
const fixUrl = (p) => p.evaluate(() => document.querySelectorAll("input").forEach((i) => { if (/localhost/.test(i.value)) i.value = "https://appstore.company.co.th/mcp"; }));
const out = [];
const box = async (p, sel) => p.locator(sel).first().boundingBox();
async function newReq() {
  const reg = await (await fetch(API + "/mcp/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: "Claude", redirect_uris: [RED] }) })).json();
  const verifier = crypto.randomBytes(32).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const u = new URL(API + "/mcp/authorize");
  Object.entries({ client_id: reg.client_id, redirect_uri: RED, response_type: "code", code_challenge: challenge, code_challenge_method: "S256", state: "x" }).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u, { redirect: "manual" });
  const loc = r.headers.get("location"); if (!loc) throw new Error("no redirect " + r.status + " " + (await r.text()));
  return { req: new URL(loc).searchParams.get("req"), verifier, client_id: reg.client_id };
}
async function setConnector(on) {
  const s = await start({ base: 4600, persona: "picha@company.co.th" });
  await s.page.goto(s.console + "/console/myapps"); await settle(s.page, 800);
  console.log("set", on, await s.page.evaluate(async (on) => (await fetch("/api/mcp-config", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ enabled: on }) })).status, on));
  await s.close();
}
{
  const s = await start({ base: 4600, persona: "somchai@company.co.th", height: 1000 }); const p = s.page;
  await s.ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: s.console });
  await p.goto(s.console + "/console/account"); await settle(p, 1500); await p.mouse.move(5, 990); await fixUrl(p);
  const ab = ".box:has(h3:text-is('AI assistant'))";
  // tour of the box
  await highlight(p, [
    { sel: `${ab} .pill`, n: 1, pos: "r", pad: 4 },
    { sel: `${ab} input`, n: 2, pos: "tl", pad: 4 },
    { sel: `${ab} button:has-text('Copy')`, n: 3, pos: "tr", pad: 4 },
    { sel: `${ab} button:has-text('How to connect')`, n: 4, pos: "r", pad: 4 },
  ]);
  let b = await box(p, ab);
  out.push(await capture(p, IMG("box-tour"), { clip: { x: b.x - 30, y: b.y - 20, w: b.width + 60, h: b.height + 40 } }));
  await clear(p);
  // copy
  await p.click(`${ab} button:has-text('Copy')`); await p.waitForTimeout(400);
  const t = await p.getByText("Address copied").first().boundingBox().catch(() => null); console.log("copy toast", t);
  await highlight(p, [{ sel: `${ab} button:has-text('Copy')`, n: 1, pos: "tr", pad: 4 }]);
  if (t) out.push(await capture(p, IMG("copy"), { clip: { x: b.x - 30, y: b.y + b.height - 200, w: b.width + 60, h: t.y + t.height - (b.y + b.height - 200) + 30 } }));
  await clear(p); await p.waitForTimeout(3500);
  // guide
  await highlight(p, [{ sel: `${ab} button:has-text('How to connect')`, n: 1, pos: "r", pad: 4 }], { dim: true });
  out.push(await capture(p, IMG("guide-01-open"), { clip: { x: b.x - 30, y: b.y + b.height - 170, w: 700, h: 190 } }));
  await clear(p);
  await p.click(`${ab} button:has-text('How to connect')`); await settle(p, 500); await fixUrl(p);
  const md = await box(p, ".modal");
  await highlight(p, [
    { sel: ".modal ol", n: 1, pos: "l", pad: 4 },
    { sel: ".modal .lbl:text-is('What it can do for you') + ul", n: 2, pos: "l", pad: 4 },
    { sel: ".modal .lbl:text-is('What it cannot do') + ul", n: 3, pos: "l", pad: 4 },
  ]);
  out.push(await capture(p, IMG("guide-02-modal"), { clip: { x: md.x - 40, y: md.y - 16, w: md.width + 60, h: md.height + 32 } }));
  console.log(await p.locator(".modal").innerText());
  await clear(p); await p.click(".modal-actions button:has-text('Close')");

  // Allow page
  const r = await newReq();
  await p.goto(s.console + "/mcp-connect?req=" + encodeURIComponent(r.req)); await settle(p, 1200); await p.mouse.move(5, 990);
  console.log(await p.locator(".signin-card").innerText());
  let cb = await box(p, ".signin-card");
  await highlight(p, [{ sel: ".signin-card button:has-text('Allow')", n: 1, pos: "l", pad: 4 }, { sel: ".signin-card button:has-text('Cancel')", n: 2, pos: "r", pad: 4 }]);
  out.push(await capture(p, IMG("allow-page"), { clip: { x: cb.x - 40, y: cb.y - 20, w: cb.width + 80, h: cb.height + 40 } }));
  await clear(p);
  let code = null;
  await p.route("https://claude.ai/**", (route) => { code = new URL(route.request().url()).searchParams.get("code"); route.fulfill({ status: 200, body: "ok" }); });
  await p.click(".signin-card button:has-text('Allow')"); await p.waitForTimeout(1500);
  console.log("code", !!code);
  const tok = await fetch(API + "/mcp/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, code_verifier: r.verifier, client_id: r.client_id, redirect_uri: RED }) });
  console.log("token", tok.status);
  // connected
  await p.goto(s.console + "/console/account"); await settle(p, 1500); await p.mouse.move(5, 990); await fixUrl(p);
  b = await box(p, ab);
  await highlight(p, [{ sel: `${ab} .pill`, n: 1, pos: "r", pad: 4 }, { sel: `${ab} p.hint >> nth=1`, n: 2, pos: "tl", pad: 4 }, { sel: `${ab} button:has-text('Disconnect')`, n: 3, pos: "r", pad: 4 }]);
  out.push(await capture(p, IMG("connected"), { clip: { x: b.x - 30, y: b.y - 20, w: b.width + 60, h: b.height + 40 } }));
  await clear(p);
  await p.click(`${ab} button:has-text('Disconnect')`); await p.waitForTimeout(600);
  const t2 = await p.getByText("Your assistants were disconnected from this store").first().boundingBox(); console.log("disc", t2);
  b = await box(p, ab);
  await fixUrl(p);
  out.push(await capture(p, IMG("disconnected"), { clip: { x: b.x - 30, y: b.y - 20, w: b.width + 60, h: Math.max(b.height + 40, t2.y + t2.height + 20 - (b.y - 20)) } }));
  // declined
  const r2 = await newReq();
  await p.goto(s.console + "/mcp-connect?req=" + encodeURIComponent(r2.req)); await settle(p, 1200);
  await p.click(".signin-card button:has-text('Cancel')"); await p.waitForTimeout(300);
  cb = await box(p, ".signin-card");
  out.push(await capture(p, IMG("declined"), { clip: { x: cb.x - 40, y: cb.y - 20, w: cb.width + 80, h: cb.height + 40 } }));
  // expired / bad request
  await p.goto(s.console + "/mcp-connect?req=bad"); await settle(p, 1200);
  cb = await box(p, ".signin-card"); console.log(await p.locator(".signin-card").innerText());
  out.push(await capture(p, IMG("expired"), { clip: { x: cb.x - 40, y: cb.y - 20, w: cb.width + 80, h: cb.height + 40 } }));

  await s.close();
}
console.log(out.map((o) => [o.out.split("/").pop(), o.w, o.h, o.bytes]));
