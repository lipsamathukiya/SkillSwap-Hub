
import { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader.jsx";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch("https://skillswap-hub-8sp1.onrender.com/api/users");

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await response.json();
      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (error) {
      console.log("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user and all their associated skills & requests from MongoDB?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://skillswap-hub-8sp1.onrender.com/api/users/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to delete user");
        return;
      }

      setUsers((previousUsers) =>
        previousUsers.filter((user) => user._id !== id)
      );

      if (selectedUser?._id === id) {
        setSelectedUser(null);
      }

      alert("User deleted successfully from MongoDB!");
    } catch (error) {
      console.log("Delete error:", error);
      alert("Unable to connect to server!");
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await fetch(`https://skillswap-hub-8sp1.onrender.com/api/users/role/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update role");

      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );

      if (selectedUser?._id === userId) {
        setSelectedUser({ ...selectedUser, role: newRole });
      }

      alert(`User role updated to ${newRole}!`);
    } catch (err) {
      alert(err.message || "Unable to update role");
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.name || ""} ${user.email || ""} ${user.role || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="admin-main">
      <AdminHeader
        title="Manage Users"
        subtitle="View, manage, and update registered users in MongoDB"
      />

      <div className="manage-users-page" style={{ display: "block", minHeight: "auto", background: "transparent", width: "100%" }}>
        {/* STATISTICS */}
        <div className="user-stats">
          <div className="user-stat-card">
            <h3>Total Users</h3>
            <p>{users.length}</p>
          </div>

          <div className="user-stat-card">
            <h3>Administrators</h3>
            <p>{users.filter((u) => u.role === "admin").length}</p>
          </div>

          <div className="user-stat-card">
            <h3>Clients / Learners</h3>
            <p>{users.filter((u) => u.role !== "admin").length}</p>
          </div>
        </div>

        {/* USERS TABLE */}
        <div className="manage-users-table-box">
          <input
            type="text"
            placeholder="Search users by name, email, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p>Loading users from MongoDB...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, index) => (
                    <tr key={user._id}>
                      <td>{index + 1}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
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
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <strong>{user.name}</strong>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span
                          className={`user-status ${user.role === "admin" ? "active" : ""}`}
                          style={{ textTransform: "capitalize" }}
                        >
                          {user.role || "client"}
                        </span>
                      </td>

                      <td>
                        <div className="manage-user-actions">
                          <button
                            className="manage-view-btn"
                            title="View User Details"
                            onClick={() => setSelectedUser(user)}
                          >
                            <i className="fa-solid fa-eye"></i>
                          </button>

                          <button
                            className="manage-delete-btn"
                            title="Delete User"
                            onClick={() => handleDelete(user._id)}
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="manage-users-empty">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* VIEW USER POPUP */}
        {selectedUser && (
          <div
            className="user-modal-overlay"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="user-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="user-modal-header">
                <h2>User Details</h2>

                <button
                  className="user-modal-close"
                  onClick={() => setSelectedUser(null)}
                >
                  &times;
                </button>
              </div>

              <div className="user-modal-avatar">
                {selectedUser.name?.charAt(0).toUpperCase() || "U"}
              </div>

              <div className="user-detail-row">
                <span>Name</span>
                <strong>{selectedUser.name || "Not available"}</strong>
              </div>

              <div className="user-detail-row">
                <span>Email</span>
                <strong>{selectedUser.email || "Not available"}</strong>
              </div>

              <div className="user-detail-row">
                <span>User ID</span>
                <strong style={{ fontSize: "12px" }}>{selectedUser._id}</strong>
              </div>

              <div className="user-detail-row">
                <span>Role</span>
                <div>
                  <select
                    value={selectedUser.role || "client"}
                    onChange={(e) => handleRoleChange(selectedUser._id, e.target.value)}
                    style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="client">Client</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="user-detail-row">
                <span>Bio</span>
                <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                  {selectedUser.bio || "No bio added"}
                </p>
              </div>

              <div className="user-detail-row">
                <span>Joined Date</span>
                <strong>
                  {selectedUser.createdAt
                    ? new Date(selectedUser.createdAt).toLocaleDateString()
                    : "Not available"}
                </strong>
              </div>

              <button
                className="user-modal-done"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default ManageUsers;
