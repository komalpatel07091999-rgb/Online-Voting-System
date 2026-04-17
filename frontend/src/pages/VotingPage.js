import React, { useEffect, useState } from "react";
import {
  collection, getDocs, doc, updateDoc,
  increment, getDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { logAudit } from "../utils/auditLogger";
import "./VotingPage.css";

function VotingPage() {
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected]     = useState(null);
  const [loading, setLoading]       = useState(true);
  const [voting, setVoting]         = useState(false);
  const [votingOpen, setVotingOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      const user = auth.currentUser;
      if (user) {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists() && snap.data().hasVoted) {
          navigate("/success");
          return;
        }
      }
      const statusSnap = await getDoc(doc(db, "settings", "votingStatus"));
      if (statusSnap.exists()) setVotingOpen(statusSnap.data().isVotingOpen);
      const qSnap = await getDocs(collection(db, "candidates"));
      setCandidates(qSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    init();
  }, [navigate]);

  const handleVote = async () => {
    if (!selected) return;
    const user = auth.currentUser;
    if (!user) return;
    setVoting(true);
    try {
      const candidateName = candidates.find((c) => c.id === selected)?.name || selected;
      await updateDoc(doc(db, "candidates", selected), { votes: increment(1) });
      await updateDoc(doc(db, "users", user.uid), { hasVoted: true, votedFor: selected });
      await logAudit("vote_cast", `Voted for: ${candidateName}`);
      navigate("/success");
    } catch (err) {
      alert("Vote failed: " + err.message);
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" /><p>Loading candidates…</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-container">
        <h1 className="page-title">Cast Your Vote</h1>
        <p className="page-subtitle">
          {votingOpen ? "Candidate select કરો અને vote confirm કરો." : "⛔ Voting is currently closed."}
        </p>

        {!votingOpen && (
          <div className="alert alert-error" style={{ maxWidth: 500 }}>
            Admin એ voting બંધ કરી છે. પછી try કરો.
          </div>
        )}

        {candidates.length === 0 ? (
          <div className="alert alert-info" style={{ maxWidth: 500 }}>
            હજુ કોઈ candidate ઉમેરવામાં નથી આવ્યો.
          </div>
        ) : (
          <div className="candidate-grid">
            {candidates.map((c) => (
              <div
                key={c.id}
                className={`candidate-card ${selected === c.id ? "selected" : ""}`}
                onClick={() => votingOpen && setSelected(c.id)}
              >
                <div className="candidate-symbol">{c.symbol || "🗳️"}</div>
                <h3 className="candidate-name">{c.name}</h3>
                <p className="candidate-party">{c.party || "Independent"}</p>
                {selected === c.id && <span className="selected-badge">✓ Selected</span>}
              </div>
            ))}
          </div>
        )}

        {selected && votingOpen && (
          <div className="vote-confirm-bar">
            <p>Selected: <strong>{candidates.find((c) => c.id === selected)?.name}</strong></p>
            <button className="btn btn-success" onClick={handleVote} disabled={voting}>
              {voting ? "Submitting…" : "✅ Confirm Vote"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default VotingPage;
