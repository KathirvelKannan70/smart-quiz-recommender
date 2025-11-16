import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function Dashboard() {
  const { userId } = useParams();
  const [stats, setStats] = useState([]);

  useEffect(() => {
    axios.get(`${API}/api/dashboard/${userId}`).then((res) => {
      setStats(res.data.stats || []);
    });
  }, [userId]);

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-2xl shadow">
        <h1 className="text-2xl font-bold mb-6 text-primary">
          Dashboard — Your Learning Analytics
        </h1>

        {stats.length === 0 ? (
          <p className="text-gray-500">No quiz data yet.</p>
        ) : (
          <>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats}>
                  <XAxis dataKey="topic" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#4f46e5" name="Accuracy (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {stats.map((s) => (
                <div key={s.topic} className="p-4 border rounded-lg hover:shadow">
                  <h3 className="font-semibold text-primary">{s.topic}</h3>
                  <p>Attempts: {s.attempts}</p>
                  <p>Accuracy: {s.accuracy}%</p>
                  <p>Avg Reward: {s.avg_reward}</p>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="mt-6 text-center">
          <Link
            to={`/quiz/${userId}`}
            className="inline-block bg-primary text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Take Quiz
          </Link>
        </div>
      </div>
    </div>
  );
}
