
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Home() {
  const navigate = useNavigate();

  const [skills, setSkills] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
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
      console.log("Fetch Home Data Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSkillIcon = (category) => {
    const icons = {
      Programming: "fa-code",
      Design: "fa-palette",
      Art: "fa-paintbrush",
      Language: "fa-language",
      Marketing: "fa-bullhorn",
      Music: "fa-music",
      Photography: "fa-camera",
      Other: "fa-lightbulb",
    };

    return icons[category] || "fa-lightbulb";
  };

  // Admin Courses first, then User Skills
  const popularSkills = [
    ...courses.map((course) => ({
      ...course,
      isAdminCourse: true,
    })),
    ...skills,
  ]
    .filter(
      (skill, index, arr) =>
        arr.findIndex(
          (item) =>
            item.title?.toLowerCase() ===
            skill.title?.toLowerCase()
        ) === index
    )
    .slice(0, 6);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">Welcome to SkillSwap Hub</span>

          <h1>
            Learn Something New.
            <span> Share What You Know.</span>
          </h1>

          <p>
            Connect with people, exchange your skills and learn
            something new every day. Share your knowledge and
            grow together with our community.
          </p>

          <div className="hero-buttons">
            <button
              className="explore-btn"
              onClick={() =>
                document.getElementById("explore").scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              Explore Skills
            </button>

            <button
              className="addskill-btn"
              onClick={() => navigate("/add-skill")}
            >
              Share Your Skill
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <h3>{popularSkills.length}+</h3>
              <p>Skills</p>
            </div>

            <div>
              <h3>1,000+</h3>
              <p>Learners</p>
            </div>

            <div>
              <h3>200+</h3>
              <p>Skill Sharers</p>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img src="/img/hero1.png" alt="Skill sharing illustration" />
        </div>
      </section>

      {/* Popular Skills Section */}
      <section className="popular-section" id="explore">
        <div className="section-heading">
          <span>Discover</span>
          <h2>Popular Skills</h2>
          <p>Explore courses and skills to start learning</p>
        </div>

        <div className="skill-cards">
          {loading ? (
            <p>Loading skills...</p>
          ) : popularSkills.length === 0 ? (
            <p>No skills available yet.</p>
          ) : (
            popularSkills.map((skill) => (
              <div className="skill-card" key={skill._id}>
                <i
                  className={`fa-solid ${getSkillIcon(skill.category)}`}
                ></i>

                <h3>{skill.title}</h3>

                <p>{skill.description}</p>

                {/* Provider */}
                <p>
                  <strong>Provider:</strong>{" "}
                  {skill.isAdminCourse
                    ? "Official Course"
                    : skill.user?.name ||
                      skill.userName ||
                      "Skill Provider"}
                </p>

                {/* Level */}
                <p>
                  <strong>Level:</strong> {skill.level}
                </p>

                {/* Explore Skill */}
                <button
                  onClick={() =>
                    navigate("/skill-details", {
                      state: {
                        skill: {
                          ...skill,
                          isAdminCourse: skill.isAdminCourse || false,
                        },
                      },
                    })
                  }
                >
                  Explore Skill
                </button>
              </div>
            ))
          )}
        </div>

        <button
          className="home-explore-all"
          onClick={() => navigate("/explore")}
        >
          View All Skills
        </button>
      </section>

      {/* How It Works */}
      <section className="home-how-section">
        <div className="home-extra-heading">
          <span>Simple Process</span>
          <h2>How SkillSwap Hub Works</h2>
          <p>Start your skill learning journey in just three steps.</p>
        </div>

        <div className="home-how-cards">
          <div className="home-how-card">
            <div className="home-how-icon">
              <i className="fa-solid fa-magnifying-glass"></i>
            </div>

            <h3>Explore Skills</h3>

            <p>
              Explore different skills and find something you want to learn.
            </p>
          </div>

          <div className="home-how-card">
            <div className="home-how-icon">
              <i className="fa-solid fa-paper-plane"></i>
            </div>

            <h3>Send Request</h3>

            <p>
              Send a learning request to the skill provider and connect with them.
            </p>
          </div>

          <div className="home-how-card">
            <div className="home-how-icon">
              <i className="fa-solid fa-graduation-cap"></i>
            </div>

            <h3>Start Learning</h3>

            <p>
              Start learning new skills and improve your knowledge with others.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose SkillSwap Hub */}
      <section className="home-why-section">
        <div className="home-extra-heading">
          <span>Our Benefits</span>
          <h2>Why Choose SkillSwap Hub?</h2>
          <p>Discover a simple and friendly way to learn and share skills.</p>
        </div>

        <div className="home-why-cards">
          <div className="home-why-card">
            <i className="fa-solid fa-users"></i>
            <h3>Community Learning</h3>
            <p>
              Connect with people who share knowledge and learning experiences.
            </p>
          </div>

          <div className="home-why-card">
            <i className="fa-solid fa-lightbulb"></i>
            <h3>Learn New Skills</h3>
            <p>
              Discover new skills and improve your abilities in different fields.
            </p>
          </div>

          <div className="home-why-card">
            <i className="fa-solid fa-share-nodes"></i>
            <h3>Share Knowledge</h3>
            <p>
              Share what you know and help others learn something new.
            </p>
          </div>

          <div className="home-why-card">
            <i className="fa-solid fa-chart-line"></i>
            <h3>Grow Together</h3>
            <p>
              Develop your skills and grow with our learning community.
            </p>
          </div>
        </div>
      </section>

      {/* Join Section */}
      <section className="home-join-section">
        <div className="home-join-content">
          <h2>Ready to Share and Learn?</h2>

          <p>
            Join SkillSwap Hub today and start exchanging knowledge,
            learning skills and growing together.
          </p>

          <button onClick={() => navigate("/signup")}>
            Join Our Community
          </button>
        </div>
      </section>
    </>
  );
}

export default Home;
