
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Live Backend API
const API = "https://skillswap-hub-8sp1.onrender.com";

function AddSkill() {
  const [skillName, setSkillName] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState("");
  const [blog, setBlog] = useState("");
  const [image, setImage] = useState("");
  const [file, setFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    try {
      const user = JSON.parse(
        sessionStorage.getItem("user") || "null"
      );

      if (!user) {
        alert("Please login first!");
        navigate("/login");
        return;
      }

      const userId = user._id || user.id;

      if (!userId) {
        alert("User ID not found! Please logout and login again.");
        return;
      }

      if (!skillName.trim()) {
        alert("Please enter skill name.");
        return;
      }

      if (!category || !level) {
        alert("Please select category and skill level.");
        return;
      }

      if (!description.trim()) {
        alert("Please enter skill description.");
        return;
      }

      if (file && file.size > 25 * 1024 * 1024) {
        alert("File size must be less than 25 MB.");
        return;
      }

      setLoading(true);

      // Skill Data with User ID
      const skillData = {
        title: skillName.trim(),
        category,
        level,
        description: description.trim(),
        video: video.trim(),
        blog: blog.trim(),
        image: image.trim(),
        user: userId,
        userName: user.name || "",
      };

      let response;

      // File Upload
      if (file) {
        const formData = new FormData();

        Object.entries(skillData).forEach(([key, value]) => {
          formData.append(key, value);
        });

        formData.append("file", file);

        response = await fetch(`${API}/api/skills`, {
          method: "POST",
          body: formData,
        });
      } else {
        // Without File
        response = await fetch(`${API}/api/skills`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(skillData),
        });
      }

      const responseText = await response.text();

      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = {
          message: responseText,
        };
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Request failed (${response.status})`
        );
      }

      if (!data.skill) {
        throw new Error("Skill was not returned by the server.");
      }

      // Notify application about new skill
      window.dispatchEvent(new Event("skillUpdated"));

      alert("Skill added successfully!");

      // Reset Form
      setSkillName("");
      setCategory("");
      setLevel("");
      setDescription("");
      setVideo("");
      setBlog("");
      setImage("");
      setFile(null);
      setFileInputKey((prev) => prev + 1);

      // Navigate to Profile
      navigate("/profile");

    } catch (error) {
      console.error("Add Skill Error:", error);
      alert(error.message || "Unable to add skill!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-skill-page">
      <div className="add-skill-container">

        <div className="add-skill-heading">
          <h1>Add Your Skill</h1>
          <p>
            Share your knowledge and skills with our community
          </p>
        </div>

        <form
          className="add-skill-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label>Skill Name</label>

            <input
              type="text"
              placeholder="Enter skill name"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select Category</option>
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

          <div className="form-group">
            <label>Skill Level</label>

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              required
            >
              <option value="">Select Level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>

            <textarea
              placeholder="Describe your skill..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Learning Video URL</label>

            <input
              type="url"
              placeholder="Enter YouTube video link"
              value={video}
              onChange={(e) => setVideo(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Learning Blog / Notes</label>

            <textarea
              placeholder="Enter learning notes or blog..."
              value={blog}
              onChange={(e) => setBlog(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Learning Image URL</label>

            <input
              type="url"
              placeholder="Enter image URL"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>
              Attach Learning Material (PDF / Document / Image)
            </label>

            <input
              key={fileInputKey}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.zip,.jpg,.jpeg,.png,.webp"
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
            />

            {file && (
              <small
                style={{
                  color: "#2563eb",
                  display: "block",
                  marginTop: "4px",
                }}
              >
                Selected file: {file.name} (
                {(file.size / 1024 / 1024).toFixed(2)} MB)
              </small>
            )}
          </div>

          <button
            type="submit"
            className="add-skill-submit"
            disabled={loading}
          >
            {loading ? "Adding Skill..." : "Add Skill"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default AddSkill;
