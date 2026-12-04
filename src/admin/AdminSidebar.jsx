
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("admin");
    window.dispatchEvent(new Event("adminAuthChange"));
    navigate("/login", { replace: true });
  };

  const getMenuClass = ({ isActive }) =>
    `admin-menu ${isActive ? "active" : ""}`;

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <>
      <button
        type="button"
        className="admin-mobile-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle admin sidebar"
      >
        <i className={`fa-solid ${sidebarOpen ? "fa-xmark" : "fa-bars"}`}></i>
      </button>

      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={closeSidebar}
        ></div>
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <h2>
          <i className="fa-solid fa-graduation-cap"></i> SkillHub
        </h2>

        <p className="admin-label">ADMIN PANEL</p>

        <NavLink
          to="/admin-dashboard"
          className={getMenuClass}
          onClick={closeSidebar}
        >
          <i className="fa-solid fa-chart-line"></i> Dashboard
        </NavLink>

        <NavLink
          to="/admin-users"
          className={getMenuClass}
          onClick={closeSidebar}
        >
          <i className="fa-solid fa-users"></i> Manage Users
        </NavLink>

        <NavLink
          to="/admin-skills"
          className={getMenuClass}
          onClick={closeSidebar}
        >
          <i className="fa-solid fa-lightbulb"></i> Manage Skills
        </NavLink>

        <NavLink
          to="/admin-requests"
          className={getMenuClass}
          onClick={closeSidebar}
        >
          <i className="fa-solid fa-envelope"></i> Manage Requests
        </NavLink>

        <NavLink
          to="/admin-courses"
          className={getMenuClass}
          onClick={closeSidebar}
        >
          <i className="fa-solid fa-book"></i> Manage Courses
        </NavLink>

        <NavLink
          to="/admin-files"
          className={getMenuClass}
          onClick={closeSidebar}
        >
          <i className="fa-solid fa-folder-open"></i> Manage Files
        </NavLink>

        <Link
          to="/"
          className="admin-menu"
          onClick={closeSidebar}
          style={{
            marginTop: "15px",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            paddingTop: "15px",
          }}
        >
          <i className="fa-solid fa-arrow-up-right-from-square"></i> View Website
        </Link>

        <button
          type="button"
          className="admin-menu logout"
          onClick={handleLogout}
        >
          <i className="fa-solid fa-right-from-bracket"></i> Logout
        </button>
      </aside>
    </>
  );
}

export default AdminSidebar;
