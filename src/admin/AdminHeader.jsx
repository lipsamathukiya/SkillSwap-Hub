
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function AdminHeader({ title, subtitle, action }) {
  const [admin, setAdmin] = useState(() => {
    return JSON.parse(sessionStorage.getItem("admin") || "null");
  });

  useEffect(() => {
    const handleAuthChange = () => {
      setAdmin(
        JSON.parse(sessionStorage.getItem("admin") || "null")
      );
    };

    window.addEventListener("adminAuthChange", handleAuthChange);

    return () => {
      window.removeEventListener("adminAuthChange", handleAuthChange);
    };
  }, []);

  const adminName = admin?.name || "Admin";

  return (
    <header className="admin-header">
      <div className="admin-header-title">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div className="admin-header-actions">
        {action}

        <div className="admin-header-profile">
          <i className="fa-solid fa-user-shield"></i>

          <div>
            <h4>{adminName}</h4>
            <p>Administrator</p>
          </div>
        </div>

        <Link
          to="/"
          className="admin-home-button"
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
