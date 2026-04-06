import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
const COLORS = ["#6366f1", "#8b5cf6", "#2563eb", "#ef4444"];

const FacultyAnalytics = () => {
  const token = localStorage.getItem("token");
  const [data, setData] = useState({ barData: [], pieData: [], averageRating: 0, totalResponses: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get(`${API}/api/faculty/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch (err) {
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [token]);

  return (
    <div className="dashboard-layout faculty-dashboard">
      <Sidebar role="faculty" />
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">Faculty Panel</p>
            <h1 className="welcome-name">My Analytics 📈</h1>
          </div>
          <div className="profile">
            <span className="profile-role">⭐ Avg: {data.averageRating} / 5</span>
            <span className="profile-role" style={{ marginLeft: "12px" }}>
              📊 {data.totalResponses} Responses
            </span>
          </div>
        </header>

        {loading ? (
          <div className="chart-placeholder">Loading analytics...</div>
        ) : data.totalResponses === 0 ? (
          <div className="chart-placeholder">No feedback received yet.</div>
        ) : (
          <>
            <div className="chart-card" style={{ height: "350px", marginBottom: "30px" }}>
              <h3>⭐ Rating Distribution</h3>
              <ResponsiveContainer width="100%" height="88%">
                <BarChart data={data.barData}>
                  <XAxis dataKey="rating" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: "#1e293b", border: "none", color: "#fff" }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card" style={{ height: "350px" }}>
              <h3>🥧 Overall Performance</h3>
              <ResponsiveContainer width="100%" height="88%">
                <PieChart>
                  <Pie data={data.pieData} dataKey="value" outerRadius={120} label>
                    {data.pieData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip contentStyle={{ background: "#1e293b", border: "none", color: "#fff" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default FacultyAnalytics;