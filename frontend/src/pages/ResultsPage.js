import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import {
  Bar, BarChart, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, LabelList,
} from "recharts";
import "./ResultsPage.css";

const COLORS = ["#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

function ResultsPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading]       = useState(true);

  // Live real-time updates using onSnapshot
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "candidates"), (snap) => {
      const data = snap.docs
        .map((d) => ({ id: d.id, name: d.data().name, party: d.data().party || "", votes: d.data().votes || 0 }))
        .sort((a, b) => b.votes - a.votes);
      setCandidates(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
  const winner     = candidates[0];

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading results…</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-container">
        <h1 className="page-title">📊 Live Results</h1>
        <p className="page-subtitle">
          Results update in real time · Total votes cast: <strong>{totalVotes}</strong>
        </p>

        {/* Winner banner */}
        {totalVotes > 0 && winner && (
          <div className="winner-banner">
            <span className="winner-crown">👑</span>
            <div>
              <div className="winner-label">Current Leader</div>
              <div className="winner-name">{winner.symbol || ""} {winner.name}</div>
              {winner.party && <div className="winner-party">{winner.party}</div>}
            </div>
            <div className="winner-votes">{winner.votes} votes</div>
          </div>
        )}

        {/* Bar chart */}
        {candidates.length > 0 ? (
          <>
            <div className="chart-card">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={candidates} margin={{ top: 24, right: 20, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 13, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
                    formatter={(v) => [`${v} votes`, "Votes"]}
                  />
                  <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                    {candidates.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                    <LabelList dataKey="votes" position="top" style={{ fontSize: 13, fontWeight: 700 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Results table */}
            <div className="results-table-card">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Candidate</th>
                    <th>Party</th>
                    <th>Votes</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((c, i) => (
                    <tr key={c.id} className={i === 0 && totalVotes > 0 ? "leading-row" : ""}>
                      <td>
                        <span className="rank-badge" style={{ background: COLORS[i % COLORS.length] }}>
                          {i + 1}
                        </span>
                      </td>
                      <td className="candidate-cell">
                        <span className="cand-symbol">{c.symbol || "🗳️"}</span>
                        <span className="cand-name">{c.name}</span>
                        {i === 0 && totalVotes > 0 && <span className="lead-tag">Leading</span>}
                      </td>
                      <td className="party-cell">{c.party || "—"}</td>
                      <td className="votes-cell">{c.votes}</td>
                      <td className="share-cell">
                        <div className="share-bar-wrap">
                          <div
                            className="share-bar-fill"
                            style={{
                              width: totalVotes ? `${(c.votes / totalVotes) * 100}%` : "0%",
                              background: COLORS[i % COLORS.length],
                            }}
                          />
                          <span className="share-pct">
                            {totalVotes ? Math.round((c.votes / totalVotes) * 100) : 0}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="alert alert-info">No candidates found.</div>
        )}
      </div>
    </div>
  );
}

export default ResultsPage;
