// Shared bits for the store chapter shots (BASE 4500, persona somchai@ unless stated).
import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
export { settle, highlight, clear, capture };
export const IMG = "/Users/firstz/Downloads/aegis-manual-starter/manual/img/store/";
/** A signed-in browser that has been to the Store before (compact header), optional localStorage extras. */
export async function open({ persona = "somchai@company.co.th", ls = {}, width, height, path = "/" } = {}) {
  const s = await start({ base: 4500, persona, ...(width ? { width, height } : {}) });
  await s.ctx.addInitScript((kv) => { try { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); } catch {} }, { mz_store_seen: "1", ...ls });
  await s.page.goto(s.console + path); await settle(s.page, 1500);
  return s;
}
export const shot = async (p, name, opts) => console.log(name, JSON.stringify(await capture(p, IMG + name, opts)));
