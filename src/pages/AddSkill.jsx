
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AddSkill() {
  const [skillName, setSkillName] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState("");
  const [blog, setBlog] = useState("");
  const [image, setImage] = useState("");

  // File states
  const [file, setFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);

  // Preview states
  const [imagePreview, setImagePreview] = useState("");
  const [videoPreview, setVideoPreview] = useState("");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Clean up preview URLs
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }

      if (videoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(videoPreview);
      }
    };
  }, [imagePreview, videoPreview]);

  // Select Image
  function handleImageChange(e) {
    const selectedImage = e.target.files?.[0];

    if (!selectedImage) return;

    if (!selectedImage.type.startsWith("image/")) {
      alert("Please select a valid image!");
      e.target.value = "";
      return;
    }

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(selectedImage);
    setImage("");
    setImagePreview(URL.createObjectURL(selectedImage));
  }

  // Select Video
  function handleVideoChange(e) {
    const selectedVideo = e.target.files?.[0];

    if (!selectedVideo) return;

    const allowedVideos = [
      "video/mp4",
      "video/webm",
      "video/ogg",
    ];

    if (!allowedVideos.includes(selectedVideo.type)) {
      alert("Please select MP4, WEBM or OGG video!");
      e.target.value = "";
      return;
    }

    if (videoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreview);
    }

    setVideoFile(selectedVideo);
    setVideo("");
    setVideoPreview(URL.createObjectURL(selectedVideo));
  }

  // Image URL
  function handleImageUrlChange(e) {
    const value = e.target.value;

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImage(value);
    setImageFile(null);
    setImagePreview(value);
  }

  // Video URL
  function handleVideoUrlChange(e) {
    const value = e.target.value;

    if (videoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreview);
    }

    setVideo(value);
    setVideoFile(null);
    setVideoPreview("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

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

      // Learning Material
      if (file) {
        formData.append("file", file);
      }

      // Local Image Upload
      if (imageFile) {
        formData.append("imageFile", imageFile);
      }

      // Local Video Upload
      if (videoFile) {
        formData.append("videoFile", videoFile);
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
      setImageFile(null);
      setVideoFile(null);

      setImagePreview("");
      setVideoPreview("");

      e.target.reset();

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

          {/* VIDEO URL */}
          <div className="form-group">
            <label>Learning Video URL</label>
            <input
              type="url"
              placeholder="Enter YouTube video link"
              value={video}
              onChange={handleVideoUrlChange}
            />
          </div>

          {/* VIDEO FILE UPLOAD */}
          <div className="form-group">
            <label>OR Choose Video</label>

            <input
              id="skillVideoInput"
              type="file"
              accept="video/mp4,video/webm,video/ogg"
              onChange={handleVideoChange}
            />

            {videoFile && (
              <small style={{ color: "#2563eb" }}>
                Selected Video: {videoFile.name}
              </small>
            )}

            {videoPreview && (
              <video
                src={videoPreview}
                controls
                style={{
                  width: "100%",
                  maxWidth: "400px",
                  marginTop: "12px",
                  borderRadius: "8px",
                }}
              />
            )}
          </div>

          <div className="form-group">
            <label>Learning Blog / Notes</label>
            <textarea
              placeholder="Enter learning notes or blog..."
              value={blog}
              onChange={(e) => setBlog(e.target.value)}
            />
          </div>

          {/* IMAGE URL */}
          <div className="form-group">
            <label>Learning Image URL</label>
            <input
              type="url"
              placeholder="Enter online image URL"
              value={image}
              onChange={handleImageUrlChange}
            />
          </div>

          {/* IMAGE FILE UPLOAD */}
          <div className="form-group">
            <label>OR Choose Image </label>

            <input
              id="skillImageInput"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            {imageFile && (
              <small style={{ color: "#2563eb" }}>
                Selected Image: {imageFile.name}
              </small>
            )}

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Skill Preview"
                style={{
                  width: "180px",
                  height: "130px",
                  objectFit: "cover",
                  marginTop: "12px",
                  borderRadius: "8px",
                }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
          </div>

          {/* LEARNING MATERIAL */}
          <div className="form-group">
            <label>
              Attach Learning Material (PDF, Document, Notes, or Image)
            </label>

            <input
              id="skillFileInput"
              type="file"
              accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.zip,.jpg,.jpeg,.png,.webp"
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
            />

            {file && (
              <small style={{ color: "#2563eb" }}>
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
