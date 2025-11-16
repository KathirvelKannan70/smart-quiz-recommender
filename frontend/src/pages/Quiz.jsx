import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast"; // ✅ import toast

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function Quiz() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [q, setQ] = useState(null);
  const [start, setStart] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadQuestion() {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/start_quiz`, { user_id: userId });
      setQ(res.data);
      setStart(Date.now());
    } catch {
      toast.error("No more questions available!");
    } finally {
      setLoading(false);
    }
  }

  async function submit(selected) {
    const time_taken = (Date.now() - start) / 1000;
    const res = await axios.post(`${API}/api/submit_answer`, {
      user_id: userId,
      qno: q.qno,
      selected,
      time_taken,
    });

    // ✅ show feedback with toast instead of alert
    if (selected === "SKIP") {
      toast("⏭️ Question skipped (-2 points)", { icon: "⚠️" });
    } else if (res.data.correct) {
      toast.success(`✅ Correct! Reward: ${res.data.reward}`);
    } else {
      toast.error(`❌ Wrong! Reward: ${res.data.reward}`);
    }

    // Load next or finish
    if (res.data.next_question) {
      setTimeout(() => {
        setQ(res.data.next_question);
        setStart(Date.now());
      }, 1000);
    } else {
      toast("🎯 Quiz finished!", { icon: "🏁" });
      setTimeout(() => navigate(`/dashboard/${userId}`), 1200);
    }
  }

  useEffect(() => {
    loadQuestion();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!q) return null;

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-indigo-100 to-teal-100 p-4">
      <div className="max-w-2xl w-full bg-white p-8 rounded-2xl shadow">
        <h2 className="text-xl font-bold mb-2 text-primary">
          Topic: {q.topic} | Difficulty: {q.difficulty}
        </h2>
        <p className="mb-6">{q.question}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.entries(q.options).map(([k, v]) => (
            <button
              key={k}
              onClick={() => submit(k)}
              className="p-4 border rounded hover:bg-indigo-50 hover:border-indigo-400 transition"
            >
              <strong>{k}:</strong> {v}
            </button>
          ))}
        </div>

        <div className="mt-6 flex justify-between items-center">
          <button
            onClick={() => submit("SKIP")}
            className="text-red-500 hover:underline text-sm"
          >
            Skip Question
          </button>
          <button
            onClick={() => navigate(`/dashboard/${userId}`)}
            className="text-sm text-gray-500 hover:text-primary"
          >
            End Quiz & View Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
