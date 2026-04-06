import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, ClipboardList, Users, BarChart3, LogOut, PlusSquare } from "lucide-react";
import "../styles/Sidebar.css";

const Sidebar = ({ role }) => {
  const navigate = useNavigate();
  const name = localStorage.getItem("name") || "User";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const menuItems = {
    admin: [
      { name: "Dashboard",    icon: <LayoutDashboard size={18} />, path: "/admin-dashboard" },
      { name: "Manage Users", icon: <Users size={18} />,           path: "/manage-users" },
      { name: "Create Form",  icon: <PlusSquare size={18} />,      path: "/form-builder" },
      { name: "Reports",      icon: <BarChart3 size={18} />,       path: "/admin-reports" },
    ],
    faculty: [
      { name: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/faculty-dashboard" },
      { name: "Analytics", icon: <BarChart3 size={18} />,       path: "/faculty-analytics" },
    ],
    student: [
      { name: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/student-dashboard" },
      { name: "My Forms",  icon: <ClipboardList size={18} />,   path: "/student-dashboard" },
    ],
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">🎓 Smart Feedback</div>
      <div className="navbar-links">
        {menuItems[role]?.map((item, index) => (
          <NavLink key={index} to={item.path}
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>
      <div className="navbar-right">
        <div className="nav-avatar">{name.charAt(0).toUpperCase()}</div>
        <span className="nav-name">{name}</span>
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Sidebar;