// kit-workflow: the sample app in the kit's local preview (the preview must be running on 5173).
import { M, start, settle, around } from "../build-start/lib.mjs";
const s = await start({ base: 4700, persona: null });
const p = s.page;
await p.goto("http://localhost:5173/"); await settle(p, 2500);
await around(p, M + "/img/kit-workflow/local-preview.webp", ["body"], { x0: 0, w: 1280, pad: 0 });
await s.close();
