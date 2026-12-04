
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close mobile menu
  const closeMenu = () => {
    setMenuOpen(false);
  };

  // Logout Admin
  const handleLogout = () => {
    sessionStorage.removeItem("admin");

    window.dispatchEvent(new Event("adminAuthChange"));

    setMenuOpen(false);

    navigate("/login", { replace: true });
  };

  // Active menu class
  const getMenuClass = ({ isActive }) =>
    `admin-menu ${isActive ? "active" : ""}`;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        type="button"
        className="admin-mobile-toggle"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
        aria-expanded={menuOpen}
      >
        <i
          className={`fa-solid ${
            menuOpen ? "fa-xmark" : "fa-bars"
          }`}
        ></i>
      </button>

      {/* Background Overlay */}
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
        {/* Sidebar Logo */}
        <h2>
          <i className="fa-solid fa-graduation-cap"></i>
          SkillHub
        </h2>

        <p className="admin-label">ADMIN PANEL</p>

        {/* Dashboard */}
        <NavLink
          to="/admin-dashboard"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-chart-line"></i>
          <span>Dashboard</span>
        </NavLink>

        {/* Manage Users */}
        <NavLink
          to="/admin-users"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-users"></i>
          <span>Manage Users</span>
        </NavLink>

        {/* Manage Skills */}
        <NavLink
          to="/admin-skills"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-lightbulb"></i>
          <span>Manage Skills</span>
        </NavLink>

        {/* Manage Requests */}
        <NavLink
          to="/admin-requests"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-envelope"></i>
          <span>Manage Requests</span>
        </NavLink>

        {/* Manage Courses */}
        <NavLink
          to="/admin-courses"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-book"></i>
          <span>Manage Courses</span>
        </NavLink>

        {/* Manage Files */}
        <NavLink
          to="/admin-files"
          className={getMenuClass}
          onClick={closeMenu}
        >
          <i className="fa-solid fa-folder-open"></i>
          <span>Manage Files</span>
        </NavLink>

        {/* View Website */}
        <Link
          to="/"
          className="admin-menu admin-view-website"
          onClick={closeMenu}
        >
          <i className="fa-solid fa-arrow-up-right-from-square"></i>
          <span>View Website</span>
        </Link>

        {/* Logout */}
        <button
          type="button"
          className="admin-menu logout"
          onClick={handleLogout}
        >
          <i className="fa-solid fa-right-from-bracket"></i>
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}

export default AdminSidebar;
