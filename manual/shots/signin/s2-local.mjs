// Screens the local store can draw with its own components. The guest (external) door is switched on by the
// store's hosting settings, not from Store Settings, so for those screens the browser is handed Muze's own
// public sign-in configuration (Google for staff + email/password for guests) and the two sign-in answers are
// stubbed: the identity provider's "password OK" and the store's "now type the emailed code". Nothing leaves
// this machine. Google's own button is not loaded (its slot stays empty; crops start below it).
import { start, settle, highlight, clear, capture } from "/Users/firstz/Downloads/aegis-manual-starter/tools/shot.mjs";
const IMG = "/Users/firstz/Downloads/aegis-manual-starter/manual/img/signin/";
const out = async (p, n, o) => console.log(n, JSON.stringify(await capture(p, IMG + n, o)));
const GUEST = "guest@partner.co.th";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const jwt = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: "https://securetoken.google.com/demo", aud: "demo", sub: "u1", user_id: "u1", email: GUEST, iat: now, exp: now + 3600, auth_time: now, firebase: { sign_in_provider: "password" } })}.sig`;
async function guestPage({ wrong = false } = {}) {
  const s = await start({ base: 4500, persona: null }); const p = s.page;
  await p.route("**/api/config", (r) => r.fulfill({ json: { authProvider: "google", webClientId: "local-preview", domain: "company.co.th", external: { method: "password", providers: [], enabled: true },
    firebase: { apiKey: "local-preview", authDomain: "local.invalid", projectId: "demo", providerId: "", tenant: "", mode: "" },
    appsBaseUrl: "", stagingBaseUrl: "", kitVersion: "25.5.0", demoMode: false, timeZone: "Asia/Bangkok", teamVocab: { One: "Team", Many: "Teams", one: "team", many: "teams" },
    brand: { storeName: "AEGIS Store", hasLogo: true, hasLogoDark: true, hasFavicon: true, rev: 1 } } }));
  await p.route("**/api/me", (r) => r.fulfill({ status: 401, json: { error: "unauthenticated" } }));
  await p.route("https://accounts.google.com/**", (r) => r.fulfill({ contentType: "text/javascript", body: "window.google={accounts:{id:{initialize(){},renderButton(){},prompt(){},disableAutoSelect(){}}}};" }));
  await p.route("https://identitytoolkit.googleapis.com/**", (r) => {
    const u = r.request().url();
    if (u.includes("signInWithPassword")) return wrong ? r.fulfill({ status: 400, json: { error: { code: 400, message: "INVALID_LOGIN_CREDENTIALS" } } })
      : r.fulfill({ json: { kind: "identitytoolkit#VerifyPasswordResponse", localId: "u1", email: GUEST, idToken: jwt, refreshToken: "r1", expiresIn: "3600", registered: true } });
    return r.fulfill({ json: { users: [{ localId: "u1", email: GUEST, emailVerified: true, providerUserInfo: [{ providerId: "password", email: GUEST }], lastLoginAt: String(Date.now()), createdAt: String(Date.now()) }] } });
  });
  await p.route("**/api/auth/session", (r) => r.fulfill({ status: 401, json: { error: "code_required", to: GUEST, sent: true, trustDays: 5, resendIn: 60 } }));
  await p.route("**/api/auth/forgot-password", (r) => r.fulfill({ json: { sent: true } }));
  await p.goto(s.console + "/"); await settle(p, 2000);
  return s;
}
const cardClip = async (p, top = 0) => { const b = await p.locator(".signin-card").boundingBox(); return { x: b.x - 60, y: b.y - 30 + top, w: b.width + 120, h: b.height + 60 - top }; };
// 1) the emailed code step
let s = await guestPage(); let p = s.page;
await p.click("button.guest-toggle"); await settle(p, 400);
await p.fill("#guest-door input[type=email]", GUEST); await p.fill("#guest-door input[type=password]", "my long pass phrase");
await p.click("#guest-door button:has-text('Sign in')"); await settle(p, 2500);
await p.evaluate(() => document.activeElement && document.activeElement.blur());
await p.fill("input[aria-label='Sign-in code']", "482 913");
await p.evaluate(() => document.activeElement && document.activeElement.blur());
await highlight(p, [{ sel: "input[aria-label='Sign-in code']", n: 1, pos: "l" }, { sel: ".signin-card label", n: 2, pos: "l" }, { sel: ".signin-card button.btn.pri", n: 3, pos: "l" }, { text: "Send a new code", n: 4, pos: "bl" }, { text: "Use a different account", n: 5, pos: "br" }]);
await out(p, "external-03-code.webp", { clip: await cardClip(p) }); await clear(p);
await s.close();
// 2) wrong password
s = await guestPage({ wrong: true }); p = s.page;
await p.click("button.guest-toggle"); await settle(p, 400);
await p.fill("#guest-door input[type=email]", GUEST); await p.fill("#guest-door input[type=password]", "wrong password");
await p.click("#guest-door button:has-text('Sign in')"); await settle(p, 1500);
await p.evaluate(() => document.activeElement && document.activeElement.blur());
await highlight(p, [{ sel: "#guest-door p.hint >> nth=0", n: 1, pos: "l" }]);
await out(p, "external-err-password.webp", { clip: await cardClip(p, 110) }); await clear(p);
// 3) forgot password
await p.click("#guest-door .lnk:has-text('Forgot password?')"); await settle(p, 400);
await p.evaluate(() => document.activeElement && document.activeElement.blur());
await highlight(p, [{ sel: "#guest-door input[type=email]", n: 1, pos: "l" }, { sel: "#guest-door button.btn.pri", n: 2, pos: "l" }]);
await out(p, "external-forgot-01.webp", { clip: await cardClip(p, 110) }); await clear(p);
await p.click("#guest-door button.btn.pri"); await settle(p, 800);
await highlight(p, [{ sel: "#guest-door p.hint >> nth=0", n: 3, pos: "l" }]);
await out(p, "external-forgot-02.webp", { clip: await cardClip(p, 110) }); await clear(p);
await s.close();
// 4) the set-password page an invitation link opens
s = await start({ base: 4500, persona: null }); p = s.page;
await p.route("**/api/auth/invite/check", (r) => r.fulfill({ json: { ok: true, email: GUEST, kind: "invite" } }));
await p.goto(s.console + "/set-password#t=sample"); await settle(p, 1500);
await p.fill("input[autocomplete=new-password] >> nth=0", "my long pass phrase"); await p.fill("input[autocomplete=new-password] >> nth=1", "my long pass phrase");
await p.evaluate(() => document.activeElement && document.activeElement.blur());
await highlight(p, [{ sel: "input[autocomplete=new-password] >> nth=0", n: 1, pos: "l" }, { sel: "input[autocomplete=new-password] >> nth=1", n: 2, pos: "l" }, { sel: ".signin-card button.btn.pri", n: 3, pos: "l" }]);
await out(p, "external-setpw.webp", { clip: await cardClip(p) }); await clear(p);
await s.close();
// 5) sign out (somchai) and 6) no access (an address that is not a member)
s = await start({ base: 4500, persona: "somchai@company.co.th" }); p = s.page;
await p.goto(s.console + "/"); await settle(p, 1500);
await p.click(".usermenu .me-btn"); await settle(p, 400);
await highlight(p, [{ sel: ".usermenu .me-btn", n: 1, pos: "l" }, { sel: ".usermenu .menu-item:has-text('Sign out')", n: 2, pos: "l", pad: 2 }]);
await out(p, "signout-menu.webp", { clip: { x: 680, y: 0, w: 600, h: 230 } }); await clear(p);
await s.close();
s = await start({ base: 4500, persona: "stranger@gmail.com" }); p = s.page;
await p.goto(s.console + "/"); await settle(p, 1500);
await highlight(p, [{ text: "Sign in as someone else", n: 1, pos: "l" }]);
await out(p, "no-access.webp", { clip: await cardClip(p) });
await s.close();
