
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://skillswap-hub-8sp1.onrender.com/api/users/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Signup failed!");
        return;
      }

      alert("Account created successfully!");
      navigate("/login");
    } catch (error) {
      console.error("Signup fetch error:", error);
      setMessage("Unable to connect to server!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="signup-page">

      {/* Background Video */}
      <video className="signup-bg-video" autoPlay loop muted playsInline>
        <source src="/video/v3.mp4" type="video/mp4" />
      </video>

      <div className="signup-video-overlay"></div>

      <div className="signup-box">

        {/* Left Side */}
        <div className="signup-left">
          <h1>SkillSwap Hub</h1>

          <h2>Start Your Journey!</h2>

          <p>
            Join our community where skills are shared,
            knowledge grows and new opportunities begin.
          </p>

          <div className="signup-feature">
            <h3>Learn New Skills</h3>
            <p>Discover new knowledge from skilled people.</p>
          </div>

          <div className="signup-feature">
            <h3>Share Your Talent</h3>
            <p>Teach others what you already know.</p>
          </div>

          <div className="signup-feature">
            <h3>Grow Together</h3>
            <p>Connect with a community of learners.</p>
          </div>
        </div>

        {/* Right Side */}
        <div className="signup-right">

          <h2>Create Your Account</h2>
          <p>Fill in the details to get started.</p>

          <form onSubmit={handleSubmit} autoComplete="off">

            <div className="signup-input-group">
              <label>Full Name</label>

              <input
                type="text"
                name="signup-name"
                autoComplete="off"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="signup-input-group">
              <label>Email</label>

              <input
                type="email"
                name="signup-email"
                autoComplete="off"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="signup-input-group">
              <label>Password</label>

              <div className="signup-password-box">
                <input
                  type={showPassword ? "text" : "password"}
                  name="signup-password"
                  autoComplete="new-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="signup-show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {message && (
              <p className="signup-message">{message}</p>
            )}

            <button
              type="submit"
              className="signup-button"
              disabled={loading}
            >
              {loading ? "Please Wait..." : "Create Account"}
            </button>

          </form>

          <p className="signup-login-link">
            Already have an account? <Link to="/login">Login</Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Signup;
