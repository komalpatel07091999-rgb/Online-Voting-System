import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { useEffect, useState } from "react";
import "./App.css";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VotingPage from "./pages/VotingPage";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ResultsPage from "./pages/ResultsPage";
import VoteSuccess from "./pages/VoteSuccess";

function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser ?? null);
    });
    return () => unsubscribe();
  }, []);

  if (user === undefined) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public — no navbar */}
        <Route path="/login"       element={<Login />} />
        <Route path="/register"    element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Admin — has its own full-page topbar */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute user={user} role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Voter pages — with Navbar */}
        <Route path="/*" element={
          <>
            <Navbar user={user} />
            <Routes>
              <Route path="/vote"    element={<ProtectedRoute user={user}><VotingPage /></ProtectedRoute>} />
              <Route path="/success" element={<ProtectedRoute user={user}><VoteSuccess /></ProtectedRoute>} />
              <Route path="/results" element={<ProtectedRoute user={user}><ResultsPage /></ProtectedRoute>} />
              <Route path="*"        element={<Login />} />
            </Routes>
          </>
        } />
      </Routes>
    </Router>
  );
}

export default App;
