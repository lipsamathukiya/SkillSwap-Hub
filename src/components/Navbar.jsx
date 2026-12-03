
import { useEffect, useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import "../App.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [user, setUser] = useState(() =>
    JSON.parse(sessionStorage.getItem("user") || "null")
  );

  const location = useLocation();
  const navigate = useNavigate();

  // UPDATE USER LOGIN STATUS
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

  // CLOSE MENU AND UPDATE USER ON ROUTE CHANGE
  useEffect(() => {
    setUser(JSON.parse(sessionStorage.getItem("user") || "null"));
    setMenuOpen(false);
  }, [location.pathname]);

  // HIDE NAVBAR ON ADMIN PAGES
  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  // ACTIVE LINK CLASS
  const activeClass = ({ isActive }) =>
    isActive ? "active" : "";

  // PROFILE IMAGE
  const profileImage = user?.profileImage;

  const imageUrl = profileImage
    ? profileImage.startsWith("http")
      ? profileImage
      : `https://skillswap-hub-8sp1.onrender.com${profileImage}`
    : "";

  // LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem("user");
    setUser(null);
    setMenuOpen(false);

    window.dispatchEvent(new Event("authChange"));

    navigate("/");
  };

  // CLOSE MOBILE MENU
  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* LOGO LEFT */}

        <Link to="/" className="nav-logo" onClick={closeMenu}>
          <img src="/img/logo.png" alt="SkillSwap Hub Logo" />
        </Link>

        {/* MENU CENTER */}

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>

          <NavLink
            to="/"
            end
            className={activeClass}
            onClick={closeMenu}
          >
            Home
          </NavLink>

          <NavLink
            to="/explore"
            className={activeClass}
            onClick={closeMenu}
          >
            Explore Skills
          </NavLink>

          {user && (
            <>
              <NavLink
                to="/add-skill"
                className={activeClass}
                onClick={closeMenu}
              >
                Add Skill
              </NavLink>

              <NavLink
                to="/profile"
                className={activeClass}
                onClick={closeMenu}
              >
                My Profile
              </NavLink>

              <NavLink
                to="/requests"
                className={activeClass}
                onClick={closeMenu}
              >
                My Requests
              </NavLink>
            </>
          )}

          {/* MOBILE LOGIN AND SIGNUP */}

          {!user && (
            <div className="mobile-auth-buttons">

              <Link
                to="/login"
                className="nav-login-btn"
                onClick={closeMenu}
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="nav-signup-btn"
                onClick={closeMenu}
              >
                Sign Up
              </Link>

            </div>
          )}

          {/* MOBILE LOGOUT */}

          {user && (
            <div className="mobile-logout-section">

              <button
                className="nav-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>
          )}

        </div>

        {/* DESKTOP RIGHT SECTION */}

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
