import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";
import { motion } from "framer-motion";
import { ClipboardList, CheckCircle, TrendingUp } from "lucide-react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const FacultyDashboard = () => {
  const name = localStorage.getItem("name") || "Faculty";
  const token = localStorage.getItem("token");
  const [stats, setStats] = useState({ totalCourses: 0, totalForms: 0, totalResponses: 0 });
  const [responses, setResponses] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, responsesRes] = await Promise.all([
          axios.get(`${API}/api/faculty/stats`,     { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API}/api/faculty/responses`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setStats(statsRes.data);
        setResponses(responsesRes.data);
      } catch (error) {
        console.error("Error:", error);
      }
    };
    fetchData();
  }, [token]);

  const statCards = [
    { title: "My Courses",          value: stats.totalCourses,   icon: <ClipboardList size={28} />, color: "#2563eb" },
    { title: "Feedback Responses",  value: stats.totalResponses, icon: <CheckCircle size={28} />,   color: "#16a34a" },
    { title: "Active Forms",        value: stats.totalForms,     icon: <TrendingUp size={28} />,    color: "#7c3aed" },
  ];

  return (
    <div className="dashboard-layout faculty-dashboard">
      <Sidebar role="faculty" />
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">Welcome back,</p>
            <h1 className="welcome-name">{name} 👋</h1>
          </div>
          <div className="profile">
            <span className="profile-role">Faculty</span>
            <div className="avatar">{name.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-title">
          <h2>Faculty Dashboard</h2>
          <p>View your courses and student feedback</p>
        </div>

        <section className="stats-grid">
          {statCards.map((stat, index) => (
            <motion.div key={index} className="stat-card"
              whileHover={{ scale: 1.03 }} transition={{ type: "spring", stiffness: 200 }}>
              <div className="stat-icon" style={{ background: stat.color }}>{stat.icon}</div>
              <div><h3>{stat.value}</h3><p>{stat.title}</p></div>
            </motion.div>
          ))}
        </section>

        <section className="chart-section">
          <div className="chart-card">
            <h3>📝 Recent Feedback Responses</h3>
            {responses.length === 0 ? (
              <div className="chart-placeholder"><p>No feedback responses yet.</p></div>
            ) : (
              <div className="forms-list">
                {responses.slice(0, 5).map((r, index) => (
                  <div key={index} className="form-item">
                    <div>
                      <h4>{r.form?.title || "Unknown Form"}</h4>
                      <p>{r.isAnonymous ? "🔒 Anonymous" : r.student?.name || "Unknown"}</p>
                    </div>
                    <span className="badge green">✅ Submitted</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default FacultyDashboard;