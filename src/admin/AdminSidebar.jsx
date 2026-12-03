
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("admin");
    window.dispatchEvent(new Event("adminAuthChange"));
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const getMenuClass = ({ isActive }) =>
    `admin-menu ${isActive ? "active" : ""}`;

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        type="button"
        className="admin-mobile-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <i
          className={`fa-solid ${
            menuOpen ? "fa-xmark" : "fa-bars"
          }`}
        ></i>
      </button>

      {/* Mobile Overlay */}
      {menuOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={closeMenu}
        ></div>
      )}

      {/* Admin Sidebar */}
      <aside
        className={`admin-sidebar ${menuOpen ? "show" : ""}`}
      >
        <h2>
          <i className="fa-solid fa-graduation-cap"></i>
          {" "}SkillHub
        </h2>

        <p className="admin-label">ADMIN PANEL</p>

        <NavLink
          to="/admin-dashboard"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-chart-line"></i>
          Dashboard
        </NavLink>

        <NavLink
          to="/admin-users"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-users"></i>
          Manage Users
        </NavLink>

        <NavLink
          to="/admin-skills"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-lightbulb"></i>
          Manage Skills
        </NavLink>

        <NavLink
          to="/admin-requests"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-envelope"></i>
          Manage Requests
        </NavLink>

        <NavLink
          to="/admin-courses"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-book"></i>
          Manage Courses
        </NavLink>

        <NavLink
          to="/admin-files"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-folder-open"></i>
          Manage Files
        </NavLink>

        {/* View Website */}
        <Link
          to="/"
          className="admin-menu"
          onClick={closeMenu}
          style={{
            marginTop: "15px",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: "15px",
          }}
        >
          <i className="fa-solid fa-arrow-up-right-from-square"></i>
          View Website
        </Link>

        {/* Logout */}
        <button
          type="button"
          className="admin-menu logout"
          onClick={handleLogout}
        >
          <i className="fa-solid fa-right-from-bracket"></i>
          Logout
        </button>
      </aside>
    </>
  );
}

export default AdminSidebar;
