
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar.jsx";

function AdminLayout() {
  return (
    <div className="admin-dashboard">
      <AdminSidebar />

      <div className="admin-layout-content">
        <Outlet />
      </div>
    </div>
  );
}

export default AdminLayout;
