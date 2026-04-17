import React, { useEffect, useState, useRef } from "react";
import {
  doc,
  getDoc,
  updateDoc,
  getDocs,
  collection,
  addDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";
import { logAudit } from "../utils/auditLogger";
import AdminAuditLog from "./AdminAuditLog";
import "./AdminDashboard.css";

const COLORS = [
  "#6366f1",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
];

// ── Symbol Picker Data ────────────────────────────────────────────────────────
const SYMBOL_GROUPS = [
  {
    group: "🇮🇳 Indian Parties",
    symbols: [
      { emoji: "🪷", label: "Lotus (BJP)" },
      { emoji: "✋", label: "Hand (Congress)" },
      { emoji: "🧹", label: "Broom (AAP)" },
      { emoji: "🚲", label: "Cycle (SP)" },
      { emoji: "⏰", label: "Clock (TMC)" },
      { emoji: "🐘", label: "Elephant (BSP)" },
      { emoji: "🏮", label: "Lantern (RJD)" },
      { emoji: "🌾", label: "Wheat (JDU)" },
      { emoji: "⭐", label: "Star (DMK)" },
      { emoji: "🌅", label: "Rising Sun (ADMK)" },
      { emoji: "🏹", label: "Arrow (Shiv Sena)" },
      { emoji: "🔦", label: "Torch (NCP)" },
      { emoji: "🦁", label: "Lion (TDP)" },
      { emoji: "🚗", label: "Car (TRS)" },
      { emoji: "🌊", label: "Wave (YSRCP)" },
    ],
  },
  {
    group: "🌿 Nature",
    symbols: [
      { emoji: "🌺", label: "Flower" },
      { emoji: "🌻", label: "Sunflower" },
      { emoji: "🌿", label: "Leaf" },
      { emoji: "🌳", label: "Tree" },
      { emoji: "🌙", label: "Moon" },
      { emoji: "☀️", label: "Sun" },
      { emoji: "⚡", label: "Lightning" },
      { emoji: "🌈", label: "Rainbow" },
      { emoji: "🔥", label: "Flame" },
      { emoji: "💧", label: "Water" },
    ],
  },
  {
    group: "🦁 Animals",
    symbols: [
      { emoji: "🦅", label: "Eagle" },
      { emoji: "🐯", label: "Tiger" },
      { emoji: "🦁", label: "Lion" },
      { emoji: "🐂", label: "Bull" },
      { emoji: "🦚", label: "Peacock" },
      { emoji: "🐟", label: "Fish" },
      { emoji: "🦋", label: "Butterfly" },
      { emoji: "🐝", label: "Bee" },
      { emoji: "🦜", label: "Parrot" },
      { emoji: "🐬", label: "Dolphin" },
    ],
  },
  {
    group: "🔧 Objects",
    symbols: [
      { emoji: "⚖️", label: "Scale" },
      { emoji: "🔑", label: "Key" },
      { emoji: "🕯️", label: "Candle" },
      { emoji: "🏠", label: "House" },
      { emoji: "🌉", label: "Bridge" },
      { emoji: "🎯", label: "Target" },
      { emoji: "🛡️", label: "Shield" },
      { emoji: "⚙️", label: "Gear" },
      { emoji: "💡", label: "Bulb" },
      { emoji: "🗳️", label: "Ballot Box" },
    ],
  },
];

// ── Symbol Picker Component ───────────────────────────────────────────────────
function SymbolPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState(0);
  const [customEmoji, setCustomEmoji] = useState("");
  const pickerRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const select = (emoji) => {
    onChange(emoji);
    setOpen(false);
  };

  const applyCustom = () => {
    if (customEmoji.trim()) {
      onChange(customEmoji.trim());
      setCustomEmoji("");
      setOpen(false);
    }
  };

  return (
    <div className="sym-picker-wrap" ref={pickerRef}>
      <button
        type="button"
        className="sym-trigger-btn"
        onClick={() => setOpen((o) => !o)}
        title="Pick a symbol"
      >
        <span className="sym-trigger-emoji">{value || "🗳️"}</span>
        <span className="sym-trigger-label">
          {value ? "Symbol selected" : "Pick Symbol"}
        </span>
        <span className="sym-trigger-arrow">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="sym-popup">
          {/* Group tabs */}
          <div className="sym-group-tabs">
            {SYMBOL_GROUPS.map((g, i) => (
              <button
                key={i}
                type="button"
                className={`sym-group-tab ${activeGroup === i ? "active" : ""}`}
                onClick={() => setActiveGroup(i)}
              >
                {g.group.split(" ")[0]}
              </button>
            ))}
          </div>

          <div className="sym-group-label">
            {SYMBOL_GROUPS[activeGroup].group}
          </div>

          {/* Emoji grid */}
          <div className="sym-grid">
            {SYMBOL_GROUPS[activeGroup].symbols.map((s, i) => (
              <button
                key={i}
                type="button"
                className={`sym-btn ${value === s.emoji ? "selected" : ""}`}
                onClick={() => select(s.emoji)}
                title={s.label}
              >
                <span className="sym-emoji">{s.emoji}</span>
                <span className="sym-name">{s.label}</span>
              </button>
            ))}
          </div>

          {/* Custom emoji input */}
          <div className="sym-custom-row">
            <input
              className="sym-custom-input"
              placeholder="Type any emoji…"
              value={customEmoji}
              onChange={(e) => setCustomEmoji(e.target.value)}
              maxLength={4}
            />
            <button
              type="button"
              className="sym-custom-apply"
              onClick={applyCustom}
            >
              Use
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
function AdminDashboard() {
  const navigate = useNavigate();
  const [votingOpen, setVotingOpen] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [totalVoters, setTotalVoters] = useState(0);
  const [votedCount, setVotedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newCand, setNewCand] = useState({ name: "", party: "", symbol: "" });
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  // Live candidates
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "candidates"), (snap) => {
      setCandidates(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.votes || 0) - (a.votes || 0)),
      );
    });
    return () => unsub();
  }, []);

  // Stats + voting status
  useEffect(() => {
    const fetchStats = async () => {
      const statusSnap = await getDoc(doc(db, "settings", "votingStatus"));
      if (statusSnap.exists()) setVotingOpen(statusSnap.data().isVotingOpen);
      const uSnap = await getDocs(collection(db, "users"));
      const voters = uSnap.docs.filter((d) => d.data().role !== "admin");
      setTotalVoters(voters.length);
      setVotedCount(voters.filter((d) => d.data().hasVoted).length);
      setLoading(false);
    };
    fetchStats();
  }, []);

  const toggleVoting = async () => {
    const next = !votingOpen;
    await updateDoc(doc(db, "settings", "votingStatus"), {
      isVotingOpen: next,
    });
    await logAudit(
      next ? "voting_opened" : "voting_closed",
      next ? "Admin opened voting" : "Admin closed voting",
    );
    setVotingOpen(next);
  };

  const handleAdd = async () => {
    if (!newCand.name.trim()) return;
    setAdding(true);
    await addDoc(collection(db, "candidates"), {
      name: newCand.name.trim(),
      party: newCand.party.trim(),
      symbol: newCand.symbol.trim() || "🗳️",
      votes: 0,
    });
    await logAudit(
      "candidate_added",
      `Added candidate: ${newCand.name.trim()}`,
    );
    setNewCand({ name: "", party: "", symbol: "" });
    setAdding(false);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`"${name}" ને delete કરવો?`)) return;
    await deleteDoc(doc(db, "candidates", id));
    await logAudit("candidate_deleted", `Deleted candidate: ${name}`);
  };

  const handleReset = async () => {
    if (!window.confirm("બધા votes reset કરવા? This cannot be undone.")) return;
    const ops = [];
    const cSnap = await getDocs(collection(db, "candidates"));
    cSnap.docs.forEach((d) => ops.push(updateDoc(d.ref, { votes: 0 })));
    const uSnap = await getDocs(collection(db, "users"));
    uSnap.docs.forEach((d) =>
      ops.push(updateDoc(d.ref, { hasVoted: false, votedFor: null })),
    );
    await Promise.all(ops);
    await logAudit("votes_reset", "Admin reset all votes and voter records");
    alert("✅ બધા votes reset થઈ ગયા!");
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/admin-login");
  };

  const totalVotes = candidates.reduce((s, c) => s + (c.votes || 0), 0);
  const turnout =
    totalVoters > 0 ? Math.round((votedCount / totalVoters) * 100) : 0;
  const winner = candidates[0];

  if (loading) {
    return (
      <div className="ad-loading">
        <div className="ad-spinner" />
        <p>Loading Dashboard…</p>
      </div>
    );
  }

  const TABS = [
    ["dashboard", "🏠 Dashboard"],
    ["results", "📊 Live Results"],
    ["users", "👥 Users"],
    ["audit", "📋 Audit Log"],
  ];

  return (
    <div className="ad-wrapper">
      {/* ── Top bar ── */}
      <div className="ad-topbar">
        <div className="ad-topbar-left">
          <span className="ad-logo">🛡️</span>
          <span className="ad-logo-text">Admin Dashboard</span>
        </div>
        <div className="ad-tabs">
          {TABS.map(([t, l]) => (
            <button
              key={t}
              className={`ad-tab ${activeTab === t ? "active" : ""}`}
              onClick={() => setActiveTab(t)}
            >
              {l}
            </button>
          ))}
        </div>
        <button className="ad-logout-btn" onClick={handleLogout}>
          Logout 🚪
        </button>
      </div>

      <div className="ad-body">
        {/* ════ DASHBOARD TAB ════ */}
        {activeTab === "dashboard" && (
          <>
            <div className="ad-stats">
              <StatBox
                icon="👥"
                label="Total Voters"
                value={totalVoters}
                color="#6366f1"
              />
              <StatBox
                icon="✅"
                label="Votes Cast"
                value={votedCount}
                color="#10b981"
              />
              <StatBox
                icon="📊"
                label="Turnout"
                value={`${turnout}%`}
                color="#f59e0b"
              />
              <StatBox
                icon="🏛️"
                label="Candidates"
                value={candidates.length}
                color="#06b6d4"
              />
            </div>

            {/* Voting Control */}
            <div className="ad-card">
              <h2 className="ad-card-title">⚙️ Voting Control</h2>
              <div className="voting-control-row">
                <div className="voting-status-info">
                  <div
                    className={`big-status-dot ${votingOpen ? "open" : "closed"}`}
                  />
                  <div>
                    <div className="voting-status-label">
                      Voting અત્યારે{" "}
                      <span
                        className={votingOpen ? "text-open" : "text-closed"}
                      >
                        {votingOpen ? "OPEN છે ✅" : "CLOSED છે 🛑"}
                      </span>
                    </div>
                    <div className="voting-status-sub">
                      {votingOpen
                        ? "Voters vote આપી શકે છે"
                        : "Voters vote આપી શકતા નથી"}
                    </div>
                  </div>
                </div>
                <button
                  className={`ad-toggle-btn ${votingOpen ? "stop" : "start"}`}
                  onClick={toggleVoting}
                >
                  {votingOpen ? "🛑 Stop Voting" : "▶️ Start Voting"}
                </button>
              </div>
            </div>

            {/* Add Candidate */}
            <div className="ad-card">
              <h2 className="ad-card-title">➕ Candidate ઉમેરો</h2>
              <div className="add-cand-form">
                <input
                  className="ad-input"
                  placeholder="Candidate નામ *"
                  value={newCand.name}
                  onChange={(e) =>
                    setNewCand({ ...newCand, name: e.target.value })
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                />
                <input
                  className="ad-input"
                  placeholder="Party / Alliance"
                  value={newCand.party}
                  onChange={(e) =>
                    setNewCand({ ...newCand, party: e.target.value })
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                />
                {/* ── Symbol Picker ── */}
                <SymbolPicker
                  value={newCand.symbol}
                  onChange={(emoji) =>
                    setNewCand({ ...newCand, symbol: emoji })
                  }
                />
                <button
                  className="ad-add-btn"
                  onClick={handleAdd}
                  disabled={adding}
                >
                  {adding ? "Adding…" : "+ Add"}
                </button>
              </div>
            </div>

            {/* Candidates List */}
            <div className="ad-card">
              <div className="ad-card-title-row">
                <h2 className="ad-card-title">
                  🏛️ Candidates ({candidates.length})
                </h2>
                <button className="ad-reset-btn" onClick={handleReset}>
                  🔄 Reset All Votes
                </button>
              </div>
              {candidates.length === 0 ? (
                <p className="ad-empty">કોઈ candidate નથી. ઉપર ઉમેરો.</p>
              ) : (
                <div className="cand-list">
                  {candidates.map((c, i) => (
                    <div key={c.id} className="cand-item">
                      <span
                        className="cand-rank"
                        style={{ background: COLORS[i % COLORS.length] }}
                      >
                        {i + 1}
                      </span>
                      <span className="cand-sym">{c.symbol || "🗳️"}</span>
                      <div className="cand-info">
                        <span className="cand-name">{c.name}</span>
                        {c.party && (
                          <span className="cand-party">{c.party}</span>
                        )}
                      </div>
                      <span
                        className="cand-votes"
                        style={{ color: COLORS[i % COLORS.length] }}
                      >
                        {c.votes || 0} votes
                      </span>
                      <button
                        className="cand-del"
                        onClick={() => handleDelete(c.id, c.name)}
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ════ LIVE RESULTS TAB ════ */}
        {activeTab === "results" && (
          <>
            <div className="results-header-row">
              <div>
                <h2 className="ad-page-title">📊 Live Results</h2>
                <p className="ad-page-sub">
                  Real-time · કુલ votes: <strong>{totalVotes}</strong>
                </p>
              </div>
              <div className="live-badge">🔴 LIVE</div>
            </div>

            {totalVotes > 0 && winner && (
              <div className="winner-banner">
                <span className="winner-crown">👑</span>
                <div>
                  <div className="winner-tag">Current Leader</div>
                  <div className="winner-name">
                    {winner.symbol} {winner.name}
                  </div>
                  {winner.party && (
                    <div className="winner-party">{winner.party}</div>
                  )}
                </div>
                <div className="winner-vote-count">{winner.votes} votes</div>
              </div>
            )}

            {candidates.length > 0 ? (
              <>
                <div className="ad-card">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={candidates}
                      margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 13 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v) => [`${v} votes`, "Votes"]} />
                      <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                        {candidates.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                        <LabelList
                          dataKey="votes"
                          position="top"
                          style={{ fontSize: 13, fontWeight: 700 }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div
                  className="ad-card"
                  style={{ padding: 0, overflow: "hidden" }}
                >
                  <table className="results-tbl">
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
                        <tr
                          key={c.id}
                          className={
                            i === 0 && totalVotes > 0 ? "lead-row" : ""
                          }
                        >
                          <td>
                            <span
                              className="res-rank"
                              style={{ background: COLORS[i % COLORS.length] }}
                            >
                              {i + 1}
                            </span>
                          </td>
                          <td>
                            <div className="res-cand-cell">
                              <span className="res-symbol">
                                {c.symbol || "🗳️"}
                              </span>
                              <span className="res-name">{c.name}</span>
                              {i === 0 && totalVotes > 0 && (
                                <span className="lead-tag">Leading</span>
                              )}
                            </div>
                          </td>
                          <td className="res-party">{c.party || "—"}</td>
                          <td className="res-votes">{c.votes || 0}</td>
                          <td className="res-share-cell">
                            <div className="res-bar-wrap">
                              <div
                                className="res-bar-fill"
                                style={{
                                  width: totalVotes
                                    ? `${((c.votes || 0) / totalVotes) * 100}%`
                                    : "0%",
                                  background: COLORS[i % COLORS.length],
                                }}
                              />
                              <span className="res-pct">
                                {totalVotes
                                  ? Math.round(
                                      ((c.votes || 0) / totalVotes) * 100,
                                    )
                                  : 0}
                                %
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
              <div className="ad-empty-box">કોઈ candidates નથી.</div>
            )}
          </>
        )}

        {/* ════ USERS TAB ════ */}
        {activeTab === "users" && <UsersTab />}

        {/* ════ AUDIT LOG TAB ════ */}
        {activeTab === "audit" && <AdminAuditLog />}
      </div>
    </div>
  );
}

// ── Users Tab ────────────────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(collection(db, "users")).then((snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
  }, []);

  const filtered = users.filter((u) => {
    const s =
      (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase());
    const f =
      filter === "all" ||
      (filter === "voted" && u.hasVoted) ||
      (filter === "not" && !u.hasVoted);
    return s && f;
  });

  if (loading)
    return (
      <div className="ad-loading">
        <div className="ad-spinner" />
      </div>
    );

  return (
    <>
      <div>
        <h2 className="ad-page-title">👥 User Details</h2>
        <p className="ad-page-sub">
          {users.filter((u) => u.role !== "admin").length} voters ·{" "}
          {users.filter((u) => u.hasVoted).length} voted
        </p>
      </div>
      <div className="users-toolbar">
        <input
          className="ad-input"
          placeholder="🔍 Search…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 260 }}
        />
        <div className="filter-tabs">
          {[
            ["all", "All"],
            ["voted", "Voted ✓"],
            ["not", "Not Voted"],
          ].map(([v, l]) => (
            <button
              key={v}
              className={`filter-tab ${filter === v ? "active" : ""}`}
              onClick={() => setFilter(v)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="ad-card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="users-tbl">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="tbl-empty">
                  No users found
                </td>
              </tr>
            ) : (
              filtered.map((u, i) => (
                <tr key={u.id}>
                  <td className="tbl-num">{i + 1}</td>
                  <td className="tbl-name-cell">
                    <div className="tbl-avatar">
                      {(u.name || "?")[0].toUpperCase()}
                    </div>
                    {u.name || "—"}
                  </td>
                  <td>{u.email || "—"}</td>
                  <td>{u.mobile || "—"}</td>
                  <td>
                    <span
                      className={`role-badge ${u.role === "admin" ? "admin" : "voter"}`}
                    >
                      {u.role === "admin" ? "Admin" : "Voter"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`vstatus ${u.hasVoted ? "voted" : "pending"}`}
                    >
                      {u.hasVoted ? "✓ Voted" : "Pending"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function StatBox({ icon, label, value, color }) {
  return (
    <div className="ad-stat-box">
      <div className="ad-stat-icon" style={{ background: `${color}20`, color }}>
        {icon}
      </div>
      <div>
        <div className="ad-stat-value" style={{ color }}>
          {value}
        </div>
        <div className="ad-stat-label">{label}</div>
      </div>
    </div>
  );
}

export default AdminDashboard;
