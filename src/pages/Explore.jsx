
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Explore() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [skills, setSkills] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [skillsResponse, coursesResponse] = await Promise.all([
        fetch("https://skillswap-hub-8sp1.onrender.com/api/skills"),
        fetch("https://skillswap-hub-8sp1.onrender.com/api/courses"),
      ]);

      const skillsData = await skillsResponse.json();
      const coursesData = await coursesResponse.json();

      if (skillsResponse.ok) {
        setSkills(
          Array.isArray(skillsData)
            ? skillsData
            : skillsData.skills || []
        );
      }

      if (coursesResponse.ok) {
        setCourses(
          Array.isArray(coursesData)
            ? coursesData
            : coursesData.courses || []
        );
      }
    } catch (error) {
      console.log("Explore Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  }

  // Search User Skills
  const filteredSkills = skills.filter((skill) => {
    const searchText = search.toLowerCase();

    return (
      (skill.title || skill.name || "").toLowerCase().includes(searchText) ||
      (skill.category || "").toLowerCase().includes(searchText) ||
      (skill.description || "").toLowerCase().includes(searchText) ||
      (skill.user?.name || skill.userName || "")
        .toLowerCase()
        .includes(searchText)
    );
  });

  // Search Admin Courses
  const filteredCourses = courses.filter((course) => {
    const searchText = search.toLowerCase();

    return (
      (course.title || "").toLowerCase().includes(searchText) ||
      (course.category || "").toLowerCase().includes(searchText) ||
      (course.description || "").toLowerCase().includes(searchText) ||
      (course.level || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="explore-page">

      {/* Heading */}
      <div className="explore-heading">
        <h1>Explore Skills & Courses</h1>

        <p>
          Find skills and courses to learn something new
          and grow your knowledge.
        </p>
      </div>

      {/* Search */}
      <div className="explore-search">
        <input
          type="text"
          placeholder="Search skills or courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="explore-loading">Loading skills and courses...</p>
      ) : (
        <>
          {/* USER SKILLS */}
          <section className="explore-section">

            <div className="explore-section-heading">
              <h2>Community Skills</h2>

              <p>
                Learn skills shared by our community members.
              </p>
            </div>

            {filteredSkills.length === 0 ? (
              <p className="explore-empty">
                No community skills found.
              </p>
            ) : (
              <div className="explore-cards">

                {filteredSkills.map((skill) => (
                  <div className="explore-card" key={skill._id}>

                    <div className="explore-card-top">
                      <span className="explore-badge">
                        Community Skill
                      </span>
                    </div>

                    <h3>{skill.title || skill.name}</h3>

                    <p className="explore-provider">
                      <strong>Provider:</strong>{" "}
                      {skill.user?.name ||
                        skill.userName ||
                        "Skill Provider"}
                    </p>

                    <p className="explore-description">
                      {skill.description || "No description available."}
                    </p>

                    <div className="explore-card-info">
                      <span>
                        <strong>Category:</strong>{" "}
                        {skill.category || "Other"}
                      </span>

                      <span>
                        <strong>Level:</strong>{" "}
                        {skill.level || "Not specified"}
                      </span>
                    </div>

                    <button
                      className="explore-details-btn"
                      onClick={() =>
                        navigate("/skill-details", {
                          state: {
                            skill: {
                              ...skill,
                              isAdminCourse: false,
                            },
                          },
                        })
                      }
                    >
                      Explore Skill
                    </button>

                  </div>
                ))}

              </div>
            )}
          </section>

          {/* ADMIN COURSES */}
          <section className="explore-section">

            <div className="explore-section-heading">
              <h2>Official Courses</h2>

              <p>
                Explore courses provided by SkillSwap Hub.
              </p>
            </div>

            {filteredCourses.length === 0 ? (
              <p className="explore-empty">
                No official courses found.
              </p>
            ) : (
              <div className="explore-cards">

                {filteredCourses.map((course) => (
                  <div className="explore-card" key={course._id}>

                    <div className="explore-card-top">
                      <span className="explore-badge official-badge">
                        Official Course
                      </span>
                    </div>

                    <h3>{course.title}</h3>

                    <p className="explore-provider">
                      <strong>Provider:</strong> Official Course
                    </p>

                    <p className="explore-description">
                      {course.description ||
                        "Start learning this course with SkillSwap Hub."}
                    </p>

                    <div className="explore-card-info">
                      <span>
                        <strong>Category:</strong>{" "}
                        {course.category || "Other"}
                      </span>

                      <span>
                        <strong>Level:</strong>{" "}
                        {course.level || "Beginner"}
                      </span>
                    </div>

                    <button
                      className="explore-details-btn"
                      onClick={() =>
                        navigate("/skill-details", {
                          state: {
                            skill: {
                              ...course,
                              isAdminCourse: true,
                            },
                          },
                        })
                      }
                    >
                      Explore Course
                    </button>

                  </div>
                ))}

              </div>
            )}
          </section>
        </>
      )}

    </div>
  );
}

export default Explore;
