# Muze Store manual: open items (18 Dec 2026)

Build: 26 chapters, 382 screenshots, `qa.py` clean (no broken links, no missing img attrs, no forbidden text).
Source: AEGIS 22.14.0 / Builder Kit 25.5.0 (commit c491af80). Local only: nothing created or submitted on Muze Store.

## 1. Confirm before publishing (readers will copy these)

| What | Where | Status |
|---|---|---|
| Google service account `app-store-console@aegis-muze.iam.gserviceaccount.com` | integrations google-01, datasets 03-sheet / 06-calendar | Derived from code naming (`app-store-console@<project>`) + prod project `aegis-muze`. The local store shows a fake address, so this was typed into the shot. **Confirm on the real store.** |
| Assistant connector URL `https://appstore.muze.co.th/mcp` | assistant, integrations mcp-01 | Matches code (`<console base>/mcp`). OK. |

## 2. Screenshots with staged or edited content

- **Scan screens.** "Scan running" and "scan failed" (kit-workflow, app-page) are staged data, and their findings are invented examples. No code scanner runs locally.
- **Shelves image.** store "shelves" comes from the dev `?sample` store of 60 invented apps. The caption says so.
- **App bar.** store app-bar / app-menu: the store's app bar was injected into Expense Tracker.
- **STAGING badge.** Shot on a second local gateway. The seed app's own script that removes the badge was blocked.
- **Sign-in screens.** signin: the guest code, wrong-password, forgot and set-password screens are the local sign-in screens, with the identity-provider answers faked in the browser. The real public pages of appstore.muze.co.th and apps.muze.co.th were shot without signing in.
- **Text swapped in shots.** localhost → appstore.muze.co.th / apps.muze.co.th in address fields (assistant, members invite link, integrations). App Patches reason "APP_PATCH_AFFECTED" was replaced with plain text.
- **advanced google-list.** Its service-account address is a placeholder; the caption says to use the one on screen.

## 3. Product text visible in screenshots (real UI, left as is)

- Get started / Build & update tab names `CLAUDE.md` and `index.html` (build-start, kit-start, app-page).
- Admins tab hint says "Stored in Firestore" (members/admins).
- Builder activity shows the seed failure "Missing app.json name" (admin-apps/activity).
- A tier tag "T2" on one My Apps row (build-start/myapps-row-rejected).

## 4. Written from code, not seen on screen

- **Sign-in rules.** 14-day session. 6-digit code: 10 min, 5 tries, 60 s resend, 5 per hour. Trust-browser lasts 5 days. Real Google screens.
- **Code check states.** Scan History tab; queued / running / failed scan states; AI code review turn-off dialog; App Patches scanning / paused / failed / timed-out statuses.
- **Settings.** 2FA emails and dialogs; email "Send test" success; builder-rule feedback; CSP actually blocking a site.
- **Reviews.** Go-live processing overlay and "… is live" toast (approval was cancelled to keep the seed); Server Access decline wording; Revoke confirms; Bug Reports Restore.
- **Builder banners.** "Creation off" / "publishing paused"; "Update needed" / "Unpublished for a security issue".
- **Pickers and connections.** Google Picker, OneDrive Picker; Microsoft "Requested" status; extension credentials test; arsenal Routes editor.
- **Members.** Google Sheet / Entra / Workspace member-source connect flows past the menu.
- **Limits.** Every limit number is a code default an admin can change (see reference chapter).

## 5. Product bugs / copy found (not fixed: source is read-only)

1. My Apps: a never-live app on Staging gets no "Request go-live" link (`needsGoLive` requires `enabled !== false`). The manual sends first-time builders to the app page instead.
2. Opening `/console/app/<slug>` as a non-builder stays on "Loading" forever.
3. Overview shows 12 apps / 210.00 credits; Store usage shows 11 apps / 184.20.
4. Insights: "26 of 16 with access"; Adoption shows 33 active vs 16 with access.
5. Delivery banner "1 of 6 panels need attention" while every panel is empty.
6. Copy: "· 1 apps"; Teams intro "everyteam" / "teamcount"; OCR "Apps using it will got error."; Add external user dialog titled "Add member"; dataset delete dialog omits workbooks; Data card omits Excel.
7. The AI box tells builders to "Manage it under AI Access", which is admin-only.
8. A webhook "Last error:" shows a raw JS error.
9. On the Recently-used tile, the hover ☆ covers the app name.
10. A seed app script replaces the page body and hides the STAGING badge. A real app doing the same would hide it too.
11. Storefront Description box uses a monospace font.

## 6. Seed notes

- `kasidid@` is not a member in the seed (No access), so admin shots use `picha@`.
- Members was shot on port 5450, because macOS AirPlay holds 5000.
- How to re-shoot each chapter: `manual/shots/README.md`.

## Made generic (2026-12-18)
The manual is for another company using AEGIS, so the text no longer names Muze. The store is now "AEGIS Store", the sample domain is company.co.th (about.html says to replace it with the real one), and the sample emails are somchai@company.co.th and so on.
- **Still to do:** about 86 screenshots still show "Muze Store" or @muze.co.th. Retake them with a generic store name and email domain.
- The only Muze line left is the real product text "Muze has paused publishing…" in settings, explained as Muze being the AEGIS provider.
- **Update, later the same day:** the screenshots have been retaken with a generic store. OCR finds no Muze and no localhost in any image, and every image's box and badge sits inside the frame.
  - **Staged:** the sign-in cards are drawn by a local stand-in of the sign-in page, with a locally drawn Google button. The kit-workflow after-submit, version-history, personal-data and testing-tab images and kit-start/open-app come from a hand-made "Equipment Loans" app record, not a real submit.
  - **Not retaken:** integrations/ai-05…07 are older images (the model menu was not found). They show no Muze.
