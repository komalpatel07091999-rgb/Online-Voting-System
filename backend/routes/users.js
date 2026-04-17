// backend/routes/users.js
const express = require("express");
const router = express.Router();
const { db } = require("../firebaseAdmin");

// GET /api/users – list all users (admin)
router.get("/", async (req, res) => {
  try {
    const snapshot = await db.collection("users").get();
    const users = snapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name,
      email: doc.data().email,
      mobile: doc.data().mobile,
      role: doc.data().role,
      hasVoted: doc.data().hasVoted,
    }));
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/:id – get single user
router.get("/:id", async (req, res) => {
  try {
    const docSnap = await db.collection("users").doc(req.params.id).get();
    if (!docSnap.exists) return res.status(404).json({ error: "User not found" });
    res.json({ id: docSnap.id, ...docSnap.data() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
