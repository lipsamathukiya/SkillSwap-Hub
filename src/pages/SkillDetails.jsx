
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const API = "https://skillswap-hub-8sp1.onrender.com";

function SkillDetails() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const skill = state?.skill;
  const isAdminCourse = skill?.isAdminCourse === true;

  const [requestStatus, setRequestStatus] = useState("");
  const [checkingRequest, setCheckingRequest] = useState(true);
  const [loading, setLoading] = useState(false);
  const [learningContent, setLearningContent] = useState(null);
  const [contentLoading, setContentLoading] = useState(false);

  // =====================================
  // GET CURRENT USER
  // =====================================

  const getCurrentUser = () => {
    try {
      return JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  // =====================================
  // IMAGE URL
  // =====================================

  const getImageUrl = (file) => {
    if (!file) return "";

    const cleanUrl = String(file).trim();

    if (
      cleanUrl.startsWith("https://") ||
      cleanUrl.startsWith("http://") ||
      cleanUrl.startsWith("data:")
    ) {
      return cleanUrl;
    }

    return `${API}${cleanUrl.startsWith("/") ? cleanUrl : `/${cleanUrl}`}`;
  };

  // =====================================
  // YOUTUBE VIDEO URL
  // =====================================

  const getVideoEmbedUrl = (url) => {
    if (!url) return "";

    try {
      const parsedUrl = new URL(String(url).trim());

      let videoId = "";

      if (
        parsedUrl.hostname === "youtu.be" ||
        parsedUrl.hostname === "www.youtu.be"
      ) {
        videoId = parsedUrl.pathname.split("/")[1] || "";
      } else if (
        parsedUrl.hostname === "youtube.com" ||
        parsedUrl.hostname === "www.youtube.com" ||
        parsedUrl.hostname === "m.youtube.com"
      ) {
        videoId = parsedUrl.searchParams.get("v") || "";

        if (!videoId && parsedUrl.pathname.startsWith("/embed/")) {
          videoId = parsedUrl.pathname.split("/")[2] || "";
        }

        if (!videoId && parsedUrl.pathname.startsWith("/shorts/")) {
          videoId = parsedUrl.pathname.split("/")[2] || "";
        }
      }

      if (!videoId) return "";

      return `https://www.youtube.com/embed/${videoId}`;
    } catch {
      return "";
    }
  };

  // =====================================
  // PROVIDER DETAILS
  // =====================================

  const providerData =
    typeof skill?.user === "object" && skill.user !== null
      ? skill.user
      : state?.provider || null;

  const getProviderId = () => {
    if (skill?.user?._id) return skill.user._id;
    if (skill?.user) return skill.user;
    if (providerData?._id) return providerData._id;
    if (providerData?.id) return providerData.id;

    return null;
  };

  // =====================================
  // FETCH LEARNING CONTENT
  // =====================================

  const fetchLearningContent = async (userId) => {
    try {
      setContentLoading(true);

      const response = await fetch(
        `${API}/api/skills/learning-content/${skill._id}/${userId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch learning content");
      }

      setLearningContent(data.learningContent || null);
    } catch (error) {
      console.log("Learning Content Error:", error);
      setLearningContent(null);
    } finally {
      setContentLoading(false);
    }
  };

  // =====================================
  // CHECK EXISTING REQUEST
  // =====================================

  const checkRequest = async () => {
    if (!skill?._id) {
      setCheckingRequest(false);
      return;
    }

    setCheckingRequest(true);
    setLearningContent(null);
    setRequestStatus("");

    try {
      const user = getCurrentUser();

      if (!user?._id && !user?.id) {
        return;
      }

      const currentUserId = user._id || user.id;

      if (user.role?.toLowerCase() === "admin") {
        setRequestStatus("Owner");
        return;
      }

      const query = isAdminCourse
        ? `learner=${currentUserId}&course=${skill._id}`
        : `learner=${currentUserId}&skill=${skill._id}`;

      const response = await fetch(`${API}/api/requests?${query}`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to check request");
      }

      const requests = data.requests || [];

      const existingRequest = requests.find((request) => {
        const itemId = isAdminCourse
          ? request.course?._id || request.course
          : request.skill?._id || request.skill;

        return String(itemId) === String(skill._id);
      });

      if (existingRequest) {
        setRequestStatus(existingRequest.status);

        if (existingRequest.status === "Accepted" && !isAdminCourse) {
          await fetchLearningContent(currentUserId);
        }
      }
    } catch (error) {
      console.log("Check Request Error:", error);
      setRequestStatus("");
    } finally {
      setCheckingRequest(false);
    }
  };

  useEffect(() => {
    checkRequest();
  }, [skill?._id, isAdminCourse]);

  // =====================================
  // SEND REQUEST
  // =====================================

  const handleRequest = async () => {
    try {
      const user = getCurrentUser();

      if (!user || (!user._id && !user.id)) {
        alert("Please login first to send a request!");
        navigate("/login");
        return;
      }

      const currentUserId = user._id || user.id;

      let requestBody;

      if (isAdminCourse) {
        requestBody = {
          learner: currentUserId,
          course: skill._id,
        };
      } else {
        const providerId = getProviderId();

        if (!skill?._id || !providerId) {
          alert("This skill is not connected to a registered provider.");
          return;
        }

        if (String(currentUserId) === String(providerId)) {
          alert("You cannot send a request for your own skill!");
          return;
        }

        requestBody = {
          learner: currentUserId,
          skill: skill._id,
          provider: providerId,
        };
      }

      setLoading(true);

      const response = await fetch(`${API}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit request");
      }

      alert(
        isAdminCourse
          ? "Course request submitted successfully!"
          : "Skill exchange request submitted successfully!"
      );

      setRequestStatus("Pending");
      setLearningContent(null);
    } catch (error) {
      console.log("Request Error:", error);
      alert(error.message || "Unable to submit request!");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // SKILL NOT FOUND
  // =====================================

  if (!skill) {
    return (
      <div className="skill-details-page">
        <h2>Skill not found</h2>

        <button onClick={() => navigate("/explore")}>
          Back to Explore
        </button>
      </div>
    );
  }

  // =====================================
  // SKILL INFORMATION
  // =====================================

  const skillName = skill.name || skill.title || skill.skillName;

  const providerName = isAdminCourse
    ? "SkillSwap Hub"
    : providerData?.name ||
      skill.userName ||
      skill.owner ||
      "Skill Provider";

  const providerEmail = isAdminCourse
    ? ""
    : providerData?.email || "";

  const providerImage = isAdminCourse
    ? ""
    : getImageUrl(
        providerData?.profileImage ||
          providerData?.image ||
          providerData?.profilePic ||
          providerData?.avatar ||
          ""
      );

  // =====================================
  // LEARNING CONTENT
  // =====================================

  const content = isAdminCourse ? skill : learningContent;

  const videoUrl = getVideoEmbedUrl(content?.video);

  const imageUrl = getImageUrl(content?.image);

  const isAccepted = requestStatus === "Accepted";

  const showLearningContent = isAccepted && (isAdminCourse || learningContent);

  // =====================================
  // RETURN UI
  // =====================================

  return (
    <div className="skill-details-page">

      <button
        className="details-back"
        onClick={() => navigate("/explore")}
      >
        ← Back to Explore
      </button>

      <div className="details-layout">

        {/* MAIN CONTENT */}

        <div className="details-main">

          <div className="details-intro">

            <span className="details-category">
              {skill.category}
            </span>

            <h1>{skillName}</h1>

            <p>{skill.description}</p>

            <span className="details-level">
              {skill.level} Level
            </span>

          </div>

          {/* LEARNING CONTENT */}

          {checkingRequest ? (

            <div className="locked-learning-content">
              <p>Checking request status...</p>
            </div>

          ) : contentLoading ? (

            <div className="locked-learning-content">
              <p>Loading learning content...</p>
            </div>

          ) : showLearningContent ? (

            <div className="unlocked-learning-content">

              {/* VIDEO */}

              <div className="details-video-section">

                <h2>Start Learning</h2>

                {videoUrl ? (
                  <iframe
                    src={videoUrl}
                    title={`${skillName} Learning Video`}
                    width="100%"
                    height="400"
                    style={{
                      border: "none",
                      borderRadius: "12px",
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <p>No valid learning video URL added.</p>
                )}

              </div>

              {/* BLOG */}

              <div className="details-blog">

                <h2>Learning Notes</h2>

                <p>
                  {content?.blog || "No learning notes added."}
                </p>

              </div>

              {/* IMAGE */}

              <div className="details-image-section">

                <h2>Learning Image</h2>

                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${skillName} learning`}
                    style={{
                      width: "100%",
                      maxWidth: "650px",
                      height: "auto",
                      objectFit: "contain",
                      borderRadius: "12px",
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";

                      const errorMessage =
                        e.currentTarget.parentElement.querySelector(
                          ".image-error-message"
                        );

                      if (errorMessage) {
                        errorMessage.style.display = "block";
                      }
                    }}
                  />
                ) : (
                  <p>No learning image added.</p>
                )}

                <p
                  className="image-error-message"
                  style={{
                    display: "none",
                    color: "#dc2626",
                  }}
                >
                  Unable to load learning image. Please check the image URL.
                </p>

              </div>

              {/* FILE */}

              {content?.file && (

                <div
                  className="details-blog"
                  style={{ marginTop: "25px" }}
                >

                  <h2>Attached Learning Material</h2>

                  <p>
                    <strong>File:</strong>{" "}
                    {content.fileName || "Download Attached Material"}
                  </p>

                  <div style={{ marginTop: "15px" }}>

                    <a
                      href={getImageUrl(content.file)}
                      target="_blank"
                      rel="noreferrer"
                      className="learn-request-btn"
                      style={{
                        display: "inline-block",
                        textDecoration: "none",
                      }}
                      download
                    >
                      <i className="fa-solid fa-file-arrow-down"></i>
                      View / Download File
                    </a>

                  </div>

                </div>

              )}

            </div>

          ) : (

            <div className="locked-learning-content">

              <h2>Learning Content Locked</h2>

              <p>
                Send a request to unlock the learning video,
                notes, images and attached materials after
                your request is accepted.
              </p>

            </div>

          )}

        </div>

        {/* SIDEBAR */}

        <div className="details-sidebar">

          <div className="provider-card">

            <h2>
              {isAdminCourse ? "Course Provider" : "Skill Provider"}
            </h2>

            {/* PROVIDER IMAGE */}

            <div className="provider-photo">

              {providerImage && (
                <img
                  src={providerImage}
                  alt={providerName}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";

                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = "flex";
                    }
                  }}
                />
              )}

              <div
                className="provider-photo-fallback"
                style={{
                  display: providerImage ? "none" : "flex",
                }}
              >
                {providerName.charAt(0).toUpperCase()}
              </div>

            </div>

            <h3>{providerName}</h3>

            {providerEmail && (
              <p
                style={{
                  textAlign: "center",
                  color: "#64748b",
                  fontSize: "13px",
                  marginTop: "5px",
                  wordBreak: "break-word",
                }}
              >
                {providerEmail}
              </p>
            )}

            <span className="provider-badge">
              {isAdminCourse ? "Official Course" : "Skill Sharer"}
            </span>

            {/* INFORMATION */}

            <div className="provider-info">

              <p>
                <strong>Skill:</strong> {skillName}
              </p>

              <p>
                <strong>Category:</strong> {skill.category}
              </p>

              <p>
                <strong>Level:</strong> {skill.level}
              </p>

            </div>

            {/* REQUEST STATUS */}

            {checkingRequest ? (

              <p>Checking status...</p>

            ) : requestStatus === "Owner" ? (

              <p>You are the provider of this skill.</p>

            ) : requestStatus === "Accepted" ? (

              <div className="request-status-accepted">
                <p>✓ Access Granted (Accepted)</p>
              </div>

            ) : requestStatus === "Pending" ? (

              <div className="request-status-pending">
                <p>
                  {isAdminCourse
                    ? "Course Request Pending"
                    : "Exchange Request Pending"}
                </p>
              </div>

            ) : requestStatus === "Rejected" ? (

              <div className="request-status-rejected">

                <p>Request Rejected</p>

                <button
                  className="learn-request-btn"
                  onClick={handleRequest}
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Request Again"}
                </button>

              </div>

            ) : (

              <button
                className="learn-request-btn"
                onClick={handleRequest}
                disabled={loading}
              >
                {loading
                  ? "Submitting..."
                  : isAdminCourse
                    ? "Request to Learn"
                    : "Connect & Exchange Skill"}
              </button>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default SkillDetails;
