
import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-about">
                    <div className="footer-brand">
                        <img src="/img/logo.png" alt="SkillSwap Hub Logo" />
                    </div>

                    <p>
                        SkillSwap Hub is a platform where people can
                        learn new skills and share their knowledge
                        with others.
                    </p>
                </div>

                <div className="footer-links">
                    <h3>Quick Links</h3>
                    <Link to="/">Home</Link>
                    <Link to="/explore">Explore Skills</Link>
                    <Link to="/add-skill">Add Skill</Link>
                    <Link to="/profile">My Profile</Link>
                </div>

                <div className="footer-account">
                    <h3>Account</h3>
                    <Link to="/login">Login</Link>
                    <Link to="/signup">Sign Up</Link>
                    <Link to="/requests">My Requests</Link>
                </div>

                <div className="footer-contact">
                    <h3>Contact Us</h3>
                    <p>Email: skillswaphub@gmail.com</p>
                    <p>Learn, Share & Grow Together!</p>
                </div>

            </div>

            <div className="footer-bottom">

                <div className="footer-social">
                    <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                        <i className="fa-brands fa-instagram"></i>
                    </a>

                    <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
                        <i className="fa-brands fa-facebook"></i>
                    </a>

                    <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">
                        <i className="fa-brands fa-linkedin"></i>
                    </a>

                    <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
                        <i className="fa-brands fa-youtube"></i>
                    </a>
                </div>

                <div className="footer-connected">
                    <p>
                        Stay Connected – Learn, Share & Grow Together with SkillSwap Hub!
                    </p>
                </div>

            </div>
        </footer>
    );
}

export default Footer;
