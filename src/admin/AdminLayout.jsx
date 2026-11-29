import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar.jsx";

function AdminLayout() {
  return (
    <div className="admin-dashboard">
      <AdminSidebar />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Outlet />
      </div>
    </div>
  );
}

export default AdminLayout;
