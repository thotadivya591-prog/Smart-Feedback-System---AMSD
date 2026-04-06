import React, { useRef, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
const COLORS = ["#2563eb", "#7c3aed", "#16a34a", "#d97706", "#dc2626"];

const AdminReports = () => {
  const reportRef = useRef();
  const token = localStorage.getItem("token");
  const [stats, setStats] = useState(null);
  const [responses, setResponses] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, responsesRes] = await Promise.all([
          axios.get(`${API}/api/admin/stats`,     { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API}/api/admin/responses`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setStats(statsRes.data);
        setResponses(responsesRes.data);
      } catch (err) {
        console.error("Failed to load report data:", err);
      }
    };
    fetchData();
  }, [token]);

  const ratingDist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  responses.forEach((r) => {
    r.answers?.forEach((a) => {
      const val = parseInt(a.answer);
      if (!isNaN(val) && val >= 1 && val <= 5) ratingDist[val]++;
    });
  });
  const barData = Object.entries(ratingDist).map(([rating, count]) => ({ rating: `★ ${rating}`, count }));
  const pieData = [
    { name: "Excellent (5)", value: ratingDist[5] },
    { name: "Good (4)",      value: ratingDist[4] },
    { name: "Average (3)",   value: ratingDist[3] },
    { name: "Poor (1-2)",    value: ratingDist[1] + ratingDist[2] },
  ];

  const downloadPDF = async () => {
    const canvas = await html2canvas(reportRef.current);
    const data = canvas.toDataURL("image/png");
    const pdf = new jsPDF();
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(data, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("Feedback_Report.pdf");
  };

  return (
    <div className="dashboard-layout admin-dashboard">
      <Sidebar role="admin" />
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">Admin Panel</p>
            <h1 className="welcome-name">Reports & Analytics 📊</h1>
          </div>
        </header>

        <div ref={reportRef}>
          {/* Summary Stats */}
          <div className="chart-card" style={{ marginBottom: "24px" }}>
            <h3>📋 Semester Feedback Summary</h3>
            {stats ? (
              <div className="stats-grid" style={{ marginTop: "16px" }}>
                {[
                  { label: "Total Students",  value: stats.totalStudents },
                  { label: "Total Faculty",   value: stats.totalFaculty },
                  { label: "Total Courses",   value: stats.totalCourses },
                  { label: "Active Forms",    value: stats.totalForms },
                  { label: "Total Responses", value: stats.totalResponses },
                  { label: "Average Rating",  value: `${stats.averageRating} / 5` },
                ].map((item, i) => (
                  <div key={i} className="stat-card" style={{ cursor: "default" }}>
                    <div>
                      <h3>{item.value}</h3>
                      <p>{item.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="chart-placeholder">Loading stats...</div>
            )}
          </div>

          {/* Bar Chart */}
          <div className="chart-card" style={{ height: "320px", marginBottom: "24px" }}>
            <h3>⭐ Rating Distribution</h3>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={barData}>
                <XAxis dataKey="rating" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: "#1e293b", border: "none", color: "#fff" }} />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="chart-card" style={{ height: "320px" }}>
            <h3>🥧 Overall Performance</h3>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie data={pieData} dataKey="value" outerRadius={110} label>
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip contentStyle={{ background: "#1e293b", border: "none", color: "#fff" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <button onClick={downloadPDF} className="submit-feedback-btn" style={{ maxWidth: "260px", marginTop: "24px" }}>
          📄 Download PDF Report
        </button>
      </main>
    </div>
  );
};

export default AdminReports;