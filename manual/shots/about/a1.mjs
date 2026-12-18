// About: one app's steps from first submit to live, as its builder sees them (Asset Log has an update on staging).
// Shot as picha (a builder of Asset Log); the admin-only menu is outside the crop.
import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const IMG = "/Users/firstz/Downloads/aegis-manual-starter/manual/img/about/";
const out = async (p, n, o) => console.log(n, JSON.stringify(await capture(p, IMG + n, o)));
const s = await start({ base: 4500, persona: "picha@company.co.th", width: 1180, height: 900 }); const p = s.page;
await p.goto(s.console + "/console/app/asset-log"); await settle(p, 2000);
const card = p.locator("div:has(> div > button:has-text('Request go-live for this update'))").last();
const btn = p.locator("button:has-text('Request go-live for this update')");
const cb = await btn.evaluateHandle((b) => { let e = b; while (e && !(e.getBoundingClientRect().width > 700 && getComputedStyle(e).borderTopWidth !== "0px")) e = e.parentElement; return e; });
const b = await cb.boundingBox();
const pills = await p.locator("text=Update on staging").first().boundingBox();
await highlight(p, [{ box: { x: b.x + 30, y: b.y + 14, w: b.width - 60, h: 64 }, n: 1, pos: "l" }, { sel: "button:has-text('Preview staging')", n: 2, pos: "l" }, { sel: "button:has-text('Request go-live for this update')", n: 3, pos: "r" }]);
await out(p, "lifecycle-steps.webp", { clip: { x: b.x - 26, y: b.y - 20, w: 900, h: b.height + 40 } });
console.log(JSON.stringify(b), JSON.stringify(pills));
await s.close();
