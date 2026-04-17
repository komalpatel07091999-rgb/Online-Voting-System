// src/utils/auditLogger.js
// ─────────────────────────────────────────────────────────────────────────────
// Call logAudit() from anywhere to write an event to Firestore auditLog.
// Admin reads it in real-time on the Audit Log tab.
// ─────────────────────────────────────────────────────────────────────────────

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";

/**
 * @param {string} type  - event type key, e.g. "vote_cast", "voting_opened"
 * @param {string} detail - human-readable description
 */
export async function logAudit(type, detail = "") {
  try {
    const user = auth.currentUser;
    await addDoc(collection(db, "auditLog"), {
      type,
      detail,
      userName:  user?.displayName || "—",
      userEmail: user?.email       || "—",
      userId:    user?.uid         || "—",
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    // Audit log failure should never block the main action
    console.warn("Audit log write failed:", err.message);
  }
}
