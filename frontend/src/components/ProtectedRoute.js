import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

function ProtectedRoute({ children, role }) {
  const [user, loading] = useAuthState(auth);
  const [userRole, setUserRole] = useState(null);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (user) {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) setUserRole(snap.data().role);
      }
      setCheckingRole(false);
    };
    fetchRole();
  }, [user]);

  if (loading || checkingRole) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Checking access…</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // If route requires "admin" role but user is not admin → redirect to /vote
  if (role === "admin" && userRole !== "admin") {
    return <Navigate to="/vote" replace />;
  }

  return children;
}

export default ProtectedRoute;
