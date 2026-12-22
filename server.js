const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.RESEARCH_ADMIN_KEY;
const DATA_FILE = path.join(__dirname, "research-events.json");
app.use(express.json({ limit: "8kb" }));
app.use(express.static(path.join(__dirname, "public")));

function readEvents() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return []; }
}
function writeEvents(events) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(events, null, 2));
}
function browserCategory(ua = "") {
  if (/Android|iPhone|iPad|Mobile/i.test(ua)) return "Mobile";
  if (/Windows|Macintosh|Linux/i.test(ua)) return "Desktop";
  return "Other";
}
function logEvent(type, token, req) {
  const events = readEvents();
  events.push({
    time: new Date().toISOString(),
    type,
    participantToken: token,
    browserCategory: browserCategory(req.get("user-agent") || "")
  });
  writeEvents(events);
}
function validToken(token) { return /^[a-f0-9]{24}$/.test(token); }

app.get("/api/new-link", (req, res) => {
  if (!ADMIN_KEY || req.get("x-admin-key") !== ADMIN_KEY) return res.sendStatus(401);
  const token = crypto.randomBytes(12).toString("hex");
  res.json({ token, url: `${req.protocol}://${req.get("host")}/p/${token}` });
});
app.get("/p/:token", (req, res) => {
  if (!validToken(req.params.token)) return res.sendStatus(404);
  logEvent("visit", req.params.token, req);
  res.sendFile(path.join(__dirname, "public", "participant.html"));
});
app.post("/api/event", (req, res) => {
  const { token, type } = req.body || {};
  if (!validToken(token) || !["consent", "simulated_attempt"].includes(type)) return res.sendStatus(400);
  logEvent(type, token, req);
  res.sendStatus(204);
});
app.get("/api/dashboard", (req, res) => {
  if (!ADMIN_KEY || req.get("x-admin-key") !== ADMIN_KEY) return res.sendStatus(401);
  const events = readEvents();
  const visits = events.filter(e => e.type === "visit").length;
  const attempts = events.filter(e => e.type === "simulated_attempt").length;
  res.json({ visits, attempts, attemptRate: visits ? Math.round(attempts / visits * 100) : 0, events: events.slice(-250).reverse() });
});
app.listen(PORT, () => console.log(`Research platform listening on ${PORT}`));
