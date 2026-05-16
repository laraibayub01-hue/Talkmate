// src/App.jsx
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./login";          // Your Login/Signup component
import Dashboard from "./Dashboard";  // Your Dashboard component

function App() {
  // ✅ Track authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <Router>
      <Routes>
        {/* --- Default route "/" --- */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" /> // Already logged in → dashboard
            ) : (
              <Login setIsAuthenticated={setIsAuthenticated} /> // Not logged in → login/signup
            )
          }
        />

        {/* --- Dashboard route (protected) --- */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <Dashboard setIsAuthenticated={setIsAuthenticated} />
            ) : (
              <Navigate to="/" /> // Not logged in → redirect to login
            )
          }
        />

        {/* --- Any unknown route → redirect to login --- */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
  
}

export default App;