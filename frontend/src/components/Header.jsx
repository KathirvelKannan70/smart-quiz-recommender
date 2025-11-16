// src/components/Header.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  function handleLogout() {
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <h1
          className="text-xl font-bold text-primary cursor-pointer"
          onClick={() => navigate(user ? `/dashboard/${user.user_id}` : "/")}
        >
          Smart Quiz Recommender System
        </h1>
        <div className="space-x-4">
          {user ? (
            <>
              <Link
                to={`/dashboard/${user.user_id}`}
                className="text-gray-700 hover:text-primary"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-700 hover:text-red-500"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-primary">
                Login
              </Link>
              <Link to="/" className="text-gray-700 hover:text-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
