import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function AdminHeader({ title, subtitle, action }) {
  const [admin, setAdmin] = useState(() => {
    return (
      JSON.parse(sessionStorage.getItem("admin") || "null")
    );
  });

  useEffect(() => {
    const handleAuthChange = () => {
      setAdmin(
        JSON.parse(sessionStorage.getItem("admin") || "null")
      );
    };
    window.addEventListener("adminAuthChange", handleAuthChange);
    return () => window.removeEventListener("adminAuthChange", handleAuthChange);
  }, []);

  const adminName = admin?.name || "Admin";

  return (
    <header className="admin-header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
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
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "9px 14px",
            borderRadius: "8px",
            background: "#ffffff",
            color: "#2563eb",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: "600",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
            border: "1px solid #e2e8f0",
          }}
          title="Go to main site"
        >
          <i className="fa-solid fa-house"></i> Home
        </Link>
      </div>
    </header>
  );
}

export default AdminHeader;
