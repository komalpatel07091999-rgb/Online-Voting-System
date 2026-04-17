import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

// ✅ અહીં તમારો ADMIN EMAIL નાખો
const ADMIN_EMAIL = "admin@voting.com";

function AdminLogin() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");

    // ✅ Check: ફક્ત admin email જ allow
    if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setError("❌ Access Denied! આ page ફક્ત Admin માટે છે.");
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, "users", cred.user.uid));

      if (snap.exists() && snap.data().role === "admin") {
        navigate("/admin");
      } else {
        setError("❌ આ account Admin નથી.");
        await auth.signOut();
      }
    } catch (err) {
      setError("❌ Email અથવા Password ખોટો છે.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-bg">
      {/* Background shapes */}
      <div className="bg-shape shape-1" />
      <div className="bg-shape shape-2" />
      <div className="bg-shape shape-3" />

      <div className="admin-login-card">
        {/* Header */}
        <div className="admin-login-header">
          <div className="admin-shield">🛡️</div>
          <h1 className="admin-login-title">Admin Portal</h1>
          <p className="admin-login-subtitle">
            Secure access — ફક્ત authorized admin માટે
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="admin-error-box">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAdminLogin} className="admin-login-form">
          <div className="admin-form-group">
            <label>📧 Admin Email</label>
            <input
              type="email"
              placeholder="admin@voting.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="admin-input"
            />
          </div>

          <div className="admin-form-group">
            <label>🔒 Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="admin-input"
            />
          </div>

          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-loading">
                <span className="btn-spinner" /> Verifying…
              </span>
            ) : (
              "🔑 Admin Login"
            )}
          </button>
        </form>

        {/* Footer note */}
        <div className="admin-login-note">
          🗳️ Voter છો?{" "}
          <a href="/login">Voter Login અહીં</a>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
