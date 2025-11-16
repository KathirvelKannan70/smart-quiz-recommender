import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function Home() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Safe redirect if already logged in
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      navigate(`/dashboard/${user.user_id}`);
    }
  }, [navigate]);

  async function handleRegister() {
    if (!name || !email || !password) {
      alert("Please fill all fields");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(`${API}/api/register`, {
        name,
        email,
        password,
      });
      localStorage.setItem("user", JSON.stringify(res.data));
      navigate(`/dashboard/${res.data.user_id}`);
    } catch (err) {
      alert(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-indigo-50 to-teal-50">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-4 text-center text-primary">
          Smart Quiz Recommender
        </h1>
        <p className="text-sm text-gray-500 mb-6 text-center">
          Personalize your learning with an RL-powered quiz system
        </p>

        <input
          className="w-full mb-3 p-3 border rounded"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="w-full mb-3 p-3 border rounded"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full mb-4 p-3 border rounded"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleRegister}
          disabled={loading}
          className="w-full bg-primary text-white py-3 rounded hover:bg-indigo-700"
        >
          {loading ? "Creating Account..." : "Register & Start"}
        </button>

        <p className="text-sm text-gray-500 mt-4 text-center">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-primary font-semibold hover:underline"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
