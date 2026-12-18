// Data the store chapter needs on a fresh store (run once after up.sh 4500):
// somchai@ builds Expense Tracker (for "Built by me") and tests Asset Log (staging build).
const API = "http://localhost:4500", H = { "x-goog-authenticated-user-email": "picha@company.co.th", "content-type": "application/json" };
const put = async (p, b) => { const r = await fetch(API + p, { method: "PUT", headers: H, body: JSON.stringify(b) }); console.log(p, r.status, (await r.text()).slice(0, 160)); };
await put("/api/apps/expense-tracker/builders", { builders: ["picha@company.co.th", "somchai@company.co.th"] });
await put("/api/apps/asset-log/testers", { testers: ["somchai@company.co.th"] });
