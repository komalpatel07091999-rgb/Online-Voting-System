import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import "./Navbar.css";

function Navbar({ user }) {
  const [role, setRole] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchRole = async () => {
      if (!user) { setRole(null); return; }
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) setRole(snap.data().role);
    };
    fetchRole();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path ? "active" : "";

  return (
    <nav className="navbar">
      <Link to={user ? (role === "admin" ? "/admin" : "/vote") : "/login"} className="navbar-brand">
        🗳️ <span>VoteSecure</span>
      </Link>

      <div className="navbar-links">
        {!user && (
          <>
            <Link to="/login"    className={`nav-link ${isActive("/login")}`}>Login</Link>
            <Link to="/register" className={`nav-link ${isActive("/register")}`}>Register</Link>
          </>
        )}

        {user && role !== "admin" && (
          <>
            <Link to="/vote"    className={`nav-link ${isActive("/vote")}`}>Vote</Link>
            <Link to="/results" className={`nav-link ${isActive("/results")}`}>Results</Link>
          </>
        )}

        {user && role === "admin" && (
          <>
            <Link to="/admin"   className={`nav-link ${isActive("/admin")}`}>Dashboard</Link>
            <Link to="/users"   className={`nav-link ${isActive("/users")}`}>Users</Link>
            <Link to="/results" className={`nav-link ${isActive("/results")}`}>Results</Link>
          </>
        )}

        {user && (
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
