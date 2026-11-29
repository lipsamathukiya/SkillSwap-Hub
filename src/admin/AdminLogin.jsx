import { Navigate } from "react-router-dom";

// Unified single login requirement: redirect to common /login
function AdminLogin() {
  return <Navigate to="/login" replace />;
}

export default AdminLogin;
