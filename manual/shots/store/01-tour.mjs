import { open, highlight, clear, shot, settle } from "./common.mjs";
const s = await open(); const p = s.page;
await highlight(p, [
  { sel: ".lanepick", n: 1 }, { sel: ".search2", n: 2 }, { sel: ".chips", n: 3 },
  { text: "Recently used", n: 4, pos: "l" }, { text: "Featured", n: 5, pos: "l" },
  { sel: ".sect-tools", n: 6 }, { sel: "header.top .switch", n: 7 }, { sel: "header.top .themebtn", n: 8 }, { sel: ".usermenu", n: 9 },
]);
await shot(p, "tour.webp");
await clear(p);
// header only
await highlight(p, [{ sel: "header.top .switch", n: 1 }, { sel: "header.top .themebtn", n: 2 }, { sel: ".usermenu", n: 3 }]);
await shot(p, "header.webp", { clip: { x: 480, y: 0, w: 800, h: 70 } });
await clear(p);
await s.close();
