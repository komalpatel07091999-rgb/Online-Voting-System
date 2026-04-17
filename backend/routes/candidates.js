// backend/routes/candidates.js
const express = require("express");
const router = express.Router();
const { db } = require("../firebaseAdmin");

// GET /api/candidates – list all candidates
router.get("/", async (req, res) => {
  try {
    const snapshot = await db.collection("candidates").get();
    const candidates = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/candidates – add a candidate (admin only)
router.post("/", async (req, res) => {
  try {
    const { name, party, symbol } = req.body;
    if (!name || !party) {
      return res.status(400).json({ error: "name and party are required" });
    }
    const ref = await db.collection("candidates").add({
      name,
      party: party || "",
      symbol: symbol || "🗳️",
      votes: 0,
    });
    res.status(201).json({ id: ref.id, name, party, symbol, votes: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/candidates/:id – remove a candidate (admin only)
router.delete("/:id", async (req, res) => {
  try {
    await db.collection("candidates").doc(req.params.id).delete();
    res.json({ message: "Candidate deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
