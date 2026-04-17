import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import "./UserDetails.css";

function UserDetails() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("all"); // all | voted | not-voted
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "voted" && u.hasVoted) ||
      (filter === "not-voted" && !u.hasVoted);
    return matchSearch && matchFilter;
  });

  const voterCount  = users.filter((u) => u.role !== "admin").length;
  const votedCount  = users.filter((u) => u.hasVoted).length;

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading users…</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-container">
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
          <button className="btn btn-secondary" onClick={() => navigate("/admin")} style={{ padding: "8px 14px" }}>
            ← Back
          </button>
          <div>
            <h1 className="page-title" style={{ marginBottom: 0 }}>User Details</h1>
          </div>
        </div>
        <p className="page-subtitle">
          {voterCount} registered voters · {votedCount} have voted
        </p>

        {/* Search & filter */}
        <div className="users-toolbar">
          <input
            className="form-control"
            placeholder="🔍  Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 300 }}
          />
          <div className="filter-tabs">
            {["all", "voted", "not-voted"].map((f) => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All" : f === "voted" ? "Voted ✓" : "Not Voted"}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="users-table-card">
          <table className="users-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Address</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: 28 }}>
                    No users found.
                  </td>
                </tr>
              ) : (
                filtered.map((u, i) => (
                  <tr key={u.id}>
                    <td className="row-num">{i + 1}</td>
                    <td className="user-name-cell">
                      <div className="user-avatar">
                        {(u.name || "?")[0].toUpperCase()}
                      </div>
                      {u.name || "—"}
                    </td>
                    <td>{u.email || "—"}</td>
                    <td>{u.mobile || "—"}</td>
                    <td>{u.address || "—"}</td>
                    <td>
                      <span className={`role-badge ${u.role === "admin" ? "admin" : "voter"}`}>
                        {u.role === "admin" ? "Admin" : "Voter"}
                      </span>
                    </td>
                    <td>
                      <span className={`vote-status ${u.hasVoted ? "voted" : "pending"}`}>
                        {u.hasVoted ? "✓ Voted" : "Pending"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default UserDetails;
