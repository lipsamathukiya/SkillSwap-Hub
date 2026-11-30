
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function MyRequests() {
  const [activeTab, setActiveTab] = useState("sent");
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchAllRequests();
  }, []);

  const fetchAllRequests = async () => {
    try {
      setLoading(true);

      const user = JSON.parse(
        sessionStorage.getItem("user") || "null"
      );

      if (!user) {
        navigate("/login");
        return;
      }

      const userId = user._id || user.id;

      const [sentRes, receivedRes] = await Promise.all([
        fetch(`https://skillswap-hub-8sp1.onrender.com/api/requests?learner=${userId}`),
        fetch(`https://skillswap-hub-8sp1.onrender.com/api/requests?provider=${userId}`),
      ]);

      const sentData = await sentRes.json();
      const receivedData = await receivedRes.json();

      if (sentRes.ok) {
        setSentRequests(sentData.requests || []);
      }

      if (receivedRes.ok) {
        setReceivedRequests(receivedData.requests || []);
      }
    } catch (error) {
      console.error("Requests Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Accept or Reject Request
  const handleUpdateStatus = async (requestId, status) => {
    try {
      setActionLoading(requestId);

      const response = await fetch(
        `https://skillswap-hub-8sp1.onrender.com/api/requests/${requestId}`,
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
        throw new Error(data.message || "Failed to update request");
      }

      setReceivedRequests((prev) =>
        prev.map((req) =>
          req._id === requestId ? { ...req, status } : req
        )
      );

      alert(`Request ${status.toLowerCase()} successfully!`);
    } catch (error) {
      console.error("Status update error:", error);
      alert(error.message || "Failed to update request!");
    } finally {
      setActionLoading(null);
    }
  };

  // Delete Request
  const handleDeleteRequest = async (requestId, isSent) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to remove this request?"
    );

    if (!confirmCancel) return;

    try {
      setActionLoading(requestId);

      const response = await fetch(
        `https://skillswap-hub-8sp1.onrender.com/api/requests/${requestId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete request");
      }

      if (isSent) {
        setSentRequests((prev) =>
          prev.filter((r) => r._id !== requestId)
        );
      } else {
        setReceivedRequests((prev) =>
          prev.filter((r) => r._id !== requestId)
        );
      }

      alert("Request removed successfully!");
    } catch (error) {
      console.error("Delete request error:", error);
      alert("Unable to remove request!");
    } finally {
      setActionLoading(null);
    }
  };

  const currentRequests =
    activeTab === "sent" ? sentRequests : receivedRequests;

  // Display both Skill and Official Course
  const getRequestTitle = (request) => {
    return request.course?.title || request.skill?.title || "Skill Deleted";
  };

  const getRequestCategory = (request) => {
    return request.course?.category || request.skill?.category || "General";
  };

  const isOfficialCourse = (request) => {
    return Boolean(request.course);
  };

  return (
    <div className="requests-page">
      <div className="requests-container">

        <div className="requests-heading">
          <h1>Skill Exchange Requests</h1>
          <p>Manage your requested and offered skill exchanges</p>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "30px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => setActiveTab("sent")}
            style={{
              padding: "10px 24px",
              borderRadius: "8px",
              border: "1px solid #2563eb",
              backgroundColor:
                activeTab === "sent" ? "#2563eb" : "#ffffff",
              color: activeTab === "sent" ? "#ffffff" : "#2563eb",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            <i
              className="fa-solid fa-paper-plane"
              style={{ marginRight: "8px" }}
            ></i>
            Skills I Want to Learn ({sentRequests.length})
          </button>

          <button
            onClick={() => setActiveTab("received")}
            style={{
              padding: "10px 24px",
              borderRadius: "8px",
              border: "1px solid #2563eb",
              backgroundColor:
                activeTab === "received" ? "#2563eb" : "#ffffff",
              color: activeTab === "received" ? "#ffffff" : "#2563eb",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            <i
              className="fa-solid fa-inbox"
              style={{ marginRight: "8px" }}
            ></i>
            Requests for My Skills ({receivedRequests.length})
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#64748b" }}>
            Loading requests...
          </p>
        ) : currentRequests.length === 0 ? (
          <div className="no-requests">
            <h3>
              {activeTab === "sent"
                ? "No learning requests sent yet!"
                : "No exchange requests received yet!"}
            </h3>

            <p>
              {activeTab === "sent"
                ? "Explore skills and official courses to start learning."
                : "Add more skills so others can send you exchange requests!"}
            </p>

            <button
              onClick={() =>
                navigate(activeTab === "sent" ? "/explore" : "/add-skill")
              }
            >
              {activeTab === "sent" ? "Explore Skills" : "Add Your Skill"}
            </button>
          </div>
        ) : (
          <div className="requests-list">
            {currentRequests.map((request) => (
              <div className="request-card" key={request._id}>
                <div className="request-info">

                  <h3>{getRequestTitle(request)}</h3>

                  {/* Request Type */}
                  {isOfficialCourse(request) && activeTab === "sent" && (
                    <p>
                      <strong>Type:</strong> Official Course
                    </p>
                  )}

                  {/* Provider */}
                  {activeTab === "sent" ? (
                    <p>
                      <strong>Teacher / Provider:</strong>{" "}
                      {isOfficialCourse(request)
                        ? "SkillSwap Hub"
                        : request.provider?.name || "Unknown"}
                      {!isOfficialCourse(request) &&
                        request.provider?.email &&
                        ` (${request.provider.email})`}
                    </p>
                  ) : (
                    <p>
                      <strong>Learner:</strong>{" "}
                      {request.learner?.name || "Unknown"}
                      {request.learner?.email &&
                        ` (${request.learner.email})`}
                    </p>
                  )}

                  {/* Date */}
                  <p>
                    <strong>Request Date:</strong>{" "}
                    {request.createdAt
                      ? new Date(request.createdAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )
                      : "Not available"}
                  </p>

                  {/* Category */}
                  <p>
                    <strong>Category:</strong>{" "}
                    {getRequestCategory(request)}
                  </p>

                </div>

                {/* Actions */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: "10px",
                  }}
                >
                  <span
                    className={`request-status ${
                      (request.status || "Pending").toLowerCase()
                    }`}
                  >
                    {request.status || "Pending"}
                  </span>

                  {/* Accept / Reject */}
                  {activeTab === "received" &&
                    request.status === "Pending" && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() =>
                            handleUpdateStatus(request._id, "Accepted")
                          }
                          disabled={actionLoading === request._id}
                          style={{
                            backgroundColor: "#16a34a",
                            color: "white",
                            border: "none",
                            padding: "6px 14px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: "bold",
                          }}
                        >
                          Accept
                        </button>

                        <button
                          onClick={() =>
                            handleUpdateStatus(request._id, "Rejected")
                          }
                          disabled={actionLoading === request._id}
                          style={{
                            backgroundColor: "#dc2626",
                            color: "white",
                            border: "none",
                            padding: "6px 14px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: "bold",
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    )}

                  {/* Start Learning - Accepted */}
                  {activeTab === "sent" &&
                    request.status === "Accepted" &&
                    (request.skill || request.course) && (
                      <button
                        onClick={() =>
                          navigate("/skill-details", {
                            state: {
                              skill: {
                                ...(request.course || request.skill),
                                isAdminCourse: Boolean(request.course),
                              },
                              provider: request.provider || null,
                            },
                          })
                        }
                        style={{
                          backgroundColor: "#2563eb",
                          color: "white",
                          border: "none",
                          padding: "6px 14px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: "bold",
                        }}
                      >
                        Start Learning →
                      </button>
                    )}

                  {/* Remove */}
                  <button
                    onClick={() =>
                      handleDeleteRequest(
                        request._id,
                        activeTab === "sent"
                      )
                    }
                    disabled={actionLoading === request._id}
                    title="Delete Request"
                    style={{
                      backgroundColor: "transparent",
                      color: "#94a3b8",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "13px",
                    }}
                  >
                    <i className="fa-solid fa-trash"></i> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRequests;
