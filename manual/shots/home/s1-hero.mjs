import { start, settle, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const s = await start({ base: 4600, persona: "somchai@company.co.th", height: 720 }); const p = s.page;
await p.goto(s.console + "/"); await settle(p, 2500); await p.mouse.move(5, 715);
console.log(await capture(p, "/Users/firstz/Downloads/aegis-manual-starter/manual/img/home/store-hero.webp", {}));
await s.close();
