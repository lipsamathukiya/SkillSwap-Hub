
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminHeader from "./AdminHeader.jsx";

const API = "https://skillswap-hub-8sp1.onrender.com";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filesCount, setFilesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [admin] = useState(() => {
    return JSON.parse(
      sessionStorage.getItem("admin") || "null"
    );
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (!admin || admin.role !== "admin") {
      navigate("/login", { replace: true });
      return;
    }

    async function fetchDashboardData() {
      try {
        const [
          usersResponse,
          skillsResponse,
          requestsResponse,
          coursesResponse,
          filesResponse,
        ] = await Promise.all([
          fetch(`${API}/api/users`),
          fetch(`${API}/api/skills`),
          fetch(`${API}/api/requests`),
          fetch(`${API}/api/courses`),
          fetch(`${API}/api/files`),
        ]);

        const [
          usersData,
          skillsData,
          requestsData,
          coursesData,
          filesData,
        ] = await Promise.all([
          usersResponse.json(),
          skillsResponse.json(),
          requestsResponse.json(),
          coursesResponse.json(),
          filesResponse.json(),
        ]);

        // Total Users
        if (usersResponse.ok) {
          setUsers(
            Array.isArray(usersData)
              ? usersData
              : usersData.users || []
          );
        }

        // Total Skills - FIXED
        if (skillsResponse.ok) {
          setSkills(
            Array.isArray(skillsData)
              ? skillsData
              : skillsData.skills || []
          );
        }

        // Total Requests
        if (requestsResponse.ok) {
          setRequests(
            Array.isArray(requestsData)
              ? requestsData
              : requestsData.requests || []
          );
        }

        // Total Courses
        if (coursesResponse.ok) {
          setCourses(
            Array.isArray(coursesData)
              ? coursesData
              : coursesData.courses || []
          );
        }

        // Total Files
        if (filesResponse.ok) {
          const files = Array.isArray(filesData)
            ? filesData
            : filesData.files || [];

          setFilesCount(files.length);
        }

      } catch (error) {
        console.error("Dashboard Error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();

  }, [admin, navigate]);

  // Pending Requests
  const pendingRequests = requests.filter(
    (request) => request.status === "Pending"
  );

  // Dashboard Statistics
  const stats = [
    {
      title: "Total Users",
      number: users.length,
      icon: "fa-users",
      color: "#2563eb",
      link: "/admin-users",
    },
    {
      title: "Total Skills",
      number: skills.length,
      icon: "fa-lightbulb",
      color: "#16a34a",
      link: "/admin-skills",
    },
    {
      title: "Total Courses",
      number: courses.length,
      icon: "fa-book",
      color: "#9333ea",
      link: "/admin-courses",
    },
    {
      title: "Pending Requests",
      number: pendingRequests.length,
      icon: "fa-clock",
      color: "#f59e0b",
      link: "/admin-requests",
    },
    {
      title: "Uploaded Files",
      number: filesCount,
      icon: "fa-folder-open",
      color: "#0891b2",
      link: "/admin-files",
    },
  ];

  if (!admin) {
    return null;
  }

  return (
    <main className="admin-main">

      {/* Dashboard Header */}
      <AdminHeader
        title="Dashboard"
        subtitle="Welcome to SkillHub Admin Panel"
      />

      {/* Dashboard Statistics */}
      <section
        className="admin-stats"
        style={{
          gridTemplateColumns:
            "repeat(auto-fit, minmax(200px, 1fr))",
        }}
      >
        {stats.map((item, index) => (
          <Link
            to={item.link}
            key={index}
            style={{
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <div
              className="admin-stat-card"
              style={{
                height: "100%",
                transition: "0.2s transform",
              }}
            >
              <div
                className="admin-stat-icon"
                style={{
                  background: item.color,
                }}
              >
                <i className={`fa-solid ${item.icon}`}></i>
              </div>

              <div>
                <p>{item.title}</p>

                <h2>
                  {loading ? "..." : item.number}
                </h2>
              </div>
            </div>
          </Link>
        ))}
      </section>

      {/* Recent Registered Users */}
      <section className="admin-users-section">

        <div className="admin-section-heading">

          <div>
            <h2>Recent Registered Users</h2>

            <p>
              Recently registered users in MongoDB database
            </p>
          </div>

          <Link to="/admin-users">
            View All Users →
          </Link>

        </div>

        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>
              <tr>
                <th>User Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="4">
                    Loading users from MongoDB...
                  </td>
                </tr>

              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="4">
                    No registered users found.
                  </td>
                </tr>

              ) : (
                users.slice(0, 6).map((user) => (
                  <tr key={user._id}>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <div
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "50%",
                            background: "#dbeafe",
                            color: "#2563eb",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: "bold",
                            fontSize: "12px",
                          }}
                        >
                          {(user.name || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <strong>{user.name}</strong>
                      </div>
                    </td>

                    <td>{user.email}</td>

                    <td>
                      <span
                        className={`user-status ${
                          user.role === "admin"
                            ? "active"
                            : ""
                        }`}
                        style={{
                          textTransform: "capitalize",
                        }}
                      >
                        {user.role || "client"}
                      </span>
                    </td>

                    <td>
                      <span className="user-status active">
                        Active
                      </span>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>
      </section>

    </main>
  );
}

export default AdminDashboard;
