
import { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader.jsx";

const API = "https://skillswap-hub-8sp1.onrender.com";

function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseFile, setCourseFile] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    level: "Beginner",
    description: "",
    video: "",
    blog: "",
    image: "",
  });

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

      setCourses(data.courses || []);
    } catch (error) {
      console.log("Fetch Courses Error:", error);
      setMessage(error.message || "Unable to load courses");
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

      const fileInput = document.getElementById("course-material");
      if (fileInput) fileInput.value = "";

      fetchCourses();
    } catch (error) {
      console.log("Add Course Error:", error);
      setMessage(error.message || "Unable to add course");
    }
  }

  // DELETE COURSE
  const handleDeleteCourse = async (id) => {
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
      alert(error.message || "Unable to delete course!");
    }
  };

  // OPEN EDIT MODAL
  const openEditModal = (course) => {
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
  };

  // UPDATE COURSE
  const handleUpdateCourse = async (e) => {
    e.preventDefault();

    if (!editingCourse) return;

    try {
      const response = await fetch(
        `${API}/api/courses/${editingCourse._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editFormData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update course");
      }

      setCourses((prev) =>
        prev.map((course) =>
          course._id === editingCourse._id
            ? data.course
            : course
        )
      );

      setEditingCourse(null);
      alert("Course updated successfully!");
    } catch (error) {
      console.error("Update Course Error:", error);
      alert(error.message || "Failed to update course");
    }
  };

  return (
    <main className="admin-main manage-courses-page">
      {/* HEADER */}
      <AdminHeader
        title="Manage Courses"
        subtitle="Add, edit, view, and delete learning courses in MongoDB"
      />

      {/* ADD COURSE FORM */}
      <section className="manage-courses-form">
        <h2>
          <i className="fa-solid fa-circle-plus"></i> Add New Official Course
        </h2>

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

          <input
            type="url"
            name="video"
            placeholder="Learning Video URL (YouTube Link)"
            value={formData.video}
            onChange={handleChange}
          />

          <textarea
            name="blog"
            placeholder="Learning Blog / Notes"
            value={formData.blog}
            onChange={handleChange}
            rows="5"
          />

          <input
            type="url"
            name="image"
            placeholder="Learning Image URL"
            value={formData.image}
            onChange={handleChange}
          />

          {/* COURSE FILE */}
          <div className="course-file-input">
            <label htmlFor="course-material">
              Attach Course Material (PDF, Document, Notes)
            </label>

            <input
              id="course-material"
              type="file"
              onChange={(e) =>
                setCourseFile(e.target.files[0] || null)
              }
            />
          </div>

          <button type="submit" className="course-submit-btn">
            <i className="fa-solid fa-plus"></i> Add Course
          </button>
        </form>

        {message && (
          <p className="manage-courses-message">{message}</p>
        )}
      </section>

      {/* COURSE LIST */}
      <section className="manage-courses-list">
        <h2>
          <i className="fa-solid fa-book-open"></i> All Courses (
          {courses.length})
        </h2>

        {loading ? (
          <p className="course-loading">
            Loading courses from MongoDB...
          </p>
        ) : courses.length === 0 ? (
          <p className="course-empty">
            No courses added yet.
          </p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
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
                    <td>
                      <strong>{course.title}</strong>
                    </td>

                    <td>{course.category || "-"}</td>

                    <td>{course.level}</td>

                    <td>
                      {course.file ? (
                        <a
                          href={`${API}${course.file}`}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="course-download-link"
                        >
                          <i className="fa-solid fa-download"></i>{" "}
                          Download
                        </a>
                      ) : (
                        <span className="course-no-file">
                          None
                        </span>
                      )}
                    </td>

                    <td>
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

              <input
                type="url"
                placeholder="Learning Video URL"
                value={editFormData.video}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    video: e.target.value,
                  })
                }
              />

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

              <input
                type="url"
                placeholder="Learning Image URL"
                value={editFormData.image}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    image: e.target.value,
                  })
                }
              />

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
