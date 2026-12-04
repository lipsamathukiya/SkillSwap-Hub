
import { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader.jsx";

const API = "https://skillswap-hub-8sp1.onrender.com";

function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API}${image.startsWith("/") ? "" : "/"}${image}`;
}

function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // ADD COURSE STATES
  const [courseFile, setCourseFile] = useState(null);
  const [courseImage, setCourseImage] = useState(null);
  const [courseVideo, setCourseVideo] = useState(null);

  const [imagePreview, setImagePreview] = useState("");
  const [videoPreview, setVideoPreview] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    level: "Beginner",
    description: "",
    video: "",
    blog: "",
    image: "",
  });

  // EDIT COURSE STATES
  const [editingCourse, setEditingCourse] = useState(null);

  const [editFormData, setEditFormData] = useState({
    title: "",
    category: "",
    level: "Beginner",
    description: "",
    video: "",
    blog: "",
    image: "",
  });

  const [editCourseImage, setEditCourseImage] = useState(null);
  const [editCourseVideo, setEditCourseVideo] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [editVideoPreview, setEditVideoPreview] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  // FETCH COURSES
  async function fetchCourses() {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/courses`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch courses");
      }

      setCourses(
        Array.isArray(data) ? data : data.courses || []
      );
    } catch (error) {
      console.error("Fetch Courses Error:", error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // FORM CHANGE
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // ADD IMAGE FROM COMPUTER
  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Please select JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setCourseImage(file);
    setImagePreview(URL.createObjectURL(file));

    setFormData((prev) => ({
      ...prev,
      image: "",
    }));
  }

  // ADD ONLINE IMAGE URL
  function handleImageUrlChange(e) {
    const value = e.target.value;

    setFormData((prev) => ({
      ...prev,
      image: value,
    }));

    setCourseImage(null);
    setImagePreview(value);
  }

  // ADD VIDEO FROM COMPUTER
  function handleVideoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/ogg",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select MP4, WEBM or OGG video.");
      e.target.value = "";
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      alert("Video size must be less than 100 MB.");
      e.target.value = "";
      return;
    }

    setCourseVideo(file);
    setVideoPreview(URL.createObjectURL(file));

    setFormData((prev) => ({
      ...prev,
      video: "",
    }));
  }

  // ADD VIDEO URL
  function handleVideoUrlChange(e) {
    const value = e.target.value;

    setFormData((prev) => ({
      ...prev,
      video: value,
    }));

    setCourseVideo(null);
    setVideoPreview("");

    const videoInput = document.getElementById("courseVideoInput");
    if (videoInput) videoInput.value = "";
  }

  // ADD COURSE
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    try {
      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value);
      });

      if (courseFile) {
        payload.append("file", courseFile);
      }

      if (courseImage) {
        payload.append("courseImage", courseImage);
      }

      if (courseVideo) {
        payload.append("courseVideo", courseVideo);
      }

      const response = await fetch(`${API}/api/courses`, {
        method: "POST",
        body: payload,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add course");
      }

      setMessage("Course added successfully!");

      setFormData({
        title: "",
        category: "",
        level: "Beginner",
        description: "",
        video: "",
        blog: "",
        image: "",
      });

      setCourseFile(null);
      setCourseImage(null);
      setCourseVideo(null);
      setImagePreview("");
      setVideoPreview("");

      document.getElementById("courseImageInput").value = "";
      document.getElementById("courseFileInput").value = "";
      document.getElementById("courseVideoInput").value = "";

      await fetchCourses();
    } catch (error) {
      console.error("Add Course Error:", error);
      setMessage(error.message || "Unable to add course");
    }
  }

  // DELETE COURSE
  async function handleDeleteCourse(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this course?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API}/api/courses/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete course");
      }

      setCourses((prev) =>
        prev.filter((course) => course._id !== id)
      );

      alert("Course deleted successfully!");
    } catch (error) {
      console.error("Delete Course Error:", error);
      alert(error.message || "Unable to delete course");
    }
  }

  // OPEN EDIT MODAL
  function openEditModal(course) {
    setEditingCourse(course);

    setEditFormData({
      title: course.title || "",
      category: course.category || "",
      level: course.level || "Beginner",
      description: course.description || "",
      video: course.video || "",
      blog: course.blog || "",
      image: course.image || "",
    });

    setEditCourseImage(null);
    setEditCourseVideo(null);

    setEditImagePreview(getImageUrl(course.image));
    setEditVideoPreview("");
  }

  // EDIT IMAGE UPLOAD
  function handleEditImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Please select JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setEditCourseImage(file);
    setEditImagePreview(URL.createObjectURL(file));

    setEditFormData((prev) => ({
      ...prev,
      image: "",
    }));
  }

  // EDIT IMAGE URL
  function handleEditImageUrlChange(e) {
    const value = e.target.value;

    setEditFormData((prev) => ({
      ...prev,
      image: value,
    }));

    setEditCourseImage(null);
    setEditImagePreview(value);
  }

  // EDIT VIDEO UPLOAD
  function handleEditVideoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/ogg",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select MP4, WEBM or OGG video.");
      e.target.value = "";
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      alert("Video size must be less than 100 MB.");
      e.target.value = "";
      return;
    }

    setEditCourseVideo(file);
    setEditVideoPreview(URL.createObjectURL(file));

    setEditFormData((prev) => ({
      ...prev,
      video: "",
    }));
  }

  // EDIT VIDEO URL
  function handleEditVideoUrlChange(e) {
    const value = e.target.value;

    setEditFormData((prev) => ({
      ...prev,
      video: value,
    }));

    setEditCourseVideo(null);
    setEditVideoPreview("");

    const videoInput = document.getElementById("editCourseVideoInput");
    if (videoInput) videoInput.value = "";
  }

  // UPDATE COURSE
  async function handleUpdateCourse(e) {
    e.preventDefault();

    if (!editingCourse) return;

    try {
      const payload = new FormData();

      Object.entries(editFormData).forEach(([key, value]) => {
        payload.append(key, value);
      });

      if (editCourseImage) {
        payload.append("courseImage", editCourseImage);
      }

      if (editCourseVideo) {
        payload.append("courseVideo", editCourseVideo);
      }

      const response = await fetch(
        `${API}/api/courses/${editingCourse._id}`,
        {
          method: "PUT",
          body: payload,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update course");
      }

      setCourses((prev) =>
        prev.map((course) =>
          course._id === editingCourse._id
            ? data.course || { ...course, ...editFormData }
            : course
        )
      );

      setEditingCourse(null);
      setEditCourseImage(null);
      setEditCourseVideo(null);
      setEditImagePreview("");
      setEditVideoPreview("");

      alert("Course updated successfully!");
    } catch (error) {
      console.error("Update Course Error:", error);
      alert(error.message || "Failed to update course");
    }
  }

  return (
    <main className="admin-main">
      <AdminHeader
        title="Manage Courses"
        subtitle="Add, edit, view, and delete learning courses in MongoDB"
      />

      <div className="manage-courses-page">

        {/* ADD COURSE */}
        <section className="manage-courses-form">
          <h2>Add New Official Course</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="title"
              placeholder="Course Title"
              value={formData.title}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="category"
              placeholder="Course Category"
              value={formData.category}
              onChange={handleChange}
            />

            <select
              name="level"
              value={formData.level}
              onChange={handleChange}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <textarea
              name="description"
              placeholder="Course Description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
            />

            {/* COURSE VIDEO URL + CHOOSER */}
            <div className="course-video-section">
              <h3>Course Video</h3>

              <label>Enter Video URL</label>

              <input
                type="url"
                placeholder="Paste YouTube or video URL"
                value={formData.video}
                onChange={handleVideoUrlChange}
              />

              <p className="course-video-or">OR</p>

              <label htmlFor="courseVideoInput">
                Choose Video From Computer
              </label>

              <input
                id="courseVideoInput"
                type="file"
                accept="video/mp4,video/webm,video/ogg"
                onChange={handleVideoChange}
              />

              {courseVideo && (
                <p className="course-selected-file">
                  Selected: {courseVideo.name}
                </p>
              )}

              {videoPreview && (
                <video
                  src={videoPreview}
                  controls
                  className="course-video-preview"
                />
              )}
            </div>

            <textarea
              name="blog"
              placeholder="Learning Blog / Notes"
              value={formData.blog}
              onChange={handleChange}
              rows="5"
            />

            {/* COURSE IMAGE */}
            <div className="course-image-section">
              <h3>Course Image</h3>

              <label htmlFor="courseImageInput">
                Choose Image From Computer
              </label>

              <input
                id="courseImageInput"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
              />

              <p className="course-image-or">OR</p>

              <label>Enter Online Image URL</label>

              <input
                type="url"
                placeholder="https://example.com/image.jpg"
                value={formData.image}
                onChange={handleImageUrlChange}
              />

              {imagePreview && (
                <div className="course-image-preview-box">
                  <p>Image Preview</p>

                  <img
                    src={imagePreview}
                    alt="Course Preview"
                    className="course-image-preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            {/* COURSE MATERIAL */}
            <div className="course-file-field">
              <label>
                Attach Course Material (PDF, Document, Notes)
              </label>

              <input
                id="courseFileInput"
                type="file"
                onChange={(e) =>
                  setCourseFile(e.target.files?.[0] || null)
                }
              />
            </div>

            <button type="submit" className="course-submit-btn">
              Add Course
            </button>
          </form>

          {message && (
            <p className="manage-courses-message">{message}</p>
          )}
        </section>

        {/* ALL COURSES */}
        <section className="manage-courses-list">
          <h2>All Courses ({courses.length})</h2>

          {loading ? (
            <p>Loading courses from MongoDB...</p>
          ) : courses.length === 0 ? (
            <p>No courses added yet.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table courses-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Course Name</th>
                    <th>Category</th>
                    <th>Level</th>
                    <th>Material</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map((course) => (
                    <tr key={course._id}>
                      <td data-label="Image">
                        {course.image ? (
                          <img
                            src={getImageUrl(course.image)}
                            alt={course.title}
                            className="course-list-image"
                          />
                        ) : (
                          "-"
                        )}
                      </td>

                      <td data-label="Course Name">
                        <strong>{course.title}</strong>
                      </td>

                      <td data-label="Category">
                        {course.category || "-"}
                      </td>

                      <td data-label="Level">
                        {course.level}
                      </td>

                      <td data-label="Material">
                        {course.file ? (
                          <a
                            href={getImageUrl(course.file)}
                            target="_blank"
                            rel="noreferrer"
                            download
                          >
                            <i className="fa-solid fa-download"></i>{" "}
                            Download
                          </a>
                        ) : (
                          <span>None</span>
                        )}
                      </td>

                      <td data-label="Actions">
                        <div className="course-action-buttons">
                          <button
                            type="button"
                            className="manage-view-btn"
                            title="Edit Course"
                            onClick={() => openEditModal(course)}
                          >
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>

                          <button
                            type="button"
                            className="manage-delete-btn"
                            title="Delete Course"
                            onClick={() =>
                              handleDeleteCourse(course._id)
                            }
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* EDIT COURSE MODAL */}
      {editingCourse && (
        <div
          className="user-modal-overlay"
          onClick={() => setEditingCourse(null)}
        >
          <div
            className="user-modal course-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="user-modal-header">
              <h2>Edit Course</h2>

              <button
                type="button"
                className="user-modal-close"
                onClick={() => setEditingCourse(null)}
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={handleUpdateCourse}
              className="course-edit-form"
            >
              <input
                type="text"
                placeholder="Course Title"
                value={editFormData.title}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    title: e.target.value,
                  })
                }
                required
              />

              <input
                type="text"
                placeholder="Category"
                value={editFormData.category}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    category: e.target.value,
                  })
                }
              />

              <select
                value={editFormData.level}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    level: e.target.value,
                  })
                }
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <textarea
                placeholder="Description"
                rows="3"
                value={editFormData.description}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    description: e.target.value,
                  })
                }
              />

              {/* EDIT VIDEO URL + CHOOSER */}
              <div className="course-video-section">
                <h3>Course Video</h3>

                <label>Enter Video URL</label>

                <input
                  type="url"
                  placeholder="Paste YouTube or video URL"
                  value={editFormData.video}
                  onChange={handleEditVideoUrlChange}
                />

                <p className="course-video-or">OR</p>

                <label htmlFor="editCourseVideoInput">
                  Choose New Video From Computer
                </label>

                <input
                  id="editCourseVideoInput"
                  type="file"
                  accept="video/mp4,video/webm,video/ogg"
                  onChange={handleEditVideoChange}
                />

                {editCourseVideo && (
                  <p className="course-selected-file">
                    Selected: {editCourseVideo.name}
                  </p>
                )}

                {editVideoPreview && (
                  <video
                    src={editVideoPreview}
                    controls
                    className="course-video-preview"
                  />
                )}

                {!editVideoPreview && editFormData.video && (
                  <p className="course-current-value">
                    Existing video is saved. Enter a new URL or choose a new
                    video to replace it.
                  </p>
                )}
              </div>

              <textarea
                placeholder="Learning Blog / Notes"
                rows="5"
                value={editFormData.blog}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    blog: e.target.value,
                  })
                }
              />

              {/* EDIT COURSE IMAGE */}
              <div className="course-image-section">
                <h3>Change Course Image</h3>

                <label htmlFor="editCourseImageInput">
                  Choose New Image From Computer
                </label>

                <input
                  id="editCourseImageInput"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleEditImageChange}
                />

                <p className="course-image-or">OR</p>

                <label>Enter Online Image URL</label>

                <input
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={editFormData.image}
                  onChange={handleEditImageUrlChange}
                />

                {editImagePreview && (
                  <div className="course-image-preview-box">
                    <p>Image Preview</p>

                    <img
                      src={editImagePreview}
                      alt="Course Preview"
                      className="course-image-preview"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="course-edit-actions">
                <button type="submit" className="course-save-btn">
                  Save Changes
                </button>

                <button
                  type="button"
                  className="course-cancel-btn"
                  onClick={() => setEditingCourse(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default ManageCourses;
