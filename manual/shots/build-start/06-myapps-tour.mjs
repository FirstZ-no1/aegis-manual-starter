// build-start: re-shoot of the My Apps tour with the sidebar's count badge kept out of the frame.
import { M, BASE, start, settle, highlight, clear, noToast, around } from "./lib.mjs";
const s = await start({ base: BASE, persona: "somchai@company.co.th", height: 1300 });
const p = s.page;
await p.goto(s.console + "/console/myapps"); await settle(p, 1500); await noToast(p);
await p.addStyleTag({ content: "aside, nav.side, .side, .sidebar { visibility: hidden !important; }" });
await highlight(p, [{ sel: ".ph .btn.pri", n: 1, pos: "l" }, { sel: ".search2", n: 2, pos: "tl" }, { sel: ".listbar > :nth-child(2)", n: 3, pos: "tl" }, { sel: ".listbar > :nth-child(3)", n: 4, pos: "tr" }, { sel: ".rows .row >> nth=0", n: 5, pos: "tl" }]);
await around(p, M + "/img/build-start/myapps-tour.webp", [".ph", ".rows .row >> nth=2"], { x0: 262, w: 1018, padY: 14 });
await clear(p); await s.close();
