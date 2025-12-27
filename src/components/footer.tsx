import type { FunctionComponent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../css/footer.css";

interface FooterProps { }

const Footer: FunctionComponent<FooterProps> = () => {
    const { state } = useAuth();
    const isLoggedIn = !!state.token;

    return (
        <footer>
            <div className="footer-container">
                <div className="footer-section">
                    <h3>Helpdesk</h3>
                    <p>Your trusted support system</p>
                </div>

                <div className="footer-section">
                    <h4>Quick Links</h4>
                    <div className="footer-links">
                        <Link to="/">Home</Link>

                        {isLoggedIn && (
                            <>
                                <Link to="/tickets">Tickets</Link>
                                <Link to="/dashboard">Dashboard</Link>
                            </>
                        )}
                        <Link to="/help">Help Center</Link>
                    </div>
                </div>

                <div className="footer-section">
                    <h4>Support</h4>
                    <div className="footer-links">
                        <Link to="/contact">Contact</Link>
                        <Link to="/about">About</Link>
                        <Link to="/faq">FAQ</Link>
                        <Link to="/terms">Terms</Link>
                    </div>
                </div>

                <div className="footer-section">
                    <h4>Account</h4>
                    <div className="footer-links">
                        {!isLoggedIn ? (
                            <>
                                <Link to="/login">Login</Link>
                                <Link to="/register">Register</Link>
                            </>
                        ) : (
                            <Link to="/profile">Profile</Link>
                        )}
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; 2025 Helpdesk. All rights reserved.</p>
            </div>
        </footer>
    );
}

export default Footer;