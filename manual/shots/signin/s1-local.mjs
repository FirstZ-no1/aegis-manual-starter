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
  await p.route("https://accounts.google.com/**", (r) => r.fulfill({ contentType: "text/javascript", body: 'window.google={accounts:{id:{initialize(){},renderButton(el){el.innerHTML=\'<div style="display:flex;align-items:center;gap:10px;height:40px;padding:0 12px;border:1px solid #dadce0;border-radius:4px;background:#fff;font:500 14px Roboto,Arial,sans-serif;color:#3c4043;width:270px;box-sizing:border-box"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.5c-.5-1.4-.8-2.9-.8-4.5s.3-3.1.8-4.5l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.2-13.4-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg><span style="flex:1;text-align:center">Sign in with Google</span></div>\'},prompt(){},disableAutoSelect(){}}}};' }));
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

// Local stand-in for the store's public sign-in page (no real site is opened). The Google button is drawn locally.
const card = async (p) => { const b = await p.locator(".signin-card, .signin").first().boundingBox(); return { x: b.x - 60, y: b.y - 30, w: b.width + 120, h: b.height + 60 }; };
let s = await guestPage(); let p = s.page; await settle(p, 1500);
await highlight(p, [{ sel: ".signin-card div:has(> div > svg)", n: 1, pos: "l" }]).catch(async (e) => { console.log("WARN google btn", e.message.split("\n")[0]); });
await out(p, "google-01-card.webp", { clip: await card(p) }); await clear(p);
await out(p, "app-host-card.webp", { clip: await card(p) });
await highlight(p, [{ sel: "button.guest-toggle", n: 1, pos: "l" }], { dim: true });
await out(p, "external-01-toggle.webp", { clip: await card(p) }); await clear(p);
await p.click("button.guest-toggle"); await settle(p, 800);
await p.evaluate(() => document.activeElement && document.activeElement.blur()); await settle(p, 200);
await highlight(p, [{ sel: "#guest-door input[type=email]", n: 1, pos: "l" }, { sel: "#guest-door input[type=password]", n: 2, pos: "l" }, { sel: "#guest-door button.btn", n: 3, pos: "l" }, { text: "Forgot password?", n: 4, pos: "l" }]);
await out(p, "external-02-form.webp", { clip: await card(p) }); await clear(p);
await s.close();
