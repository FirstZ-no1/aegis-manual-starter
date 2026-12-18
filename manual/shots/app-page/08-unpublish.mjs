import { open, go, shot, bb, around } from "/Users/firstz/Downloads/aegis-manual-starter/manual/shots/app-page/common.mjs";
const s = await open(); const p = s.page; const BOX = ".box:has(h3:text-is('Who can see it'))";
await go(s, "/console/app/okr-board");
await p.locator(BOX + " .toggle:has-text('Published in store') button.sw").first().click(); await p.waitForTimeout(300);
await p.click(BOX + " button:has-text('Save changes')"); await p.waitForTimeout(700);
const b = await bb(p, ".modal");
await shot(s, "app-page", "access-05-unpublish", { clip: around(b, { padX: 20, padY: 20 }) });
await p.click(".modal-actions button:has-text('Cancel')");
await s.close();
