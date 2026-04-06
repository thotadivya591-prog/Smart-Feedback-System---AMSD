import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "", role: "student" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { email, password, role } = formData;

  // ✅ Fix: Clear everything when login page loads
  useEffect(() => {
    localStorage.clear();
    setFormData({ email: "", password: "", role: "student" });
    setShowPassword(false);
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/auth/login`, { email, password, role });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("name", res.data.name);
      localStorage.setItem("id", res.data.id);

      if (res.data.role === "admin") navigate("/admin-dashboard");
      else if (res.data.role === "faculty") navigate("/faculty-dashboard");
      else navigate("/student-dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left"></div>
      <div className="login-right">
        <div className="login-box">
          <div className="login-logo">🎓</div>
          <h2>Welcome to Smart<br />Feedback System</h2>
          <p className="subtitle">Enter your credentials to continue</p>

          {/* ✅ Fix: autoComplete off on form */}
          <form onSubmit={handleSubmit} autoComplete="off">

            <div className="input-group">
              <label>Email Address</label>
              {/* ✅ Fix: autoComplete new-password prevents browser autofill */}
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={email}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="password-wrapper">
                {/* ✅ Fix: autoComplete new-password prevents browser autofill */}
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <span
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </span>
              </div>
            </div>

            <div className="input-group">
              <label>Role</label>
              <select name="role" value={role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading
                ? "Signing in..."
                : `Sign in as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
            </button>

          </form>

          <p className="footer-text">© 2025 Smart Feedback System. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;