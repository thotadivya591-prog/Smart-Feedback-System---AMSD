import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const ManageUsers = () => {
  const token = localStorage.getItem("token");
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [courses, setCourses] = useState([]);
  // ✅ No password field — default is 123456
  const [form, setForm] = useState({ name: "", email: "", role: "student", courseId: "" });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await axios.get(`${API}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }, params,
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await axios.get(`${API}/api/admin/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchCourses();
  }, [search, roleFilter]);

  const handleSubmit = async () => {
    if (!form.name || !form.email)
      return setMessage("❌ Name and Email are required");

    try {
      if (editId) {
        // Edit user
        await axios.put(`${API}/api/admin/user/${editId}`,
          { name: form.name, email: form.email, role: form.role },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage("✅ User updated successfully");
        setEditId(null);
      } else {
        // ✅ Fix: Send default password 123456, no admin role
        await axios.post(`${API}/api/admin/add-user`,
          {
            name: form.name,
            email: form.email,
            password: "123456",   // ✅ default password
            role: form.role,
            courseId: form.role === "faculty" ? form.courseId : null,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage(`✅ User created! Default password is: 123456`);
      }
      setForm({ name: "", email: "", role: "student", courseId: "" });
      fetchUsers();
    } catch (err) {
      setMessage("❌ " + (err.response?.data?.message || "Error occurred"));
    }
  };

  const handleEdit = (user) => {
    setEditId(user._id);
    setForm({ name: user.name, email: user.email, role: user.role, courseId: "" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`${API}/api/admin/user/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("✅ User deleted successfully");
      fetchUsers();
    } catch (err) {
      setMessage("❌ Failed to delete user");
    }
  };

  return (
    <div className="dashboard-layout admin-dashboard">
      <Sidebar role="admin" />
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">Admin Panel</p>
            <h1 className="welcome-name">Manage Users 👥</h1>
          </div>
          <div className="profile">
            <span className="profile-role">Admin</span>
            <div className="avatar">{localStorage.getItem("name")?.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        {message && (
          <div className="message-box" onClick={() => setMessage("")}>
            {message}
          </div>
        )}

        {/* Add / Edit Form */}
        <div className="chart-card" style={{ marginBottom: "24px" }}>
          <h3>{editId ? "✏️ Edit User" : "➕ Add New User"}</h3>

          {/* ✅ Show default password info */}
          {!editId && (
            <div style={{ marginTop: "10px", marginBottom: "14px", padding: "10px 16px",
              background: "rgba(37,99,235,0.1)", borderRadius: "8px",
              border: "1px solid rgba(37,99,235,0.3)", color: "#60a5fa", fontSize: "14px" }}>
              ℹ️ Default password for new users will be: <strong>123456</strong> — they can change it later
            </div>
          )}

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "8px" }}>
            <input className="form-title-input"
              style={{ flex: 1, minWidth: "160px", marginBottom: 0 }}
              placeholder="Full Name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />

            <input className="form-title-input"
              style={{ flex: 1, minWidth: "160px", marginBottom: 0 }}
              placeholder="Email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />

            {/* ✅ Fix: Only Student and Faculty — no Admin option */}
            <select className="question-select" style={{ flex: 1, minWidth: "140px" }}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value, courseId: "" })}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
            </select>

            {/* ✅ Fix: Show course dropdown only when Faculty is selected */}
            {form.role === "faculty" && !editId && (
              <select className="question-select" style={{ flex: 1, minWidth: "180px" }}
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                <option value="">-- Select Course --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.courseName}</option>
                ))}
              </select>
            )}

            <button className="action-btn blue" onClick={handleSubmit}>
              {editId ? "Update User" : "Add User"}
            </button>

            {editId && (
              <button className="action-btn"
                style={{ background: "#475569", color: "#fff", padding: "12px 20px",
                  borderRadius: "10px", border: "none", cursor: "pointer", fontWeight: 600 }}
                onClick={() => {
                  setEditId(null);
                  setForm({ name: "", email: "", role: "student", courseId: "" });
                }}>
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Search & Filter */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
          <input className="form-title-input"
            style={{ flex: 1, maxWidth: "320px", marginBottom: 0 }}
            placeholder="🔍 Search by name..." value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <select className="question-select" style={{ maxWidth: "180px" }}
            value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="faculty">Faculty</option>
          </select>
        </div>

        {/* Users List */}
        <div className="chart-card">
          <h3>👥 All Users ({users.length})</h3>
          <div className="forms-list" style={{ marginTop: "16px" }}>
            {users.length === 0 ? (
              <div className="chart-placeholder">No users found.</div>
            ) : (
              users.map((u) => (
                <div key={u._id} className="form-item">
                  <div>
                    <h4>{u.name}</h4>
                    <p>{u.email}</p>
                  </div>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span className={`badge ${u.role === "admin" ? "blue" : u.role === "faculty" ? "yellow" : "green"}`}>
                      {u.role}
                    </span>
                    {/* ✅ Don't show edit/delete for admin users */}
                    {u.role !== "admin" && (
                      <>
                        <button className="fill-btn" onClick={() => handleEdit(u)}>Edit</button>
                        <button onClick={() => handleDelete(u._id)}
                          style={{ padding: "8px 16px", background: "#ef4444", color: "#fff",
                            border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}>
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ManageUsers;