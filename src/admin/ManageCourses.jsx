
import { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader.jsx";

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

  async function fetchCourses() {
    try {
      setLoading(true);

      const response = await fetch(
        "https://skillswap-hub-8sp1.onrender.com/api/courses"
      );

      const data = await response.json();

      if (response.ok) {
        setCourses(data.courses || []);
      }
    } catch (error) {
      console.log("Fetch Courses Error:", error);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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

      const response = await fetch(
        "https://skillswap-hub-8sp1.onrender.com/api/courses",
        {
          method: "POST",
          body: payload,
        }
      );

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
      const res = await fetch(
        `https://skillswap-hub-8sp1.onrender.com/api/courses/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        throw new Error("Failed to delete course");
      }

      setCourses((prev) =>
        prev.filter((course) => course._id !== id)
      );

      alert("Course deleted successfully!");
    } catch (error) {
      console.error("Delete Course Error:", error);
      alert("Unable to delete course!");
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
      const res = await fetch(
        `https://skillswap-hub-8sp1.onrender.com/api/courses/${editingCourse._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editFormData),
        }
      );

      const data = await res.json();

      if (!res.ok) {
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
      alert(error.message || "Failed to update course");
    }
  };

  return (
    <main className="admin-main">
      <AdminHeader
        title="Manage Courses"
        subtitle="Add, edit, view, and delete learning courses in MongoDB"
      />

      <div
        className="manage-courses-page"
        style={{
          display: "block",
          minHeight: "auto",
          background: "transparent",
          width: "100%",
        }}
      >
        {/* ADD COURSE FORM */}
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

            {/* VIDEO */}
            <input
              type="url"
              name="video"
              placeholder="Learning Video URL (YouTube Link)"
              value={formData.video}
              onChange={handleChange}
            />

            {/* BLOG */}
            <textarea
              name="blog"
              placeholder="Learning Blog / Notes"
              value={formData.blog}
              onChange={handleChange}
              rows="5"
            />

            {/* IMAGE */}
            <input
              type="url"
              name="image"
              placeholder="Learning Image URL"
              value={formData.image}
              onChange={handleChange}
            />

            {/* FILE */}
            <div style={{ margin: "10px 0" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  marginBottom: "4px",
                  fontWeight: "bold",
                }}
              >
                Attach Course Material (PDF, Document, Notes)
              </label>

              <input
                type="file"
                onChange={(e) =>
                  setCourseFile(e.target.files[0])
                }
                style={{ fontSize: "13px" }}
              />
            </div>

            <button type="submit">Add Course</button>
          </form>

          {message && (
            <p className="manage-courses-message">{message}</p>
          )}
        </section>

        {/* COURSE LIST */}
        <section className="manage-courses-list">
          <h2>All Courses ({courses.length})</h2>

          {loading ? (
            <p>Loading courses from MongoDB...</p>
          ) : courses.length === 0 ? (
            <p>No courses added yet.</p>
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
                            href={`https://skillswap-hub-8sp1.onrender.com${course.file}`}
                            target="_blank"
                            rel="noreferrer"
                            download
                            style={{
                              color: "#2563eb",
                              fontWeight: "bold",
                              textDecoration: "none",
                            }}
                          >
                            <i className="fa-solid fa-download"></i>{" "}
                            Download
                          </a>
                        ) : (
                          <span style={{ color: "#94a3b8" }}>
                            None
                          </span>
                        )}
                      </td>

                      <td>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                          }}
                        >
                          <button
                            className="manage-view-btn"
                            title="Edit Course"
                            onClick={() =>
                              openEditModal(course)
                            }
                          >
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>

                          <button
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
            className="user-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "500px" }}
          >
            <div className="user-modal-header">
              <h2>Edit Course</h2>

              <button
                className="user-modal-close"
                onClick={() => setEditingCourse(null)}
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={handleUpdateCourse}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                marginTop: "15px",
              }}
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

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "10px",
                }}
              >
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    backgroundColor: "#2563eb",
                    color: "white",
                    border: "none",
                    padding: "10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  style={{
                    backgroundColor: "#f1f5f9",
                    color: "#64748b",
                    border: "1px solid #cbd5e1",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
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
