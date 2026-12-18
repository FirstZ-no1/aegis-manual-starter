import { open, highlight, clear, shot, settle } from "./common.mjs";
const s = await open(); const p = s.page;
// team picker
await highlight(p, [{ sel: ".lanepick", n: 1 }], { dim: true });
await shot(p, "team-01-open.webp", { clip: { x: 40, y: 120, w: 760, h: 140 } }); await clear(p);
await p.click(".lanepick button"); await settle(p, 500);
await highlight(p, [{ sel: ".as-pk-opt:has-text('Operations')", n: 2 }]);
await shot(p, "team-02-pick.webp", { clip: { x: 40, y: 120, w: 620, h: 330 } }); await clear(p);
await p.click(".as-pk-opt:has-text('Operations')"); await settle(p, 900);
await highlight(p, [{ sel: ".lanepick", n: 3 }, { sel: ".chips", n: 4 }, { text: "All apps", n: 5, pos: "l" }]);
await shot(p, "team-03-result.webp", { clip: { x: 20, y: 120, w: 1240, h: 470 } }); await clear(p);
// back to Finance for the rest
await p.click(".lanepick button"); await settle(p, 400); await p.click(".as-pk-opt:has-text('Finance')"); await settle(p, 800);
// search
await p.fill(".search2 input", "asset"); await settle(p, 700);
await highlight(p, [{ sel: ".search2", n: 1 }, { sel: ".sect-tools", n: 2 }]);
await shot(p, "search.webp", { clip: { x: 20, y: 150, w: 1240, h: 400 } }); await clear(p);
await p.fill(".search2 input", "expens trackr"); await settle(p, 700);
await highlight(p, [{ sel: ".empty .near button", n: 1, pos: "r" }, { text: "Clear the search", n: 2, pos: "r" }]);
await p.evaluate(() => scrollTo(0, 0));
await shot(p, "search-none.webp", { clip: { x: 330, y: 360, w: 620, h: 200 } }); await clear(p);
await p.fill(".search2 input", ""); await settle(p, 500);
// category chip
await p.click(".chip:has-text('Budgeting')"); await settle(p, 800);
await highlight(p, [{ sel: ".chip.on", n: 1 }, { sel: ".sect h2", n: 2, pos: "l" }]);
await p.evaluate(() => scrollTo(0, 0)); await shot(p, "category.webp", { clip: { x: 20, y: 180, w: 1240, h: 400 } }); await clear(p);
// built by me
await p.click(".chip:has-text('Built by me')"); await settle(p, 800);
await highlight(p, [{ sel: ".chip.on", n: 1 }, { sel: ".scard", n: 2 }]);
await p.evaluate(() => scrollTo(0, 0)); await shot(p, "built-by-me.webp", { clip: { x: 20, y: 180, w: 1240, h: 380 } }); await clear(p);
await p.click(".lanepick button"); await settle(p, 400); await p.click(".as-pk-opt:has-text('Operations')"); await settle(p, 800);
await highlight(p, [{ sel: ".chip.on", n: 1 }, { sel: ".empty", n: 2 }]);
await p.evaluate(() => scrollTo(0, 0)); await shot(p, "built-by-me-none.webp", { clip: { x: 20, y: 180, w: 1240, h: 300 } }); await clear(p);
await p.click(".lanepick button"); await settle(p, 400); await p.click(".as-pk-opt:has-text('Finance')"); await settle(p, 800);
await p.click(".chip:has-text('All')"); await settle(p, 800);
// sort
await p.locator(".sortpick").scrollIntoViewIfNeeded(); await p.click(".sortpick button"); await settle(p, 500);
await highlight(p, [{ sel: ".sortpick", n: 1 }]);
const b = await p.locator(".sortpick").boundingBox();
await shot(p, "sort.webp", { clip: { x: 760, y: b.y - 200, w: 500, h: 260 } }); await clear(p);
await s.close();
