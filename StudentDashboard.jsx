import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";
import { motion } from "framer-motion";
import { ClipboardList, CheckCircle, Clock } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const StudentDashboard = () => {
  const name = localStorage.getItem("name") || "Student";
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [stats, setStats] = useState({ assignedForms: 0, submittedForms: 0, pendingForms: 0 });
  const [forms, setForms] = useState([]);
  const [submittedIds, setSubmittedIds] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, formsRes, submittedRes] = await Promise.all([
          axios.get(`${API}/api/student/stats`,     { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API}/api/student/forms`,     { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API}/api/student/submitted`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setStats(statsRes.data);
        setForms(formsRes.data);
        setSubmittedIds(submittedRes.data.map((r) => r.form?._id || r.form));
      } catch (error) {
        console.error("Error:", error);
      }
    };
    fetchData();
  }, [token]);

  const statCards = [
    { title: "Assigned Forms", value: stats.assignedForms, icon: <ClipboardList size={28} />, color: "#2563eb" },
    { title: "Submitted",      value: stats.submittedForms, icon: <CheckCircle size={28} />,  color: "#16a34a" },
    { title: "Pending",        value: stats.pendingForms,   icon: <Clock size={28} />,        color: "#d97706" },
  ];

  return (
    <div className="dashboard-layout student-dashboard">
      <Sidebar role="student" />
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">Welcome back,</p>
            <h1 className="welcome-name">{name} 👋</h1>
          </div>
          <div className="profile">
            <span className="profile-role">Student</span>
            <div className="avatar">{name.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-title">
          <h2>Student Dashboard</h2>
          <p>Track your feedback forms and submissions</p>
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
            <h3>📋 Assigned Feedback Forms</h3>
            {forms.length === 0 ? (
              <div className="chart-placeholder"><p>No forms assigned yet.</p></div>
            ) : (
              <div className="forms-list">
                {forms.map((form) => (
                  <div key={form._id} className="form-item">
                    <div>
                      <h4>{form.title}</h4>
                      {/* ✅ Show course name + faculty name */}
                      <p>
                        📚 {form.course?.courseName || "No Course"}
                        {form.course?.faculty?.name && (
                          <span> &nbsp;|&nbsp; 👩‍🏫 {form.course.faculty.name}</span>
                        )}
                        {form.deadline && (
                          <span> &nbsp;|&nbsp; 📅 {new Date(form.deadline).toLocaleDateString()}</span>
                        )}
                      </p>
                    </div>
                    {submittedIds.includes(form._id) ? (
                      <span className="badge green">✅ Submitted</span>
                    ) : (
                      <button className="fill-btn"
                        onClick={() => navigate(`/submit-feedback/${form._id}`)}>
                        Fill Form
                      </button>
                    )}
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

export default StudentDashboard;