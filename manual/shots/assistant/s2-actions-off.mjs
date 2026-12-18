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
  // Assistant actions tab on okr-board
  await p.goto(s.console + "/console/app/okr-board"); await settle(p, 1500);
  { const t = p.getByText("Assistant actions", { exact: true }).first(); if (!(await t.isVisible().catch(() => false))) { await p.locator(".tb-more:visible").first().click(); await p.waitForTimeout(300); } await p.locator(":is(button,[role=menuitem],[role=tab]):visible", { hasText: /^Assistant actions$/ }).first().click(); } await settle(p, 1000); await p.mouse.move(5, 990);
  console.log(await p.locator("main").innerText().catch(() => ""));
  const tabsb = await p.locator("text=Assistant actions").first().boundingBox();
  const last = await p.locator(".box").last().boundingBox();
  await highlight(p, [{ sel: ".toggle .sw >> nth=0", n: 1, pos: "l", pad: 4 }]);
  out.push(await capture(p, IMG("actions-tab"), { clip: { x: last.x - 30, y: tabsb.y - 20, w: last.width + 60, h: last.y + last.height - tabsb.y + 40 } }));
  await clear(p);
  await s.close();
}
// turned off state
await setConnector(false);
{
  const s = await start({ base: 4600, persona: "somchai@company.co.th", height: 1000 }); const p = s.page;
  await p.goto(s.console + "/console/account"); await settle(p, 1500); await p.mouse.move(5, 990);
  const b = await box(p, ".box:has(h3:text-is('AI assistant'))");
  out.push(await capture(p, IMG("turned-off"), { clip: { x: b.x - 30, y: b.y - 20, w: b.width + 60, h: b.height + 40 } }));
  await s.close();
}
await setConnector(true);
console.log(out.map((o) => [o.out.split("/").pop(), o.w, o.h, o.bytes]));
