// backend/routes/settings.js
const express = require("express");
const router = express.Router();
const { db } = require("../firebaseAdmin");

// GET /api/settings/votingStatus
router.get("/votingStatus", async (req, res) => {
  try {
    const docSnap = await db.collection("settings").doc("votingStatus").get();
    if (!docSnap.exists) return res.json({ isVotingOpen: false });
    res.json(docSnap.data());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/settings/votingStatus – open or close voting
router.post("/votingStatus", async (req, res) => {
  try {
    const { isVotingOpen } = req.body;
    await db.collection("settings").doc("votingStatus").set({ isVotingOpen }, { merge: true });
    res.json({ isVotingOpen });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/settings/reset – reset all votes (admin)
router.post("/reset", async (req, res) => {
  try {
    const batch = db.batch();

    const candidatesSnap = await db.collection("candidates").get();
    candidatesSnap.forEach((doc) => {
      batch.update(doc.ref, { votes: 0 });
    });

    const usersSnap = await db.collection("users").get();
    usersSnap.forEach((doc) => {
      batch.update(doc.ref, { hasVoted: false, votedFor: null });
    });

    await batch.commit();
    res.json({ message: "All votes reset successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
