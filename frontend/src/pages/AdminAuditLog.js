// src/pages/AdminAuditLog.js
// Real-time audit log of all voting activity — shown as a tab in AdminDashboard

import React, { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "../firebase";
import "./AdminAuditLog.css";

function timeAgo(ts) {
  if (!ts) return "—";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60)    return `${diff}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString("en-IN");
}

function typeBadge(type) {
  const map = {
    vote_cast:       { label: "Vote Cast",       cls: "verified"  },
    votes_reset:     { label: "Votes Reset",      cls: "reset"     },
    voting_opened:   { label: "Voting Opened",    cls: "opened"    },
    voting_closed:   { label: "Voting Closed",    cls: "closed"    },
    candidate_added: { label: "Candidate Added",  cls: "added"     },
    candidate_deleted: { label: "Candidate Deleted", cls: "deleted" },
    user_registered: { label: "Registered",       cls: ""          },
  };
  const m = map[type] || { label: type || "—", cls: "" };
  return <span className={`audit-badge ${m.cls}`}>{m.label}</span>;
}

export default function AdminAuditLog() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");

  useEffect(() => {
    const q = query(
      collection(db, "auditLog"),
      orderBy("timestamp", "desc"),
      limit(300)
    );
    const unsub = onSnapshot(q, (snap) => {
      setLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filtered = logs.filter((l) =>
    !search ||
    (l.userName  || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.userEmail || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.type      || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.detail    || "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading audit log…</p>
      </div>
    );
  }

  return (
    <div className="audit-page">
      <div className="audit-header">
        <div>
          <h1 className="audit-title">📋 Activity Audit Log</h1>
          <p className="audit-sub">{logs.length} events · Real-time updates</p>
        </div>
        <input
          className="audit-search"
          placeholder="Search by name, email, event type…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="audit-table-wrap">
        <table className="audit-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Event</th>
              <th>User</th>
              <th>Detail</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="audit-empty">
                  No audit records yet. Events are logged automatically when votes are cast, voting is opened/closed, etc.
                </td>
              </tr>
            ) : (
              filtered.map((log, i) => (
                <tr key={log.id}>
                  <td className="audit-num">{i + 1}</td>
                  <td>{typeBadge(log.type)}</td>
                  <td>
                    <div className="audit-user-cell">
                      <span className="audit-user-name">{log.userName || "—"}</span>
                      {log.userEmail && (
                        <span className="audit-user-email">{log.userEmail}</span>
                      )}
                    </div>
                  </td>
                  <td className="audit-detail">{log.detail || "—"}</td>
                  <td className="audit-time">{timeAgo(log.timestamp)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
