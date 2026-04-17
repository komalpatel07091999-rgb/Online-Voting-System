// backend/routes/votes.js
const express = require("express");
const router = express.Router();
const { db, admin } = require("../firebaseAdmin");

// POST /api/votes – cast a vote
router.post("/", async (req, res) => {
  const { userId, candidateId } = req.body;

  if (!userId || !candidateId) {
    return res.status(400).json({ error: "userId and candidateId required" });
  }

  try {
    // Check if user already voted
    const userRef = db.collection("users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    if (userSnap.data().hasVoted) {
      return res.status(409).json({ error: "User has already voted" });
    }

    // Check voting is open
    const statusSnap = await db.collection("settings").doc("votingStatus").get();
    if (statusSnap.exists && !statusSnap.data().isVotingOpen) {
      return res.status(403).json({ error: "Voting is currently closed" });
    }

    // Atomic transaction: increment votes + mark user as voted
    await db.runTransaction(async (t) => {
      const candidateRef = db.collection("candidates").doc(candidateId);
      t.update(candidateRef, { votes: admin.firestore.FieldValue.increment(1) });
      t.update(userRef, { hasVoted: true, votedFor: candidateId });
    });

    res.json({ success: true, message: "Vote cast successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/votes/results – get live results
router.get("/results", async (req, res) => {
  try {
    const snapshot = await db.collection("candidates").get();
    const results = snapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name,
      party: doc.data().party || "",
      votes: doc.data().votes || 0,
    }));
    results.sort((a, b) => b.votes - a.votes);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
