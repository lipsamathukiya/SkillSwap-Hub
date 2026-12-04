
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function AdminHeader({ title, subtitle, action }) {
  const [admin, setAdmin] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("admin") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleAuthChange = () => {
      try {
        setAdmin(
          JSON.parse(sessionStorage.getItem("admin") || "null")
        );
      } catch {
        setAdmin(null);
      }
    };

    window.addEventListener("adminAuthChange", handleAuthChange);

    return () => {
      window.removeEventListener("adminAuthChange", handleAuthChange);
    };
  }, []);

  const adminName = admin?.name || "Admin";

  return (
    <header className="admin-header">

      {/* HEADER TITLE */}
      <div className="admin-header-title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      {/* HEADER RIGHT SIDE */}
      <div className="admin-header-right">

        {action && (
          <div className="admin-header-action">
            {action}
          </div>
        )}

        {/* ADMIN PROFILE */}
        <div className="admin-header-profile">
          <div className="admin-profile-icon">
            <i className="fa-solid fa-user-shield"></i>
          </div>

          <div className="admin-profile-info">
            <h4>{adminName}</h4>
            <p>Administrator</p>
          </div>
        </div>

        {/* HOME BUTTON */}
        <Link
          to="/"
          className="admin-home-btn"
          title="Go to main site"
        >
          <i className="fa-solid fa-house"></i>
          <span>Home</span>
        </Link>

      </div>
    </header>
  );
}

export default AdminHeader;
