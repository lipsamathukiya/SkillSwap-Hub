
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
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
        "https://skillswap-hub-8sp1.onrender.com/api/users/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Invalid email or password!");
        return;
      }

      const userData = data.user;

      // Keep admin and client sessions separate and scoped to this browser tab.
      // Logging in as admin must never overwrite or remove the client session.
      if (userData.role === "admin") {
        sessionStorage.setItem("admin", JSON.stringify(userData));
        window.dispatchEvent(new Event("adminAuthChange"));
        alert("Admin Login Successful!");
        navigate("/admin-dashboard", { replace: true });
      } else {
        sessionStorage.setItem("user", JSON.stringify(userData));
        window.dispatchEvent(new Event("authChange"));
        alert("Login Successful!");
        navigate("/profile", { replace: true });
      }
    } catch (error) {
      console.error("Login fetch error:", error);
      setMessage("Unable to connect to server!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">

      {/* Background Video */}
      <video className="login-video" autoPlay muted loop playsInline>
        <source src="/video/v1.mp4" type="video/mp4" />
      </video>

      {/* Video Overlay */}
      <div className="login-overlay"></div>

      {/* Login Card */}
      <div className="login-card">

        {/* Brand */}
        <div className="login-brand">
          <div className="login-logo">S</div>
          <h2>SkillSwap Hub</h2>
        </div>

        {/* Heading */}
        <div className="login-heading">
          <span>WELCOME BACK</span>
          <h1>Login to Your Account</h1>
          <p>
            Learn new skills. Share your knowledge.
            Grow together.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} autoComplete="off">

          {/* Email */}
          <div className="login-input-group">
            <label>Email Address</label>

            <input
              type="email"
              name="user-email"
              autoComplete="off"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="login-input-group">
            <label>Password</label>

            <div className="login-password-box">
              <input
                type={showPassword ? "text" : "password"}
                name="user-password"
                autoComplete="new-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {message && (
            <p className="login-message">{message}</p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Please Wait..." : "Login"}
            {!loading && <span> →</span>}
          </button>

        </form>

        {/* Signup Link */}
        <div className="login-signup">
          Don't have an account?
          <Link to="/signup"> Create Account</Link>
        </div>

        {/* Bottom Text */}
        <div className="login-bottom">
          LEARN • SHARE • GROW
        </div>

      </div>
    </div>
  );
}

export default Login;