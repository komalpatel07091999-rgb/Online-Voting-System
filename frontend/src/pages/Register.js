import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate, Link } from "react-router-dom";
import { sha256 } from "js-sha256"; // npm install js-sha256

const INITIAL = {
  name: "",
  email: "",
  password: "",
  mobile: "",
  address: "",
  dob: "",
  voterId: "",
  pin: "",
};

function Register() {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!/^[0-9]{10}$/.test(form.mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (!form.dob) {
      setError("Please enter your date of birth.");
      return;
    }
    if (!form.voterId.trim()) {
      setError("Please enter your Aadhar / Voter ID.");
      return;
    }
    if (!/^[0-9]{6}$/.test(form.pin)) {
      setError("PIN must be exactly 6 digits.");
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password,
      );
      await setDoc(doc(db, "users", cred.user.uid), {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        address: form.address,
        dob: form.dob,
        voterId: form.voterId,
        pinHash: sha256(form.pin), // never store the plain PIN
        role: "voter",
        hasVoted: false,
      });
      navigate("/login");
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-logo">📝</div>
        <h2 style={{ textAlign: "center" }}>Create Account</h2>
        <p className="subtitle" style={{ textAlign: "center" }}>
          Register to participate in voting
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              className="form-control"
              type="text"
              name="name"
              placeholder="Komal Patel"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              className="form-control"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              className="form-control"
              type="password"
              name="password"
              placeholder="Min 6 characters"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Mobile Number</label>
            <input
              className="form-control"
              type="tel"
              name="mobile"
              placeholder="10-digit number"
              value={form.mobile}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Address</label>
            <input
              className="form-control"
              type="text"
              name="address"
              placeholder="City, State"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            <input
              className="form-control"
              type="date"
              name="dob"
              value={form.dob}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Aadhar / Voter ID</label>
            <input
              className="form-control"
              type="text"
              name="voterId"
              placeholder="Enter your Aadhar or Voter ID"
              value={form.voterId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Set 6-digit Voting PIN</label>
            <input
              className="form-control"
              type="password"
              name="pin"
              inputMode="numeric"
              maxLength={6}
              placeholder="••••••"
              value={form.pin}
              onChange={(e) =>
                setForm({ ...form, pin: e.target.value.replace(/\D/g, "") })
              }
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            style={{ marginTop: 8 }}
            disabled={loading}
          >
            {loading ? "Registering…" : "Create Account"}
          </button>
        </form>

        <div className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

function friendlyError(code) {
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/invalid-email":
      return "Invalid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    default:
      return "Registration failed. Please try again.";
  }
}

export default Register;
