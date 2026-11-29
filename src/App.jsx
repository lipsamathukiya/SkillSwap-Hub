import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
  Outlet,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

import Home from "./pages/Home.jsx";
import Explore from "./pages/Explore.jsx";
import SkillDetails from "./pages/SkillDetails.jsx";
import AddSkill from "./pages/AddSkill.jsx";
import Profile from "./pages/Profile.jsx";
import MyRequests from "./pages/MyRequests.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

import AdminLayout from "./admin/AdminLayout.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import ManageUsers from "./admin/ManageUsers.jsx";
import ManageSkills from "./admin/ManageSkills.jsx";
import ManageRequests from "./admin/ManageRequests.jsx";
import ManageCourses from "./admin/ManageCourses.jsx";
import ManageFiles from "./admin/ManageFiles.jsx";

// PROTECTED CLIENT ROUTES (Authenticated users only)
function ProtectedRoute() {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

// PROTECTED ADMIN ROUTES (Only users with role === 'admin')
function AdminProtectedRoute() {
  const admin = JSON.parse(sessionStorage.getItem("admin") || "null");

  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  if (admin.role !== "admin") {
    alert("Access Denied: Only administrators can access this area.");
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function AppContent() {
  const location = useLocation();

  const hideLayout =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/admin-login" ||
    location.pathname.startsWith("/admin");

  return (
    <>
      {!hideLayout && <Navbar />}

      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/skill-details" element={<SkillDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* REDIRECT LEGACY ADMIN LOGIN TO COMMON LOGIN */}
        <Route path="/admin-login" element={<Navigate to="/login" replace />} />

        {/* PROTECTED CLIENT ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route path="/add-skill" element={<AddSkill />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/requests" element={<MyRequests />} />
        </Route>

        {/* PROTECTED ADMIN ROUTES WITH PERSISTENT ADMIN LAYOUT */}
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin-users" element={<ManageUsers />} />
            <Route path="/admin-skills" element={<ManageSkills />} />
            <Route path="/admin-requests" element={<ManageRequests />} />
            <Route path="/admin-courses" element={<ManageCourses />} />
            <Route path="/admin-files" element={<ManageFiles />} />
          </Route>
        </Route>

        {/* CATCH ALL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!hideLayout && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
