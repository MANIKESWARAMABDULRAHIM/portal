import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <BrandLogo />
            <p style={{ fontSize: "0.92rem", maxWidth: 320 }}>
              Breaking Boundaries. Building Digital Futures. Engineering intelligent platforms, cloud
              architectures, and transparent client delivery systems.
            </p>
          </div>

          <div>
            <div className="footer-heading">Navigation</div>
            <ul className="footer-list">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/about" className="footer-link">About BIT-BREAK</Link></li>
              <li><Link to="/services" className="footer-link">Services</Link></li>
              <li><Link to="/contact" className="footer-link">Contact</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Client Portal</div>
            <ul className="footer-list">
              <li><Link to="/login" className="footer-link">Sign In</Link></li>
              <li><Link to="/register" className="footer-link">Create Client Account</Link></li>
              <li><Link to="/services" className="footer-link">Project Solutions</Link></li>
              <li><Link to="/contact" className="footer-link">Book Discovery Call</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Connect</div>
            <ul className="footer-list">
              <li style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                <Mail size={15} color="#22d3ee" />
                hello@bit-break.io
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                <Phone size={15} color="#8b5cf6" />
                +1 (555) 234-8910
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                <MapPin size={15} color="#3b82f6" />
                San Francisco • Remote Global
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} BIT-BREAK Digital Solutions. All rights reserved.</span>
          <span>Dark-First Enterprise Architecture • Built for Velocity</span>
        </div>
      </div>
    </footer>
  );
}
