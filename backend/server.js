const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
const candidatesRouter = require("./routes/candidates");
const votesRouter = require("./routes/votes");
const usersRouter = require("./routes/users");
const settingsRouter = require("./routes/settings");

app.use("/api/candidates", candidatesRouter);
app.use("/api/votes", votesRouter);
app.use("/api/users", usersRouter);
app.use("/api/settings", settingsRouter);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Voting System API is running 🗳️" });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
});
