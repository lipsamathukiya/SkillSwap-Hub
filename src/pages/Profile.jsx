
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Profile() {
  const navigate = useNavigate();

  const API = "https://skillswap-hub-8sp1.onrender.com";

  const [user, setUser] = useState(null);
  const [bio, setBio] = useState("");
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageUploading, setImageUploading] = useState(false);

  // Edit Skill Modal State
  const [editingSkill, setEditingSkill] = useState(null);

  const [skillFormData, setSkillFormData] = useState({
    title: "",
    category: "",
    level: "Beginner",
    description: "",
    video: "",
    blog: "",
    image: "",
  });

  const [skillFile, setSkillFile] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  // Load Profile
  const loadProfile = async () => {
    try {
      const loggedUser = JSON.parse(
        sessionStorage.getItem("user") || "null"
      );

      if (!loggedUser) {
        navigate("/login");
        return;
      }

      const userId = String(loggedUser._id || loggedUser.id);

      const userRes = await fetch(`${API}/api/users/${userId}`);

      if (userRes.ok) {
        const userData = await userRes.json();

        if (userData.user) {
          setUser(userData.user);

          setBio(
            userData.user.bio ||
            "I love learning and sharing new skills."
          );

          setName(userData.user.name || "");

          sessionStorage.setItem(
            "user",
            JSON.stringify(userData.user)
          );
        }
      } else {
        setUser(loggedUser);

        setBio(
          loggedUser.bio ||
          "I love learning and sharing new skills."
        );

        setName(loggedUser.name || "");
      }

      // Fetch User Offered Skills
      const response = await fetch(
        `${API}/api/skills/user/${userId}`
      );

      const data = await response.json();

      if (response.ok) {
        setSkills(data.skills || []);
      } else {
        setSkills([]);
      }

    } catch (error) {
      console.error("Profile Error:", error);
      setSkills([]);
    } finally {
      setLoading(false);
    }
  };

  // Save Name & Bio
  const saveProfile = async () => {
    const userId = user._id || user.id;

    try {
      const res = await fetch(`${API}/api/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, bio }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Unable to update profile"
        );
      }

      setUser(data.user);

      sessionStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      window.dispatchEvent(new Event("authChange"));

      setEditing(false);

      alert("Profile updated successfully!");

    } catch (err) {
      console.error("Profile update error:", err);
      alert(err.message || "Failed to update profile");
    }
  };

  // Profile Image Upload
  const handleProfileImageChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const userId = user._id || user.id;

    const formData = new FormData();

    formData.append("profileImage", file);

    try {
      setImageUploading(true);

      const res = await fetch(
        `${API}/api/users/profile-image/${userId}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setUser(data.user);

      sessionStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      window.dispatchEvent(new Event("authChange"));

      alert("Profile picture updated successfully!");

    } catch (err) {
      console.error("Profile picture error:", err);
      alert(err.message || "Failed to upload profile picture");
    } finally {
      setImageUploading(false);
      e.target.value = "";
    }
  };

  // Delete Offered Skill
  const handleDeleteSkill = async (skillId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this offered skill?"
    );

    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `${API}/api/skills/${skillId}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        throw new Error("Unable to delete skill");
      }

      setSkills((prev) =>
        prev.filter((s) => s._id !== skillId)
      );

      alert("Skill deleted successfully!");

    } catch (err) {
      console.error("Delete skill error:", err);
      alert("Failed to delete skill!");
    }
  };

  // Open Edit Skill Modal
  const openEditSkill = (skill) => {
    setEditingSkill(skill);

    setSkillFormData({
      title: skill.title || "",
      category: skill.category || "Other",
      level: skill.level || "Beginner",
      description: skill.description || "",
      video: skill.video || "",
      blog: skill.blog || "",

      // MongoDB image field
      image: skill.image || skill.imageUrl || "",
    });

    setSkillFile(null);
  };

  // Handle Skill Input Changes
  const handleSkillChange = (e) => {
    const { name, value } = e.target;

    setSkillFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save Edited Skill
  const handleUpdateSkill = async (e) => {
    e.preventDefault();

    if (!editingSkill) return;

    try {
      const formData = new FormData();

      formData.append("title", skillFormData.title);
      formData.append("category", skillFormData.category);
      formData.append("level", skillFormData.level);
      formData.append("description", skillFormData.description);
      formData.append("video", skillFormData.video);
      formData.append("blog", skillFormData.blog);

      // Save Image URL using image field
      formData.append("image", skillFormData.image);

      if (skillFile) {
        formData.append("file", skillFile);
      }

      const res = await fetch(
        `${API}/api/skills/${editingSkill._id}`,
        {
          method: "PUT",
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to update skill"
        );
      }

      if (data.skill) {
        setSkills((prev) =>
          prev.map((s) =>
            s._id === editingSkill._id ? data.skill : s
          )
        );
      } else {
        await loadProfile();
      }

      setEditingSkill(null);
      setSkillFile(null);

      alert("Skill updated successfully!");

    } catch (err) {
      console.error("Update skill error:", err);
      alert(err.message || "Failed to update skill");
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="profile-page">
        <p style={{ textAlign: "center", color: "#64748b" }}>
          Loading profile...
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const displayName = user.name || "User";
  const email = user.email || "";

  const initials = displayName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* Profile Header */}
        <div className="profile-header">

          <div
            className="profile-avatar"
            style={{
              overflow: "hidden",
              position: "relative",
            }}
          >
            {user.profileImage ? (
              <img
                src={`${API}${user.profileImage}`}
                alt={displayName}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              initials
            )}
          </div>

          <div className="profile-header-info">
            <h1>{displayName}</h1>
            <p>{email}</p>

            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                marginTop: "8px",
              }}
            >
              <span className="profile-badge">
                {user.role === "admin"
                  ? "Administrator"
                  : "SkillSwap Member"}
              </span>

              <label
                style={{
                  fontSize: "12px",
                  color: "#2563eb",
                  cursor: "pointer",
                  border: "1px dashed #2563eb",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  background: "#eff6ff",
                }}
              >
                {imageUploading
                  ? "Uploading..."
                  : "Change Photo"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfileImageChange}
                  style={{ display: "none" }}
                  disabled={imageUploading}
                />
              </label>
            </div>
          </div>

          <button
            className="profile-edit-btn"
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        {/* Edit Profile Form */}
        {editing && (
          <div className="profile-edit-form">

            <div className="form-group">
              <label>Full Name</label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-group">
              <label>About Me (Bio)</label>

              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write something about yourself..."
                rows="3"
              />
            </div>

            <button
              className="profile-save-btn"
              onClick={saveProfile}
            >
              Save Profile
            </button>
          </div>
        )}

        {/* About Section */}
        <div className="profile-about">
          <h2>About Me</h2>
          <p>{bio}</p>
        </div>

        {/* My Offered Skills Section */}
        <div className="profile-skills">

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h2>My Offered Skills ({skills.length})</h2>

            <button
              onClick={() => navigate("/add-skill")}
              style={{
                backgroundColor: "#2563eb",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "14px",
              }}
            >
              + Add New Skill
            </button>
          </div>

          {skills.length === 0 ? (
            <div className="no-requests">
              <h3>No skills offered yet!</h3>

              <p>
                Share what you know to help other community members learn.
              </p>

              <button onClick={() => navigate("/add-skill")}>
                Add Your Skill
              </button>
            </div>
          ) : (
            <div className="profile-skill-grid">

              {skills.map((skill) => (
                <div
                  className="profile-skill-card"
                  key={skill._id}
                  style={{ position: "relative" }}
                >

                  {/* Skill Image */}
                  {(skill.image || skill.imageUrl) && (
                    <img
                      src={skill.image || skill.imageUrl}
                      alt={skill.title}
                      style={{
                        width: "100%",
                        height: "180px",
                        objectFit: "cover",
                        borderRadius: "10px",
                        marginBottom: "12px",
                      }}
                    />
                  )}

                  <h3>{skill.title}</h3>

                  <p>
                    <strong>Category:</strong> {skill.category}
                  </p>

                  <span>{skill.level}</span>

                  <p>{skill.description}</p>

                  {/* Attached File Indicator */}
                  {skill.file && (
                    <div
                      style={{
                        marginTop: "10px",
                        fontSize: "13px",
                      }}
                    >
                      <a
                        href={`${API}${skill.file}`}
                        target="_blank"
                        rel="noreferrer"
                        download
                        style={{
                          color: "#2563eb",
                          textDecoration: "none",
                          fontWeight: "bold",
                        }}
                      >
                        <i className="fa-solid fa-paperclip"></i>{" "}
                        {skill.fileName ||
                          "Download Attached Material"}
                      </a>
                    </div>
                  )}

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      marginTop: "18px",
                      borderTop: "1px solid #e2e8f0",
                      paddingTop: "12px",
                    }}
                  >
                    <button
                      onClick={() =>
                        navigate("/skill-details", {
                          state: { skill },
                        })
                      }
                      style={{
                        flex: 1,
                        backgroundColor: "#2563eb",
                        color: "white",
                        border: "none",
                        padding: "6px 10px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "13px",
                      }}
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => openEditSkill(skill)}
                      style={{
                        backgroundColor: "#f1f5f9",
                        color: "#1e293b",
                        border: "1px solid #cbd5e1",
                        padding: "6px 12px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "13px",
                      }}
                      title="Edit Skill"
                    >
                      <i className="fa-solid fa-pen-to-square"></i>
                    </button>

                    <button
                      onClick={() => handleDeleteSkill(skill._id)}
                      style={{
                        backgroundColor: "#fee2e2",
                        color: "#dc2626",
                        border: "1px solid #fecaca",
                        padding: "6px 12px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "13px",
                      }}
                      title="Delete Skill"
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>

                </div>
              ))}

            </div>
          )}
        </div>
      </div>

      {/* Edit Skill Modal */}
      {editingSkill && (
        <div
          className="user-modal-overlay edit-skill-overlay"
          onClick={() => setEditingSkill(null)}
        >
          <div
            className="user-modal edit-skill-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="user-modal-header edit-skill-header">
              <h2>Edit Skill</h2>

              <button
                type="button"
                className="user-modal-close"
                onClick={() => setEditingSkill(null)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={handleUpdateSkill}
              className="edit-skill-form"
            >

              <div className="edit-skill-field">
                <label>Skill Title</label>

                <input
                  type="text"
                  name="title"
                  value={skillFormData.title}
                  onChange={handleSkillChange}
                  required
                />
              </div>

              <div className="edit-skill-row">

                <div className="edit-skill-field">
                  <label>Category</label>

                  <select
                    name="category"
                    value={skillFormData.category}
                    onChange={handleSkillChange}
                  >
                    <option value="Programming">Programming</option>
                    <option value="Design">Design</option>
                    <option value="Art">Art</option>
                    <option value="Language">Language</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Music">Music</option>
                    <option value="Photography">Photography</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="edit-skill-field">
                  <label>Level</label>

                  <select
                    name="level"
                    value={skillFormData.level}
                    onChange={handleSkillChange}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

              </div>

              <div className="edit-skill-field">
                <label>Description</label>

                <textarea
                  name="description"
                  value={skillFormData.description}
                  onChange={handleSkillChange}
                  rows="3"
                  required
                />
              </div>

              <div className="edit-skill-field">
                <label>Video URL</label>

                <input
                  type="url"
                  name="video"
                  value={skillFormData.video}
                  onChange={handleSkillChange}
                  placeholder="Enter YouTube video URL"
                />
              </div>

              <div className="edit-skill-field">
                <label>Learning Notes / Blog</label>

                <textarea
                  name="blog"
                  value={skillFormData.blog}
                  onChange={handleSkillChange}
                  rows="4"
                  placeholder="Enter learning notes..."
                />
              </div>

              {/* Image URL Field */}
              <div className="edit-skill-field">
                <label>Image URL</label>

                <input
                  type="url"
                  name="image"
                  value={skillFormData.image}
                  onChange={handleSkillChange}
                  placeholder="Paste image URL here"
                />
              </div>

              {/* Image Preview */}
              {skillFormData.image && (
                <div className="edit-skill-field">
                  <label>Image Preview</label>

                  <img
                    src={skillFormData.image}
                    alt="Skill Preview"
                    style={{
                      width: "100%",
                      maxHeight: "180px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </div>
              )}

              <div className="edit-skill-field">
                <label>Upload / Replace Learning Material</label>

                <input
                  type="file"
                  onChange={(e) =>
                    setSkillFile(e.target.files[0])
                  }
                />
              </div>

              <div className="edit-skill-actions">

                <button
                  type="submit"
                  className="edit-skill-save"
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  className="edit-skill-cancel"
                  onClick={() => setEditingSkill(null)}
                >
                  Cancel
                </button>

              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
