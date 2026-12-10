import { Link } from "react-router-dom";
import { ArrowRight, BrainCircuit, CalendarCheck2, CloudCog, Code2, Database, ShieldCheck } from "lucide-react";
import Reveal from "../../components/common/Reveal";
import Tilt3DCard from "../../components/common/Tilt3DCard";

const SERVICE_CATALOG = [
  {
    icon: BrainCircuit,
    title: "AI & Intelligent Automation",
    deliverables: ["Custom RAG & agent workflows", "Predictive telemetry pipelines", "Automated decision support"],
    desc: "Operationalize applied AI safely with observable evaluation, guardrails, and clean REST integrations.",
  },
  {
    icon: Code2,
    title: "Full-Stack Web Engineering",
    deliverables: ["React & Vite SPA portals", "Modular Express REST APIs", "Design system architecture"],
    desc: "Fast, accessible, dark-first web applications engineered for responsiveness and long-term maintainability.",
  },
  {
    icon: Database,
    title: "Relational Data & MySQL 8",
    deliverables: ["Normalized InnoDB schemas", "Transactional locking", "Query tuning & indexing"],
    desc: "Data models engineered with strict foreign-key integrity, audit logging, and high-concurrency safety.",
  },
  {
    icon: CloudCog,
    title: "Cloud & Platform Integration",
    deliverables: ["API orchestration", "Observability & health checks", "CI/CD readiness"],
    desc: "Connect legacy ERPs, telemetry streams, and external SaaS APIs into one unified platform backbone.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Security & RBAC",
    deliverables: ["HTTP-only JWT sessions", "Bcrypt credential hardening", "Client data isolation"],
    desc: "Defense-in-depth security across authentication, authorization, rate limiting, and audit trails.",
  },
  {
    icon: CalendarCheck2,
    title: "Project Governance & Advisory",
    deliverables: ["Milestone roadmaps", "Conflict-free consultations", "Executive KPI dashboards"],
    desc: "Direct portal visibility into deliverables, priority shifts, and architecture review sessions.",
  },
];

export default function Services() {
  return (
    <div className="page-enter">
      <section className="section bg-grid-pattern">
        <div className="container">
          <div className="section-header centered">
            <span className="section-eyebrow hero-stagger-1">Our Services</span>
            <h1 className="hero-title hero-stagger-2" style={{ fontSize: "clamp(2.1rem, 4vw, 3.2rem)" }}>
              Digital Solutions Built for <span className="gradient-text">High-Impact Teams</span>
            </h1>
            <p className="section-subtitle hero-stagger-3">
              Explore BIT-BREAK’s end-to-end engineering capabilities. Approved clients can request projects and
              schedule consultations directly through the portal.
            </p>
          </div>

          <Reveal>
            <div className="visual-showcase-frame" style={{ height: 290, marginBottom: 42 }}>
              <img
                src="/images/services-ai-mesh.jpg"
                alt="BIT-BREAK AI & Cloud Engineering Fabric"
                className="visual-showcase-img"
              />
              <div className="hero-core-scan" />
              <div className="visual-showcase-overlay">
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
                    CAPABILITY FABRIC // AI + CLOUD + DATA
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>
                    Modular Platforms Engineered for Mission-Critical Scale
                  </div>
                </div>
                <span className="status-badge badge-success">
                  <span className="dot" />
                  Production Ready
                </span>
              </div>
            </div>
          </Reveal>

          <div className="cards-grid-3" style={{ marginBottom: 46 }}>
            {SERVICE_CATALOG.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <Reveal key={svc.title} delay={idx * 70}>
                  <Tilt3DCard className="glass-card glass-card-hover feature-card" style={{ height: "100%" }}>
                    <div className="feature-icon-box">
                      <Icon size={22} />
                    </div>
                    <h2 style={{ fontSize: "1.22rem" }}>{svc.title}</h2>
                    <p style={{ fontSize: "0.92rem" }}>{svc.desc}</p>
                    <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 0", display: "grid", gap: 6 }}>
                      {svc.deliverables.map((d) => (
                        <li key={d} style={{ fontSize: "0.84rem", color: "var(--cyan)", fontFamily: "var(--font-mono)" }}>
                          • {d}
                        </li>
                      ))}
                    </ul>
                  </Tilt3DCard>
                </Reveal>
              );
            })}
          </div>

          <div style={{ textAlign: "center" }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              Start Your Project With BIT-BREAK
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
