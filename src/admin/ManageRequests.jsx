
import { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader.jsx";

function ManageRequests() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch Requests From MongoDB
  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch("https://skillswap-hub-8sp1.onrender.com/api/requests");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch requests");
      }

      setRequests(data.requests || []);
    } catch (error) {
      console.log("Fetch Requests Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Update Request Status
  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);

      const response = await fetch(
        `https://skillswap-hub-8sp1.onrender.com/api/requests/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status");
      }

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === id ? { ...request, status } : request
        )
      );

      alert(`Request ${status.toLowerCase()} successfully!`);
    } catch (error) {
      console.log("Update Status Error:", error);
      alert("Unable to update request status!");
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete Request
  const deleteRequest = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this exchange request from MongoDB?");
    if (!confirmDelete) return;

    try {
      setUpdatingId(id);
      const res = await fetch(`https://skillswap-hub-8sp1.onrender.com/api/requests/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Unable to delete request");

      setRequests((prev) => prev.filter((r) => r._id !== id));
      alert("Request deleted successfully!");
    } catch (err) {
      console.error("Delete request error:", err);
      alert("Failed to delete request");
    } finally {
      setUpdatingId(null);
    }
  };

  // Search Requests
  const filteredRequests = requests.filter((request) => {
    const learner = request.learner?.name || "";
    const skill = request.skill?.title || "";
    const provider = request.provider?.name || "";
    const status = request.status || "";

    return (
      learner.toLowerCase().includes(search.toLowerCase()) ||
      skill.toLowerCase().includes(search.toLowerCase()) ||
      provider.toLowerCase().includes(search.toLowerCase()) ||
      status.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Statistics
  const pending = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const accepted = requests.filter(
    (request) => request.status === "Accepted"
  ).length;

  const rejected = requests.filter(
    (request) => request.status === "Rejected"
  ).length;

  return (
    <main className="admin-main">
      <AdminHeader
        title="Manage Requests"
        subtitle="View, accept, reject, and manage skill exchange requests in MongoDB"
      />

      <div className="manage-requests-page" style={{ display: "block", minHeight: "auto", background: "transparent", width: "100%" }}>
        {/* Statistics */}
        <div className="manage-request-stats">
          <div className="manage-request-card">
            <div className="manage-request-icon blue">
              <i className="fa-solid fa-envelope"></i>
            </div>
            <h3>Total Requests</h3>
            <h2>{requests.length}</h2>
          </div>

          <div className="manage-request-card">
            <div className="manage-request-icon orange">
              <i className="fa-solid fa-clock"></i>
            </div>
            <h3>Pending Requests</h3>
            <h2>{pending}</h2>
          </div>

          <div className="manage-request-card">
            <div className="manage-request-icon green">
              <i className="fa-solid fa-check-circle"></i>
            </div>
            <h3>Accepted Requests</h3>
            <h2>{accepted}</h2>
          </div>

          <div className="manage-request-card">
            <div className="manage-request-icon red">
              <i className="fa-solid fa-xmark-circle"></i>
            </div>
            <h3>Rejected Requests</h3>
            <h2>{rejected}</h2>
          </div>
        </div>

        {/* Requests Table */}
        <section className="manage-requests-section">
          <div className="manage-requests-heading">
            <h2>All Skill Requests ({filteredRequests.length})</h2>

            <input
              type="text"
              placeholder="Search by learner, skill, provider, or status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="manage-requests-search"
            />
          </div>

          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Learner</th>
                  <th>Skill</th>
                  <th>Provider</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="manage-request-empty">
                      Loading requests from MongoDB...
                    </td>
                  </tr>
                ) : filteredRequests.length > 0 ? (
                  filteredRequests.map((request, index) => (
                    <tr key={request._id}>
                      <td>{index + 1}</td>

                      <td>
                        <strong>{request.learner?.name || "Not available"}</strong>
                        <div style={{ fontSize: "11px", color: "#64748b" }}>{request.learner?.email || ""}</div>
                      </td>

                      <td>
                        <strong>{request.skill?.title || "Not available"}</strong>
                      </td>

                      <td>
                        <strong>{request.provider?.name || "Not available"}</strong>
                        <div style={{ fontSize: "11px", color: "#64748b" }}>{request.provider?.email || ""}</div>
                      </td>

                      <td>
                        {request.createdAt
                          ? new Date(request.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Not available"}
                      </td>

                      <td>
                        <span
                          className={`request-status ${(
                            request.status || "Pending"
                          ).toLowerCase()}`}
                        >
                          {request.status || "Pending"}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                          {request.status === "Pending" ? (
                            <div className="request-actions">
                              <button
                                className="request-accept-btn"
                                disabled={updatingId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "Accepted")
                                }
                              >
                                Accept
                              </button>

                              <button
                                className="request-reject-btn"
                                disabled={updatingId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "Rejected")
                                }
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="request-completed" style={{ fontSize: "12px" }}>
                              {request.status}
                            </span>
                          )}

                          <button
                            onClick={() => deleteRequest(request._id)}
                            disabled={updatingId === request._id}
                            title="Delete Request"
                            style={{
                              backgroundColor: "transparent",
                              border: "none",
                              color: "#dc2626",
                              cursor: "pointer",
                              padding: "4px 8px",
                              fontSize: "13px",
                            }}
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="manage-request-empty">
                      No requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ManageRequests;
