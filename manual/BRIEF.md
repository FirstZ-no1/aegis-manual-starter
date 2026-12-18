# AEGIS user manual: brief for every writer (human or AI agent)

Give this whole file to the AI agent (Claude Code) at the start of every chapter, together with the
chapter assignment (page ids + BASE port). It is the Muze version of the brief the AXONS manual was
written with (`reference-axons/BRIEF-axons.md`).

You are writing the Thai user manual for Muze Store, Muze's own AEGIS app store. The model to follow is the AXONS AEGIS
manual (https://aegis-user-manual.vercel.app): one web page with a sidebar, a chapter per topic, and
**every task shown step by step with sharp screenshots that box the button or area to look at.** Users
told us they could not follow a text-only manual: they want to SEE each step.

Paths: KIT = the `aegis-manual-starter` folder. MANUAL = KIT/manual. TOOLS = KIT/tools.
REPO = the unzipped AEGIS source (`aegis-source`).

## Source of truth

- The product = REPO. **Version for the manual: AEGIS 22.14.0, Builder Kit 25.5.0** (commit
  c491af80). Read only; never edit anything in REPO.
- UI code: `REPO/packages/console-web/src/` (console + store), `REPO/packages/gateway/src/` (hosted
  apps, the gateway sign-in / error pages), `REPO/packages/template/` (builder kit).
  Feature rules: `REPO/.claude/rules/*.md` (index in `REPO/CLAUDE.md` → "Rule reference").
  Product docs: `REPO/docs/feature-catalogue.md` (start here), `REPO/docs/teams-model.md`,
  `REPO/docs/training/admin-handbook.html`, `REPO/docs/training/arsenals-handbook.html`,
  `REPO/docs/assistant-connector.md`, `REPO/docs/store-extensions.md`.
  Ignore `REPO/docs/axons-app-store-features.md` (it describes a different product).
- `KIT/reference-axons/pages/<id>.html` is the AXONS manual for an OLDER build of a sibling product.
  Use it for structure, voice and the kind of coverage expected — NOT as truth. Check every sentence, UI
  label and menu path against the code AND the running store. Remove what does not exist here, fix
  what differs, add what is new. Coverage must be complete: every screen, tab, button and dialog your
  pages own, and every task a person in that role does there.

## Store decisions (decided 2026-12-17)

The manual is for **Muze's own store, Muze Store** (https://appstore.muze.co.th; hosted apps at
https://apps.muze.co.th, Staging at https://apps-staging.muze.co.th; time zone Asia/Bangkok).

- **Store name and logo:** "Muze Store" with Muze's logos. `TOOLS/up.sh` brands the local store this way.
- **Sign-in:** staff sign in with their **Google** account on `@muze.co.th`. People outside the company
  (external users / guests) are also turned on and sign in with **email + password** (a password sign-in
  may also ask for a 6-digit code sent by email). Document both. The local store cannot show the real
  Google screens: describe them, or screenshot the PUBLIC sign-in page of https://appstore.muze.co.th
  while NOT signed in. Never sign in anywhere real.
- **Google Workspace integration (Drive, Sheets, Picker, files shared with the store):** part of the
  product here, document it. (AXONS hid it; ignore that part of the reference pages.)
- **AI:** document AI with its cost unit as the store shows it: **credits** (never THB, never "our key").
- **Licence:** document every feature the local store shows, with NO plan/licence/package talk (as AXONS).
- **Where the manual lives:** as an app on Muze Store itself (see PLAYBOOK.md §8). The app copy is
  `MANUAL/app/`, written by `build.py`.

## Who reads this, and the rules for the text

- Readers: Muze staff (and the guests Muze invites) — app users, builders (non-developers who build
  with an AI coding agent), approvers and store admins. Thai sentences, English for product/UI words
  (app, store, admin, builder, sign in, Staging, go-live …). Every on-screen label in
  `<span class="ui">…</span>`, spelled EXACTLY as the UI shows it (case included).
- Plain, short, factual. Say what to do and what happens. No marketing, no hedging.
- Never show `§` section numbers, code/kit internals (lib calls such as `AppStore.…`, file names like
  `.appstore/server.json`, manifest keys), env variables, or licence/plan/package talk.
- No "weakness" framing ("may not detect", "might miss"). If a limit exists, state it precisely.
- Personal names/emails in screenshots are sample data (`@muze.co.th`). Fine to show; never invent
  real people.

## Page markup (keep the structure; the shell's sidebar/search/TOC depend on it)

Each page file is ONE `<article class="page" data-page="ID" hidden>` with, in order:
`<nav class="crumbs">`, `<h1 tabindex="-1">`, `<details class="mtoc" hidden>…</details>`,
`<div class="content">…</div>`, `<nav class="pager">…</nav>`. Copy the wrapper from a reference page.
Heading ids must be unique across the WHOLE manual — prefix them with the page id.
Cross-page links: `href="#<page-id>.<heading-id>"` or `href="#<page-id>"`.

Components (CSS already in the shell): `p.lede`, `div.tags` (`span.path` menu path with `<i>›</i>`,
`span.role u|b|a|s`), `ol.steps`, `div.note` (+ `tip` / `warn` / `bad`, first child `<b>` title),
`div.tw > table`, `div.cards > a.card`, `div.flow > div.fs` + `span.ar`, `div.tabs > section[data-label]`,
`span.st ok|warn|bad|info` (status pill), `div.prompt` (copyable prompt), `code`.

```html
<ol class="steps">
  <li><b>กด <span class="ui">New App</span></b> ที่มุมขวาบนของหน้า My Apps
    <figure class="shot"><img src="img/build-start/create-01-new-app.webp" width="880" height="360"
      alt="หน้า My Apps โดยกรอบสีแดงล้อมปุ่ม New App" loading="lazy">
      <figcaption><span class="n">1</span> ปุ่ม New App</figcaption></figure></li>
</ol>

<!-- screen tour: one screenshot with numbered boxes + the list that explains each number -->
<figure class="shot"><img src="img/app-page/tour.webp" width="1280" height="800" alt="…" loading="lazy"></figure>
<ol class="callouts"><li><span class="n">1</span> <b>Header</b>: ชื่อ app, status …</li></ol>

<div class="shots2"> two <figure class="shot"> side by side </div>
```

- `width`/`height` on `<img>` = the CSS-pixel size of the capture (`capture()` prints `w`/`h`).
- `alt` in Thai: what the picture shows and what is boxed.
- Images: `MANUAL/img/<page-id>/<short-kebab-name>.webp`. Shot scripts: `MANUAL/shots/<page-id>/*.mjs`.

## Screenshots: how

Your store runs at BASE (console = BASE+2, hosted apps = BASE+1, API = BASE). Start or reset it to the
clean seed with `REPO=<REPO> bash TOOLS/up.sh BASE`. It holds sample teams, members and 11 apps in
every state (live, update on staging, pending review, changes requested, draft). Change its data freely.
What is seeded and who sees what: `REPO/scripts/seed/README.md`.

Personas (no password; the helper signs you in): `picha@muze.co.th` = super admin + builder of every
app; `kasidid@muze.co.th` = admin; `somchai@muze.co.th` (Finance) / `nok@muze.co.th` (Operations) =
members; `ploy@`, `anong@`, `hr@`, `it@` = members. **Shoot each screen as the role the page is about**
(a builder page must not show the Admin menu).

```js
import { start, settle, highlight, clear, capture } from "TOOLS/shot.mjs";
const s = await start({ base: BASE, persona: "somchai@muze.co.th" });   // 1280x800, 2x pixels
await s.page.goto(s.console + "/console/myapps"); await settle(s.page, 800);
await highlight(s.page, [{ text: "Create App", n: 1, label: "กดปุ่มนี้" }], { dim: true });
console.log(await capture(s.page, MANUAL + "/img/build-start/create-01.webp", { clip: { x: 0, y: 40, w: 900, h: 420 } }));
await clear(s.page); await s.close();
```

Run with `node MANUAL/shots/<page-id>/x.mjs` from KIT. Every option is in the header of `TOOLS/shot.mjs`.

Quality bar (this is the point of the job):
1. **Crop to what matters.** The page column is 760 CSS px wide; a clip 560–900 px wide stays readable.
   Use the full 1280 viewport only for "where am I" tours, with numbered boxes. Never shrink the
   viewport to fit; crop instead.
2. **Box exactly what to press or read**: red box + number, `dim:true` for "click here" steps. Number
   in the order the text explains them. Keep labels inside the crop.
3. **One action per step image**: the state before each click, then the result (dialog, toast, status).
4. Open every image you write and check it: sharp, box on the right element, nothing cut off, no
   "Loading…", no localhost/dev artefact (dev sign-in box, stack trace, an error you caused).
5. Light theme only. Each file under ~350 KB.

Things the local store cannot show (the real sign-in provider's screens, real emails, a coding agent's
chat window): describe them in text, or use a `div.prompt` / `<pre>` block. Never sign in anywhere real,
never type credentials.

## Check your pages render

`python3 MANUAL/build.py && python3 MANUAL/qa.py`, then open `MANUAL/site/index.html#<page-id>` at
1280×900 and at 390×844 (phone) and fix layout problems.

## Deliverable per chapter

1. `MANUAL/pages/<page-id>.html` (complete page).
2. `MANUAL/img/<page-id>/*.webp` and the shot scripts in `MANUAL/shots/<page-id>/`.
3. A short report: what the page covers, number of screenshots, any statement you could not verify in
   code or on screen, any product bug you noticed (do not fix product code).

Do not edit other writers' pages, `shell-*.html`, `build.py` or `TOOLS/` unless you own the chapter list.
