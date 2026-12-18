# Re-shooting the manual's screenshots

Every image in `manual/img/<chapter>/` comes from a script in `manual/shots/<chapter>/`.
Run every command from the kit folder (`/Users/firstz/Downloads/aegis-manual-starter`, called KIT below).

## The basics

1. Start a clean store on the chapter's port (table below):
   `REPO=/Users/firstz/Downloads/aegis-source bash tools/up.sh <BASE>`
   The console is on BASE+2, apps on BASE+1, the API on BASE. When it prints `UP`, **wait 65 seconds**
   before the first screenshot (the logo cache needs a minute).
2. Run the chapter's setup step, if it has one.
3. Run the scripts in order: `node manual/shots/<chapter>/<script>.mjs`.
4. Open every image you wrote and check it (sharp, box on the right element, nothing cut off,
   no "Loading…", no localhost).
5. Put the new size into the page: the `<img width height>` attributes are half the image's pixel size
   (each script prints the CSS size it captured).
6. `python3 manual/build.py && python3 manual/qa.py` must stay clean.
7. Stop the store: `for p in $(seq <BASE> $((<BASE>+6))); do lsof -ti tcp:$p | xargs kill 2>/dev/null; done`

Any port works if nobody else uses it, but only where the script reads `BASE` from the environment
(column "BASE= env"). Elsewhere the port is written in the script; change it in a copy, not in place.
A store's data lives in `KIT/stacks/<BASE>/`; re-running `up.sh` resets it to the seed.

Several scripts change data (create apps, delete, approve). When a script says it needs a fresh store,
re-run `up.sh` (and the setup step) first.

## Chapters

| Chapter | Port | BASE= env | Setup, order, notes |
|---|---|---|---|
| about | 4500 | no | `a1.mjs` |
| signin | 4500 | no | `s1-local.mjs` (the plain sign-in cards; the Google button is drawn locally) and `s2-local.mjs`. No script opens a real store. |
| store | 4500 | no | After `up.sh 4500`: `node store/00-setup.mjs` (somchai@ becomes a builder of Expense Tracker and a tester of Asset Log), then `REPO=<aegis-source> bash store/00-staging-gateway.sh` (a second gateway on 4506 for the staging host). `04-open.mjs` needs that gateway; its header calls it `05-staging-gateway.sh`, the file is `00-staging-gateway.sh`. Then `01`–`05` in order. |
| home, account, assistant | 4600 | no | `home/s1-hero.mjs`, `account/s1-account.mjs`, `assistant/s1-assistant.mjs`, `assistant/s2-actions-off.mjs` |
| build-start, kit-start, kit-workflow | 4700 | no (`build-start/lib.mjs`) | build-start `01-create.mjs` creates "Equipment Loans"; run `03-app-page.mjs` right after it, while that app is still an unsubmitted draft. `kit-workflow/01-preview.mjs` needs the kit's local preview running on port 5173. |
| app-page, advanced | 4800 | yes (`app-page/common.mjs`) | After every `up.sh 4800`: `node app-page/00-setup.mjs` first (makes somchai@ a builder of every app, adds an API to okr-board, a visitor page to lunch-vote, a failed scan to wfh-planner). `ONLY=name1,name2` (image names without folder or `.webp`) writes just those images while the script still runs its whole flow. `advanced/01-server.mjs` resets line-notify's server access itself, so it can run again. |
| admin-overview, insights | 4900 | no | `admin-overview/a-overview.mjs [part…]`, `insights/a-insights.mjs` |
| admin-apps | 4900 | yes (`a-settings.mjs`); no (`b-apppage-delete.mjs`) | `a-settings.mjs [part…]` (parts: `myapps`, `list`, `form`, `tabs`, …; no part = all). `b-apppage-delete.mjs` deletes and restores apps: run it LAST, then re-run `up.sh`. |
| settings, app-patches, activity | 5100 | no (`settings/h.mjs`) | Start the store with external users signing in by password: `EXTERNAL_AUTH_METHOD=password REPO=<aegis-source> bash tools/up.sh 5100`. app-patches: `run.mjs`, then `run2.mjs` (it uses the run `run.mjs` opened); `owner.mjs` on its own. |
| integrations, datasets, extensions, arsenals | 5200 | yes (`integrations/h.mjs`) | `ONLY=chapter/name,…` (e.g. `ONLY=integrations/ai-02-keys`) writes just those images. See the notes below. |
| members, reviews | 5450 | yes (`members/lib.mjs`) | Start with `EXTERNAL_AUTH_METHOD=password FIREBASE_API_KEY=local-preview FIREBASE_PROJECT_ID=demo REPO=<aegis-source> bash tools/up.sh 5450` (without the two Firebase values the External tab is hidden). Before `d-ext2.mjs`, add a guest: `PUT /api/external-members {"members":[{"email":"lena@partnerco.com"}]}`; run it with `SKIP_TOUR=1` unless the store also has invited guests (5000 is taken by macOS AirPlay). members: `a-tour.mjs` → `b-manage.mjs` → `c-external.mjs` → `d-ext2.mjs` → `e-tabs.mjs`. reviews: `a-reviews.mjs [step]` needs an access-change request on lunch-vote first: `POST /api/apps/lunch-vote/access-request {"mode":"list","emails":["nok@company.co.th","ploy@company.co.th"],"groups":[]}`. |
| capabilities, kit-reference, reference | – | – | No shot scripts. |

## integrations / datasets / extensions / arsenals (port 5200)

- **integrations**: `01-tour.mjs` (full 1280 tour), `02-ai.mjs`, `03-services.mjs`, `04-ms.mjs`.
  Scripts 02–04 keep every image at most 900 px wide: they narrow the console column by 36 px with a
  style rule, and `shot()` trims each crop to 900 px around its red boxes (it prints `WARN` if the boxes
  cannot fit). `ai-09-service` is the one exception: that dialog is about 1000 px wide, so it keeps its width.
  In `02-ai.mjs` the add-model / defaults steps (ai-05 … ai-07) can fail when the model list differs;
  the script logs `FAIL` and carries on to ai-08 and ai-09.
- **datasets**: needs the fixture files first. Copy them into the store's data folder at the same paths:
  `cp -R manual/shots/datasets/fixtures/. stacks/<BASE>/` (adds `refsheets/…`, `apisources/products.json`,
  `holidays.json`). `01-datasets.mjs` needs a store with no datasets yet (fresh `up.sh`): it starts on the
  empty list and creates the sheet, calendar and API datasets. It can stop partway on a timeout; then run
  `02-rest.mjs`, `03-api.mjs`, `04-apitest.mjs`, `05-scope.mjs`, which work on the datasets 01 created.
  Do not re-run 01 on the same store (it waits for the empty list and fails).
- **extensions**: `01-ext.mjs`, then `02-ext.mjs`. 02 downloads Contoso CRM's file into
  `manual/shots/extensions/fixtures/contoso.json`, bumps its version to 1.3.0 and installs it as an update.
- **arsenals**: `01-ars.mjs` → `02-ars.mjs` → `03-ars.mjs` → `04-ov.mjs`. Both 01 and 02 write `arsenals/01-list`;
  the page uses 02's crop, so run 02 after 01.

## Helpers

- `tools/shot.mjs`: `start`, `settle`, `highlight` (red box + number; `pos` places the number:
  `tl` default, `tr`, `bl`, `br`, `l`, `r`, `t`, `b`; `pad` sets the gap; `dim: true` for "click here" steps),
  `clear`, `capture`.
- Chapter helpers re-export it: `app-page/common.mjs`, `integrations/h.mjs`, `settings/h.mjs`,
  `members/lib.mjs`, `build-start/lib.mjs`, `store/common.mjs`. They also replace local addresses
  on screen with the real store's (`appstore.company.co.th`, `apps.company.co.th`).
- Badge placement: a number next to a box at the edge of a crop gets cut. Pick a `pos` that points into
  the crop, or widen the crop by ~30 px on that side.

## Generic store (2026-12-18)

The manual is for any company that uses AEGIS. `tools/stack.sh` rewrites the seed after seeding (muze.co.th → company.co.th, Muze → Company) and `up.sh` names the store "AEGIS Store". `capture()` in `tools/shot.mjs` now grows a crop so that no red box, badge or label is cut off at the edge.
- **kit-start / kit-workflow:** these need a submitted "Equipment Loans" app. Instead of a real kit submit, the last run added a record to `stacks/4700/firestore.json`: a copy of asset-log, with versions v-1797519793-uc9b and v-1797519811-42tn by somchai@.
- **kit-workflow/local-preview:** it uses the kit preview on 5173, run from a saved working copy.
