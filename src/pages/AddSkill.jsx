
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddSkill() {
  const [skillName, setSkillName] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState("");
  const [blog, setBlog] = useState("");
  const [image, setImage] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    const user = JSON.parse(sessionStorage.getItem("user") || "null");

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

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", skillName);
      formData.append("category", category);
      formData.append("level", level);
      formData.append("description", description);
      formData.append("video", video);
      formData.append("blog", blog);
      formData.append("image", image);
      formData.append("user", userId);
      formData.append("userName", user.name || "");

      if (file) {
        formData.append("file", file);
      }

      const response = await fetch(
        "https://skillswap-hub-8sp1.onrender.com/api/skills",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add skill");
      }

      alert("Skill added successfully!");

      setSkillName("");
      setCategory("");
      setLevel("");
      setDescription("");
      setVideo("");
      setBlog("");
      setImage("");
      setFile(null);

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
          <p>Share your knowledge and skills with our community</p>
        </div>

        <form className="add-skill-form" onSubmit={handleSubmit}>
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
              placeholder="Enter YouTube video link (e.g. https://www.youtube.com/watch?v=...)"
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

          {/* File Upload for PDFs, documents, images, learning materials */}
          <div className="form-group">
            <label>Attach Learning Material (PDF, Document, Notes, or Image)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.zip,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files[0])}
            />
            {file && (
              <small style={{ color: "#2563eb", marginTop: "4px", display: "block" }}>
                Selected file: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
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
