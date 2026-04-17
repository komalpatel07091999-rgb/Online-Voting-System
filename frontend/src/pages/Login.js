import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { sha256 } from "js-sha256";
import { auth, db } from "../firebase";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [step, setStep] = useState(1); // 1 = credentials, 2 = PIN
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [userData, setUserData] = useState(null); // { uid, role, voterId, pinHash }
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ── Step 1: Firebase Auth ──────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, "users", cred.user.uid));

      if (!snap.exists()) {
        setError("User record not found. Please register.");
        return;
      }

      const data = snap.data();
      setUserData({ uid: cred.user.uid, ...data });
      setStep(2); // move to PIN screen
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: PIN verification ───────────────────────────────────
  const handlePinVerify = (e) => {
    e.preventDefault();
    setError("");

    if (pin.length !== 6) {
      setError("Please enter your 6-digit PIN.");
      return;
    }

    if (sha256(pin) !== userData.pinHash) {
      setError("Incorrect PIN. Please try again.");
      setPin("");
      return;
    }

    navigate(userData.role === "admin" ? "/admin" : "/vote");
  };

  // ── PIN keypad input handler ───────────────────────────────────
  const handlePinKey = (digit) => {
    if (digit === "⌫") {
      setPin((p) => p.slice(0, -1));
    } else if (pin.length < 6) {
      setPin((p) => p + digit);
    }
  };

  const maskedVoterId = userData?.voterId
    ? "••••••" + userData.voterId.slice(-4)
    : "";

  return (
    <div className="auth-bg">
      <div className="auth-card">
        {/* ── STEP 1: Email + Password ── */}
        {step === 1 && (
          <>
            <div className="auth-logo">🗳️</div>
            <h2 style={{ textAlign: "center" }}>Welcome Back</h2>
            <p className="subtitle" style={{ textAlign: "center" }}>
              Sign in to cast your vote
            </p>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  className="form-control"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  className="form-control"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block"
                style={{ marginTop: 8 }}
                disabled={loading}
              >
                {loading ? "Verifying…" : "Continue"}
              </button>
            </form>
            <div className="auth-link">
              Don't have an account? <Link to="/register">Register here</Link>
            </div>
          </>
        )}

        {/* ── STEP 2: Voter PIN ── */}
        {step === 2 && (
          <>
            <div className="auth-logo">🔐</div>
            <h2 style={{ textAlign: "center" }}>Enter Voting PIN</h2>
            <p className="subtitle" style={{ textAlign: "center" }}>
              Voter ID: <strong>{maskedVoterId}</strong>
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            {/* PIN dots display */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 12,
                margin: "20px 0",
              }}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: i < pin.length ? "#534AB7" : "transparent",
                    border: "2px solid #534AB7",
                    transition: "background 0.15s",
                  }}
                />
              ))}
            </div>

            {/* Numeric keypad */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 10,
                maxWidth: 240,
                margin: "0 auto 20px",
              }}
            >
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map(
                (k, i) => (
                  <button
                    key={i}
                    onClick={() => k && handlePinKey(k)}
                    style={{
                      height: 52,
                      fontSize: k === "⌫" ? 18 : 20,
                      fontWeight: 500,
                      borderRadius: 8,
                      background: k
                        ? "var(--bg-secondary, #f5f5f5)"
                        : "transparent",
                      border: k ? "1px solid #ddd" : "none",
                      cursor: k ? "pointer" : "default",
                      color: k === "⌫" ? "#e24b4a" : "inherit",
                    }}
                  >
                    {k}
                  </button>
                ),
              )}
            </div>

            <form onSubmit={handlePinVerify}>
              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={pin.length !== 6}
              >
                Verify &amp; Sign In
              </button>
            </form>

            <div
              className="auth-link"
              style={{ textAlign: "center", marginTop: 12 }}
            >
              <button
                onClick={() => {
                  setStep(1);
                  setPin("");
                  setError("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#534AB7",
                  cursor: "pointer",
                }}
              >
                ← Back
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function friendlyError(code) {
  switch (code) {
    case "auth/user-not-found":
    case "auth/invalid-credential":
      return "Invalid email or password.";
    case "auth/wrong-password":
      return "Incorrect password.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    default:
      return "Login failed. Please try again.";
  }
}

export default Login;
