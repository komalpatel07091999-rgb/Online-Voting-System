import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { Link } from "react-router-dom";
import "./VoteSuccess.css";

function VoteSuccess() {
  const [userData, setUserData]       = useState(null);
  const [candidate, setCandidate]     = useState(null);

  useEffect(() => {
    const load = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const userSnap = await getDoc(doc(db, "users", user.uid));
      if (!userSnap.exists()) return;
      const data = userSnap.data();
      setUserData(data);

      if (data.votedFor) {
        const cSnap = await getDoc(doc(db, "candidates", data.votedFor));
        if (cSnap.exists()) setCandidate(cSnap.data());
      }
    };
    load();
  }, []);

  return (
    <div className="success-bg">
      <div className="success-card">
        <div className="success-icon">✅</div>
        <h1 className="success-title">Vote Submitted!</h1>
        <p className="success-subtitle">
          Your vote has been securely recorded.
        </p>

        {userData && (
          <div className="success-details">
            <div className="detail-row">
              <span className="detail-label">Name</span>
              <span className="detail-value">{userData.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">{userData.email}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Mobile</span>
              <span className="detail-value">{userData.mobile}</span>
            </div>
            {candidate && (
              <div className="detail-row voted-for-row">
                <span className="detail-label">Voted For</span>
                <span className="detail-value voted-for-value">
                  {candidate.symbol || "🗳️"} {candidate.name}
                  {candidate.party ? ` — ${candidate.party}` : ""}
                </span>
              </div>
            )}
            <div className="detail-row">
              <span className="detail-label">Status</span>
              <span className="status-badge">✓ Voted</span>
            </div>
          </div>
        )}

        <Link to="/results" className="btn btn-primary" style={{ marginTop: 28 }}>
          📊 View Live Results
        </Link>
      </div>
    </div>
  );
}

export default VoteSuccess;
