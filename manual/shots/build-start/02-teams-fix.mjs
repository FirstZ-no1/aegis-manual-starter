// build-start: the Teams picker of Create a new app (re-shoot with clean boxes).
import { M, BASE, start, settle, highlight, clear, muzeHosts, around } from "./lib.mjs";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1000 });
const p = s.page;
await p.goto(s.console + "/console/create"); await settle(p, 1000); await muzeHosts(p);
await p.click(".lanefield"); await settle(p, 500);
const modal = p.locator(".modal, [role=dialog]").first();
const rows = modal.locator("label");
await highlight(p, [{ sel: ".modal label >> nth=0 >> span", n: 1, pos: "r", pad: 3 }, { sel: ".modal label >> nth=1 >> span.hint", n: 2, pos: "r", pad: 3 }, { sel: ".modal button:has-text('Done')", n: 3, pos: "tr" }]);
await around(p, M + "/img/build-start/create-teams.webp", [modal], { pad: 30 });
await clear(p); await s.close();
