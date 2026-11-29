
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../App.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [user, setUser] = useState(() =>
    JSON.parse(sessionStorage.getItem("user") || "null")
  );

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const updateUser = () => {
      setUser(JSON.parse(sessionStorage.getItem("user") || "null"));
    };

    window.addEventListener("userUpdated", updateUser);
    window.addEventListener("authChange", updateUser);

    return () => {
      window.removeEventListener("userUpdated", updateUser);
      window.removeEventListener("authChange", updateUser);
    };
  }, []);

  useEffect(() => {
    setUser(JSON.parse(sessionStorage.getItem("user") || "null"));
    setMenuOpen(false);
  }, [location.pathname]);

  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  const profileImage = user?.profileImage;

  const imageUrl = profileImage
    ? profileImage.startsWith("http")
      ? profileImage
      : `http://localhost:5000${profileImage}`
    : "";

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    setUser(null);
    setMenuOpen(false);
    window.dispatchEvent(new Event("authChange"));
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* LOGO LEFT */}
        <Link to="/" className="nav-logo">
          <img src="/img/logo.png" alt="SkillSwap Hub Logo" />
        </Link>

        {/* MENU CENTER */}
        <div className={`nav-links ${menuOpen ? "active" : ""}`}>

          <Link to="/" onClick={() => setMenuOpen(false)}>
            Home
          </Link>

          <Link to="/explore" onClick={() => setMenuOpen(false)}>
            Explore Skills
          </Link>

          {user && (
            <>
              <Link to="/add-skill" onClick={() => setMenuOpen(false)}>
                Add Skill
              </Link>

              <Link to="/profile" onClick={() => setMenuOpen(false)}>
                My Profile
              </Link>

              <Link to="/requests" onClick={() => setMenuOpen(false)}>
                My Requests
              </Link>
            </>
          )}
        </div>

        {/* BUTTONS RIGHT */}
        <div className="nav-right">

          {!user ? (
            <div className="nav-auth-buttons">
              <Link to="/login" className="nav-login-btn">
                Login
              </Link>

              <Link to="/signup" className="nav-signup-btn">
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="nav-user-section">

              <Link to="/profile" className="nav-user">

                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="User"
                    className="nav-user-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="nav-user-fallback">
                    {(user.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}

                <span className="nav-user-name">
                  {user.name}
                </span>

              </Link>

              <button
                className="nav-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>
          )}
        </div>

        {/* MOBILE MENU ICON */}
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`}></i>
        </button>

      </div>
    </nav>
  );
}

export default Navbar;
