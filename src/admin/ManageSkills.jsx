
import { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader.jsx";

function ManageSkills() {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://skillswap-hub-8sp1.onrender.com/api/skills"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch skills");
      }

      setSkills(Array.isArray(data) ? data : data.skills || []);
    } catch (error) {
      console.error("Fetch Skills Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteSkill = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this skill from MongoDB?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://skillswap-hub-8sp1.onrender.com/api/skills/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete skill");
      }

      setSkills((prev) =>
        prev.filter((skill) => skill._id !== id)
      );

      setSelectedSkill(null);
      alert("Skill deleted successfully from MongoDB!");
    } catch (error) {
      console.error("Delete Skill Error:", error);
      alert("Unable to delete skill!");
    }
  };

  const filteredSkills = skills.filter((skill) => {
    const skillName = skill.title || skill.name || skill.skillName || "";
    const category = skill.category || "";
    const level = skill.level || "";
    const addedBy = skill.user?.name || skill.userName || "";

    return (
      skillName.toLowerCase().includes(search.toLowerCase()) ||
      category.toLowerCase().includes(search.toLowerCase()) ||
      level.toLowerCase().includes(search.toLowerCase()) ||
      addedBy.toLowerCase().includes(search.toLowerCase())
    );
  });

  const getSkillName = (skill) =>
    skill.title || skill.name || skill.skillName || "Unnamed Skill";

  const getProviderName = (skill) =>
    skill.user?.name ||
    skill.userName ||
    skill.providerName ||
    "Not available";

  return (
    <main className="admin-main manage-skills-page">

      <AdminHeader
        title="Manage Skills"
        subtitle="View, inspect, and manage all community skills stored in MongoDB"
        action={
          <div className="skills-count">
            Total Skills: {skills.length}
          </div>
        }
      />

      <div className="manage-skills-content">

        {/* SEARCH */}
        <div className="skills-search-box">
          <i className="fa-solid fa-magnifying-glass"></i>

          <input
            type="text"
            placeholder="Search by title, category, level, or provider..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* SKILLS TABLE */}
        <div className="skills-table-container">

          {loading ? (
            <p className="skills-message">
              Loading skills from MongoDB...
            </p>
          ) : filteredSkills.length === 0 ? (
            <p className="skills-message">
              No skills found.
            </p>
          ) : (
            <table className="skills-table">
              <thead>
                <tr>
                  <th>Skill Name</th>
                  <th>Category</th>
                  <th>Level</th>
                  <th>Added By</th>
                  <th>Material</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSkills.map((skill) => (
                  <tr key={skill._id}>
                    <td data-label="Skill Name">
                      <strong>{getSkillName(skill)}</strong>
                    </td>

                    <td data-label="Category">
                      {skill.category || "Not available"}
                    </td>

                    <td data-label="Level">
                      {skill.level || "Not available"}
                    </td>

                    <td data-label="Added By">
                      {getProviderName(skill)}
                    </td>

                    <td data-label="Material">
                      {skill.file ? (
                        <a
                          href={`https://skillswap-hub-8sp1.onrender.com${skill.file}`}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="skill-file-link"
                        >
                          <i className="fa-solid fa-paperclip"></i>
                          File
                        </a>
                      ) : (
                        <span className="no-material">-</span>
                      )}
                    </td>

                    <td data-label="Actions">
                      <div className="manage-skill-actions">

                        <button
                          className="skill-view-btn"
                          onClick={() => setSelectedSkill(skill)}
                          title="View Skill Details"
                        >
                          <i className="fa-solid fa-eye"></i>
                        </button>

                        <button
                          className="skill-delete-btn"
                          onClick={() => deleteSkill(skill._id)}
                          title="Delete Skill"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>
      </div>

      {/* SKILL DETAILS MODAL */}
      {selectedSkill && (
        <div
          className="skill-modal-overlay"
          onClick={() => setSelectedSkill(null)}
        >
          <div
            className="skill-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="skill-modal-header">
              <h2>Skill Details</h2>

              <button
                className="skill-modal-close"
                onClick={() => setSelectedSkill(null)}
              >
                &times;
              </button>
            </div>

            <div className="skill-modal-body">

              <div className="skill-detail-row">
                <strong>Skill Name:</strong>
                <span>{getSkillName(selectedSkill)}</span>
              </div>

              <div className="skill-detail-row">
                <strong>Category:</strong>
                <span>{selectedSkill.category || "Not available"}</span>
              </div>

              <div className="skill-detail-row">
                <strong>Level:</strong>
                <span>{selectedSkill.level || "Not available"}</span>
              </div>

              <div className="skill-detail-row">
                <strong>Added By:</strong>
                <span>{getProviderName(selectedSkill)}</span>
              </div>

              <div className="skill-detail-row">
                <strong>Description:</strong>
                <span>
                  {selectedSkill.description || "Not available"}
                </span>
              </div>

              {selectedSkill.video && (
                <div className="skill-detail-row">
                  <strong>Video Link:</strong>
                  <a
                    href={selectedSkill.video}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Video Link
                  </a>
                </div>
              )}

              {selectedSkill.blog && (
                <div className="skill-detail-row">
                  <strong>Blog:</strong>
                  <span>{selectedSkill.blog}</span>
                </div>
              )}

              {selectedSkill.image && (
                <div className="skill-detail-row">
                  <strong>Image:</strong>
                  <a
                    href={`https://skillswap-hub-8sp1.onrender.com${selectedSkill.image}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Image
                  </a>
                </div>
              )}

              {selectedSkill.file && (
                <div className="skill-detail-row">
                  <strong>Attached File:</strong>
                  <a
                    href={`https://skillswap-hub-8sp1.onrender.com${selectedSkill.file}`}
                    target="_blank"
                    rel="noreferrer"
                    download
                  >
                    <i className="fa-solid fa-download"></i>
                    {selectedSkill.fileName || "Download Attached Material"}
                  </a>
                </div>
              )}

              <div className="skill-detail-row">
                <strong>Added Date:</strong>
                <span>
                  {selectedSkill.createdAt
                    ? new Date(selectedSkill.createdAt).toLocaleDateString()
                    : "Not available"}
                </span>
              </div>

            </div>

            <button
              className="skill-modal-done"
              onClick={() => setSelectedSkill(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </main>
  );
}

export default ManageSkills;
