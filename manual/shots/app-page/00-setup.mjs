// Prepares the local store (BASE 4800) for the app-page / advanced / capabilities shots.
// Run after every `tools/up.sh 4800`:  node manual/shots/app-page/00-setup.mjs
// - adds somchai@ (a non-admin member) as a builder of every seeded app, so builder screens show no admin menus
// - gives okr-board an API endpoint, lunch-vote a public (visitor) surface, wfh-planner a failed security scan
import fs from "node:fs";
const BASE = Number(process.env.BASE || 4800);
const H = { "x-goog-authenticated-user-email": "picha@company.co.th", "content-type": "application/json" };
const DATA = new URL(`../../../stacks/${BASE}/firestore.json`, import.meta.url);
const apps = Object.keys(JSON.parse(fs.readFileSync(DATA, "utf8")).apps);
for (const s of apps) {
  const r = await fetch(`http://localhost:${BASE}/api/apps/${s}/builders`, { method: "PUT", headers: H, body: JSON.stringify({ builders: ["picha@company.co.th", "somchai@company.co.th"] }) });
  console.log("builders", s, r.status);
}
const db = JSON.parse(fs.readFileSync(DATA, "utf8"));
const A = db.apps;
const ep = A["okr-board"].actions.actions.filter((a) => a.id === "list_team_objectives" || a.id === "get_objective");
A["okr-board"].api = { endpoints: ep }; A["okr-board"].liveApi = ep;
A["lunch-vote"].publicAccess = true;
A["lunch-vote"].publicSurface = { pages: ["/"], tables: { Votes: ["read", "insert"] } };
A["lunch-vote"].livePublicSurface = A["lunch-vote"].publicSurface;
const now = Date.now();
A["wfh-planner"].scan = { status: "fail", version: "v-" + Math.floor(now / 1000), startedAt: now - 260000, finishedAt: now - 20000, scanner: "Store code check",
  findings: [
    { level: "error", rule: "no-secrets-in-client", msg: "A password-like value is written in the page code. Move it to a server-code secret." },
    { level: "warn", rule: "personal-data", msg: "The Requests table stores a phone number that the personal-data list does not mention." },
  ] };
fs.writeFileSync(DATA, JSON.stringify(db, null, 2));
console.log("seed patched");
