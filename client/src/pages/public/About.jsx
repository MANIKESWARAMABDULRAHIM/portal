import { Link } from "react-router-dom";
import { ArrowRight, Award, Cpu, Globe, ShieldCheck } from "lucide-react";
import Reveal from "../../components/common/Reveal";
import Tilt3DCard from "../../components/common/Tilt3DCard";

const PILLARS = [
  {
    icon: Cpu,
    title: "Full-Stack Depth",
    desc: "We architect cohesive systems across modern React frontends, hardened Node.js APIs, and normalized MySQL 8 data stores.",
  },
  {
    icon: ShieldCheck,
    title: "Security-First Discipline",
    desc: "Every release undergoes strict authentication, role-based access control, and input sanitization verification.",
  },
  {
    icon: Globe,
    title: "Transparent Operations",
    desc: "Clients never wonder where a project stands — milestones, progress, and consultations stay synchronized in real time.",
  },
  {
    icon: Award,
    title: "Long-Term Partnership",
    desc: "From initial discovery through post-launch scaling, BIT-BREAK remains embedded with your technical leadership.",
  },
];

export default function About() {
  return (
    <div className="page-enter">
      <section className="section bg-grid-pattern">
        <div className="container">
          <div className="cards-grid-2" style={{ alignItems: "center", gap: 40, marginBottom: 48 }}>
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="section-eyebrow hero-stagger-1">About BIT-BREAK</span>
              <h1 className="hero-title hero-stagger-2" style={{ fontSize: "clamp(2.1rem, 4vw, 3.2rem)" }}>
                We Engineer Systems That <span className="gradient-text">Move Businesses Forward</span>
              </h1>
              <p className="section-subtitle hero-stagger-3">
                BIT-BREAK is a technology and digital solutions studio uniting AI automation, enterprise web
                engineering, and structured client delivery governance.
              </p>
            </div>

            <Reveal>
              <div className="visual-showcase-frame" style={{ height: 320 }}>
                <img
                  src="/images/about-3d-architecture.jpg"
                  alt="BIT-BREAK 3-Layer Digital Architecture Mesh"
                  className="visual-showcase-img"
                />
                <div className="hero-core-scan" />
                <div className="visual-showcase-overlay">
                  <div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
                      TOPOLOGY // 3-LAYER STACK
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.98rem" }}>React • Node.js REST • MySQL 8</div>
                  </div>
                  <span className="status-badge badge-purple">Zero-Trust RBAC</span>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <div className="cards-grid-2" style={{ marginBottom: 42 }}>
              <Tilt3DCard className="glass-card glass-card-hover" style={{ padding: 30 }}>
                <h2 style={{ fontSize: "1.35rem", marginBottom: 12 }}>Our Mission</h2>
                <p>
                  To break conventional engineering bottlenecks by pairing high-velocity software architecture with a
                  dedicated digital portal where clients and engineering leads operate in complete alignment.
                </p>
              </Tilt3DCard>
              <Tilt3DCard className="glass-card glass-card-hover" style={{ padding: 30 }}>
                <h2 style={{ fontSize: "1.35rem", marginBottom: 12 }}>Our Architecture Standard</h2>
                <p>
                  Every BIT-BREAK solution follows a strict three-layer architecture — responsive client experience,
                  validated REST service layer, and ACID-compliant relational persistence.
                </p>
              </Tilt3DCard>
            </div>
          </Reveal>

          <div className="cards-grid-4" style={{ marginBottom: 44 }}>
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 75}>
                  <Tilt3DCard className="glass-card glass-card-hover feature-card" style={{ height: "100%" }}>
                    <div className="feature-icon-box">
                      <Icon size={20} />
                    </div>
                    <h3 style={{ fontSize: "1.08rem" }}>{item.title}</h3>
                    <p style={{ fontSize: "0.9rem" }}>{item.desc}</p>
                  </Tilt3DCard>
                </Reveal>
              );
            })}
          </div>

          <Reveal>
            <div className="glass-card glass-card-hover" style={{ padding: 34, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
              <div>
                <h3 style={{ fontSize: "1.35rem", marginBottom: 6 }}>Want to collaborate with BIT-BREAK?</h3>
                <p>Register for client portal access or speak directly with our solutions team.</p>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <Link to="/register" className="btn btn-primary">
                  Get Started <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="btn btn-secondary">Contact Us</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
