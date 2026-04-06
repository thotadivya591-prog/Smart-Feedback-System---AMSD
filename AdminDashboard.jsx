import React, { useEffect, useState, useRef } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ClipboardList, TrendingUp, Star, BookOpen, Bell, X } from "lucide-react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0, totalFaculty: 0, totalForms: 0,
    totalResponses: 0, totalCourses: 0, averageRating: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const name = localStorage.getItem("name") || "Admin";
  const token = localStorage.getItem("token");
  const notifRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, notifRes] = await Promise.all([
          axios.get(`${API}/api/admin/stats`,
            { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API}/api/admin/notifications`,
            { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setStats(statsRes.data);
        setNotifications(notifRes.data.notifications);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const statCards = [
    { title: "Total Students",  value: stats.totalStudents,          icon: <Users size={28} />,         color: "#2563eb" },
    { title: "Total Faculty",   value: stats.totalFaculty,           icon: <Users size={28} />,         color: "#7c3aed" },
    { title: "Total Courses",   value: stats.totalCourses,           icon: <BookOpen size={28} />,      color: "#0891b2" },
    { title: "Active Forms",    value: stats.totalForms,             icon: <ClipboardList size={28} />, color: "#16a34a" },
    { title: "Total Responses", value: stats.totalResponses,         icon: <TrendingUp size={28} />,    color: "#d97706" },
    { title: "Average Rating",  value: `${stats.averageRating} / 5`, icon: <Star size={28} />,          color: "#dc2626" },
  ];

  return (
    <div className="dashboard-layout admin-dashboard">
      <Sidebar role="admin" />
      <main className="main-content">

        {/* ===== Topbar ===== */}
        <header className="topbar">
          <div>
            <p className="welcome-text">Welcome back,</p>
            <h1 className="welcome-name">{name} 👋</h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>

            {/* ===== Notification Bell ===== */}
            <div ref={notifRef} style={{ position: "relative" }}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                style={{
                  position: "relative",
                  background: notifications.length > 0
                    ? "rgba(239,68,68,0.1)"
                    : "rgba(255,255,255,0.06)",
                  border: notifications.length > 0
                    ? "1px solid rgba(239,68,68,0.3)"
                    : "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  padding: "10px 16px",
                  cursor: "pointer",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "14px",
                  fontWeight: 600,
                  transition: "0.3s",
                }}>
                <Bell size={20} color={notifications.length > 0 ? "#fbbf24" : "#94a3b8"} />
                {notifications.length > 0 ? (
                  <span style={{ color: "#fbbf24" }}>
                    {notifications.length} Alert{notifications.length > 1 ? "s" : ""}
                  </span>
                ) : (
                  <span style={{ color: "orange" }}>No Alerts</span>
                )}

                {/* ===== Red Dot Badge ===== */}
                {notifications.length > 0 && (
                  <span style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    width: "20px",
                    height: "20px",
                    background: "#ef4444",
                    borderRadius: "50%",
                    fontSize: "11px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    border: "2px solid #0f172a",
                  }}>
                    {notifications.length}
                  </span>
                )}
              </button>

              {/* ✅ Dark Overlay */}
              {showNotifications && (
                <div
                  onClick={() => setShowNotifications(false)}
                  style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(0,0,0,0.55)",
                    zIndex: 99998,
                  }}
                />
              )}

              {/* ===== Notification Dropdown ===== */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      position: "fixed",
                      right: "20px",
                      top: "75px",
                      width: "370px",
                      background: "#1e293b",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "16px",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
                      zIndex: 99999,
                      overflow: "hidden",
                    }}>

                    {/* ===== Dropdown Header ===== */}
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "16px 20px",
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                      background: "rgba(255,255,255,0.03)",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Bell size={18} color="#fbbf24" />
                        <span style={{ fontWeight: 700, fontSize: "15px", color: "#0974e0" }}>
                          Notifications
                        </span>
                        {notifications.length > 0 && (
                          <span style={{
                            background: "#ef4444",
                            color: "#fff",
                            borderRadius: "50%",
                            width: "22px",
                            height: "22px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}>
                            {notifications.length}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => setShowNotifications(false)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#64748b",
                          display: "flex",
                          alignItems: "center",
                        }}>
                        <X size={18} />
                      </button>
                    </div>

                    {/* ===== Notification List ===== */}
                    <div style={{ maxHeight: "420px", overflowY: "auto" }}>
                      {notifications.length === 0 ? (
                        <div style={{
                          padding: "32px 20px",
                          textAlign: "center",
                          color: "#475569",
                          fontSize: "14px",
                        }}>
                          <div style={{ fontSize: "36px", marginBottom: "10px" }}>✅</div>
                          <p style={{ fontWeight: 600, color: "#64748b" }}>All Good!</p>
                          <p style={{ marginTop: "4px", fontSize: "13px" }}>
                            All faculty ratings are above 3.0
                          </p>
                        </div>
                      ) : (
                        notifications.map((notif, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            style={{
                              padding: "18px 20px",
                              borderBottom: "1px solid rgba(255,255,255,0.05)",
                              background: "rgba(239,68,68,0.03)",
                              transition: "0.2s",
                            }}
                            onMouseEnter={(e) =>
                              e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
                            onMouseLeave={(e) =>
                              e.currentTarget.style.background = "rgba(239,68,68,0.03)"}
                          >
                            {/* Faculty Name */}
                            <div style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                              marginBottom: "6px",
                            }}>
                              <span style={{ fontSize: "20px" }}>⚠️</span>
                              <span style={{
                                fontWeight: 700,
                                fontSize: "16px",
                                color: "#f1f5f9",
                              }}>
                                {notif.facultyName}
                              </span>
                            </div>

                            {/* Email */}
                            <p style={{
                              fontSize: "13px",
                              color: "#64748b",
                              marginBottom: "12px",
                            }}>
                              📧 {notif.facultyEmail}
                            </p>

                            {/* Course Names */}
                            <div style={{ marginBottom: "12px" }}>
                              <p style={{
                                fontSize: "13px",
                                color: "#94a3b8",
                                marginBottom: "8px",
                                fontWeight: 600,
                              }}>
                                📚 Courses:
                              </p>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                {notif.courses && notif.courses.length > 0 ? (
                                  notif.courses.map((course, i) => (
                                    <span key={i} style={{
                                      background: "rgba(37,99,235,0.15)",
                                      color: "#60a5fa",
                                      border: "1px solid rgba(37,99,235,0.3)",
                                      borderRadius: "20px",
                                      padding: "4px 12px",
                                      fontSize: "13px",
                                      fontWeight: 500,
                                    }}>
                                      {course}
                                    </span>
                                  ))
                                ) : (
                                  <span style={{ fontSize: "13px", color: "#475569" }}>
                                    No courses assigned
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Rating + Responses */}
                            <div style={{
                              display: "flex",
                              gap: "10px",
                              alignItems: "center",
                              marginBottom: "12px",
                              flexWrap: "wrap",
                            }}>
                              <span style={{
                                background: "rgba(239,68,68,0.2)",
                                color: "#f87171",
                                border: "1px solid rgba(239,68,68,0.3)",
                                borderRadius: "20px",
                                padding: "5px 14px",
                                fontSize: "13px",
                                fontWeight: 700,
                              }}>
                                ⭐ {notif.avgRating} / 5
                              </span>
                              <span style={{
                                background: "rgba(255,255,255,0.06)",
                                color: "#94a3b8",
                                borderRadius: "20px",
                                padding: "5px 14px",
                                fontSize: "13px",
                              }}>
                                📝 {notif.totalResponses} response{notif.totalResponses > 1 ? "s" : ""}
                              </span>
                            </div>

                            {/* Full Message */}
                            <p style={{
                              fontSize: "13px",
                              color: "#fbbf24",
                              background: "rgba(251,191,36,0.08)",
                              padding: "12px 14px",
                              borderRadius: "10px",
                              border: "1px solid rgba(251,191,36,0.15)",
                              lineHeight: "1.7",
                            }}>
                              👩‍🏫 <strong>{notif.facultyName}</strong> received an average rating of{" "}
                              <strong>{notif.avgRating}/5</strong> in{" "}
                              <strong>{notif.courses?.join(", ") || "their courses"}</strong> from{" "}
                              <strong>{notif.totalResponses}</strong> student response{notif.totalResponses > 1 ? "s" : ""}.
                            </p>

                          </motion.div>
                        ))
                      )}
                    </div>

                    {/* ===== Dropdown Footer ===== */}
                    {notifications.length > 0 && (
                      <div style={{
                        padding: "12px 20px",
                        borderTop: "1px solid rgba(255,255,255,0.08)",
                        background: "rgba(255,255,255,0.02)",
                        textAlign: "center",
                      }}>
                        <p style={{ fontSize: "13px", color: "#475569" }}>
                          ⚠️ {notifications.length} faculty member{notifications.length > 1 ? "s" : ""} need{notifications.length === 1 ? "s" : ""} attention
                        </p>
                      </div>
                    )}

                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ===== Profile ===== */}
            <div className="profile">
              <span className="profile-role">Admin</span>
              <div className="avatar">{name.charAt(0).toUpperCase()}</div>
            </div>

          </div>
        </header>

        {/* ===== Alert Banner ===== */}
        {notifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.25)",
              borderRadius: "12px",
              padding: "14px 20px",
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              color: "#fca5a5",
              fontSize: "14px",
              fontWeight: 500,
            }}>
            <Bell size={18} color="#ef4444" />
            ⚠️ <strong>{notifications.length}</strong> faculty member{notifications.length > 1 ? "s have" : " has"} an average rating below 3.0 — click the 🔔 bell icon to view details.
          </motion.div>
        )}

        {/* ===== Page Title ===== */}
        <div className="page-title">
          <h2>Admin Dashboard</h2>
          <p>Manage your entire feedback system from here</p>
        </div>

        {/* ===== Stats Grid ===== */}
        <section className="stats-grid">
          {statCards.map((stat, index) => (
            <motion.div
              key={index}
              className="stat-card"
              whileHover={{ scale: 1.03 }}
              transition={{ type: "spring", stiffness: 200 }}>
              <div className="stat-icon" style={{ background: stat.color }}>
                {stat.icon}
              </div>
              <div>
                <h3>{stat.value}</h3>
                <p>{stat.title}</p>
              </div>
            </motion.div>
          ))}
        </section>

        {/* ===== Quick Actions ===== */}
        <section className="chart-section">
          <div className="chart-card">
            <h3>⚡ Quick Actions</h3>
            <div className="quick-actions">
              <a href="/form-builder"  className="action-btn blue">➕ Create Form</a>
              <a href="/manage-users"  className="action-btn purple">👥 Manage Users</a>
              <a href="/admin-reports" className="action-btn green">📊 View Reports</a>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
};

export default AdminDashboard;