// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Quiz from "./pages/Quiz";
import Dashboard from "./pages/Dashboard";
import Header from "./components/Header";
import { Toaster } from "react-hot-toast";


export default function App() {
  const user = JSON.parse(localStorage.getItem("user"));
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />              {/* Register */}
        <Route path="/login" element={<Login />} />        {/* Login */}
        <Route path="/quiz/:userId" element={<Quiz />} />
        <Route path="/dashboard/:userId" element={<Dashboard />} />
        <Route
          path="/dashboard"
          element={
            user ? (
              <Navigate to={`/dashboard/${user.user_id}`} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
