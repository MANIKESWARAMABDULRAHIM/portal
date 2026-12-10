import { Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  CloudCog,
  Code2,
  Compass,
  Cpu,
  Layers,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import FuturisticHeroVisual from "../../components/common/FuturisticHeroVisual";
import ContactForm from "../../components/common/ContactForm";
import Reveal from "../../components/common/Reveal";
import Tilt3DCard from "../../components/common/Tilt3DCard";

const SERVICES = [
  {
    icon: BrainCircuit,
    title: "AI & Intelligent Systems",
    desc: "Production-grade LLM pipelines, predictive analytics, and domain-specific automation engineered for measurable ROI.",
  },
  {
    icon: Code2,
    title: "Enterprise Web Platforms",
    desc: "High-throughput React and Node.js applications backed by normalized relational databases and zero-trust security.",
  },
  {
    icon: CloudCog,
    title: "Cloud & API Architecture",
    desc: "Resilient microservices, event-driven APIs, and automated observability built for mission-critical scale.",
  },
  {
    icon: ShieldCheck,
    title: "Security & Governance",
    desc: "Role-based access control, encrypted sessions, audit trails, and compliance-first software engineering.",
  },
  {
    icon: Workflow,
    title: "Client Delivery Portals",
    desc: "Transparent project tracking, milestone governance, and integrated consultation scheduling in one command hub.",
  },
  {
    icon: Layers,
    title: "UI/UX & Design Systems",
    desc: "Futuristic dark-first interfaces crafted with precision spacing, accessible contrast, and responsive clarity.",
  },
];

const WHY_US = [
  {
    icon: Cpu,
    title: "Architecture Before Code",
    desc: "Every platform begins with clean relational data modeling, threat modeling, and modular service contracts.",
  },
  {
    icon: Lock,
    title: "Security Built In",
    desc: "HTTP-only JWT authentication, bcrypt password hashing, RBAC isolation, and parameterized SQL queries by default.",
  },
  {
    icon: Rocket,
    title: "Live Milestone Transparency",
    desc: "Monitor progress percentages, deliverables, and upcoming consultations directly inside your Client Portal.",
  },
  {
    icon: Compass,
    title: "Dedicated Senior Engineers",
    desc: "Collaborate directly with full-stack architects through structured online or in-person strategy sessions.",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discovery & Blueprint",
    desc: "Register in the portal, submit requirements, and schedule an architecture alignment session.",
  },
  {
    step: "02",
    title: "System Architecture",
    desc: "We design the relational schema, API contracts, security boundaries, and milestone schedule.",
  },
  {
    step: "03",
    title: "Iterative Engineering",
    desc: "Track live progress, completed milestones, and sprint demos directly from your BIT-BREAK dashboard.",
  },
  {
    step: "04",
    title: "Hardening & Launch",
    desc: "End-to-end validation, load testing, production cutover, and continuous post-launch optimization.",
  },
];

const FEATURED_PROJECTS = [
  {
    tag: "AI Telemetry • SaaS",
    title: "NovaCore AI Analytics Suite",
    image: "/images/hero-3d-core.jpg",
    summary: "Real-time inference monitoring and executive KPI orchestration processing 2.4M daily events.",
    metrics: ["99.98% Uptime", "68% Faster Triage"],
  },
  {
    tag: "Logistics • Cloud Mesh",
    title: "Quantum Fleet Command Portal",
    image: "/images/about-3d-architecture.jpg",
    summary: "Unified telemetry console with predictive routing, carrier SLA scoring, and automated dispatch.",
    metrics: ["14,000+ Active Units", "Sub-120ms API"],
  },
  {
    tag: "FinTech • Security",
    title: "Zero-Trust Identity Gateway",
    image: "/images/services-ai-mesh.jpg",
    summary: "Role-isolated enterprise federation with hardware-key support and immutable compliance audit trails.",
    metrics: ["SOC2 Aligned", "Zero Incidents"],
  },
];

export default function Home() {
  return (
    <div className="page-enter">
      {/* 1. Hero Section */}
      <section className="hero-section bg-grid-pattern">
        <div className="container hero-grid">
          <div>
            <div className="hero-badge hero-stagger-1">
              <Sparkles size={15} />
              Next-Generation Digital Solutions & Client Portal
            </div>
            <h1 className="hero-title hero-stagger-2">
              Breaking Boundaries. <span className="gradient-text">Building Digital Futures.</span>
            </h1>
            <p className="hero-subtitle hero-stagger-3">
              Transforming ideas into intelligent digital solutions. Manage your projects, connect with our team,
              and bring your vision to life with BIT-BREAK.
            </p>
            <div className="hero-cta-row hero-stagger-4">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started
                <ArrowRight size={18} />
              </Link>
              <Link to="/services" className="btn btn-secondary btn-lg">
                Explore Services
              </Link>
            </div>
            <div className="hero-metrics hero-stagger-4">
              <div>
                <div className="hero-metric-value">99.9%</div>
                <div className="hero-metric-label">Platform Reliability</div>
              </div>
              <div>
                <div className="hero-metric-value">3-Layer</div>
                <div className="hero-metric-label">Modular Architecture</div>
              </div>
              <div>
                <div className="hero-metric-value">24/7</div>
                <div className="hero-metric-label">Client Portal Visibility</div>
              </div>
            </div>
          </div>

          <FuturisticHeroVisual />
        </div>
      </section>

      {/* 2. About BIT-BREAK */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div className="cards-grid-2" style={{ alignItems: "center", gap: 40 }}>
              <div>
                <span className="section-eyebrow">About BIT-BREAK</span>
                <h2 className="section-title">
                  Engineering Precision Meets <span className="gradient-text">Transparent Collaboration</span>
                </h2>
                <p style={{ marginBottom: 18 }}>
                  BIT-BREAK is a digital solutions company purpose-built for ambitious teams that demand both
                  technical rigor and real-time visibility. We combine full-stack software engineering, AI workflows,
                  and an integrated Client Project Portal.
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 26px", display: "grid", gap: 10 }}>
                  {[
                    "Dedicated Client & Admin Portals with strict role isolation",
                    "Real-time milestone tracking and transparent delivery metrics",
                    "Conflict-free consultation scheduling directly with lead architects",
                  ].map((point) => (
                    <li key={point} style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-primary)", fontSize: "0.95rem" }}>
                      <CheckCircle2 size={17} color="#22d3ee" />
                      {point}
                    </li>
                  ))}
                </ul>
                <Link to="/about" className="btn btn-secondary">
                  Learn More About Us
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="visual-showcase-frame" style={{ minHeight: 330 }}>
                <img
                  src="/images/about-3d-architecture.jpg"
                  alt="BIT-BREAK Isometric 3-Layer Digital Architecture"
                  className="visual-showcase-img"
                  style={{ height: 330 }}
                />
                <div className="hero-core-scan" />
                <div className="visual-showcase-overlay">
                  <div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
                      MISSION // BIT-BREAK ARCHITECTURE
                    </div>
                    <h3 style={{ fontSize: "1.12rem", marginTop: 4 }}>
                      Zero blind spots between engineering velocity & clarity.
                    </h3>
                  </div>
                  <span className="status-badge badge-purple">Verified Delivery</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Our Services */}
      <section className="section" style={{ background: "rgba(16, 18, 37, 0.45)" }}>
        <div className="container">
          <Reveal>
            <div className="section-header centered">
              <span className="section-eyebrow">Our Services</span>
              <h2 className="section-title">Capabilities Engineered for Scale</h2>
              <p className="section-subtitle">
                From AI-native platforms to hardened enterprise web portals, BIT-BREAK delivers complete end-to-end systems.
              </p>
            </div>
          </Reveal>
          <div className="cards-grid-3">
            {SERVICES.map((service, idx) => {
              const Icon = service.icon;
              return (
                <Reveal key={service.title} delay={idx * 70}>
                  <Tilt3DCard className="glass-card glass-card-hover feature-card" style={{ height: "100%" }}>
                    <div className="feature-icon-box">
                      <Icon size={22} />
                    </div>
                    <h3 style={{ fontSize: "1.2rem" }}>{service.title}</h3>
                    <p style={{ fontSize: "0.94rem" }}>{service.desc}</p>
                  </Tilt3DCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-header">
              <span className="section-eyebrow">Why Choose Us</span>
              <h2 className="section-title">Built Like a Product, Governed Like an Enterprise</h2>
            </div>
          </Reveal>
          <div className="cards-grid-4">
            {WHY_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 70}>
                  <Tilt3DCard className="glass-card glass-card-hover feature-card" style={{ height: "100%" }}>
                    <div className="feature-icon-box" style={{ color: "var(--cyan)", borderColor: "rgba(34,211,238,0.3)", background: "rgba(34,211,238,0.1)" }}>
                      <Icon size={21} />
                    </div>
                    <h3 style={{ fontSize: "1.08rem" }}>{item.title}</h3>
                    <p style={{ fontSize: "0.9rem" }}>{item.desc}</p>
                  </Tilt3DCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Our Development Process */}
      <section className="section" style={{ background: "rgba(16, 18, 37, 0.45)" }}>
        <div className="container">
          <Reveal>
            <div className="section-header centered">
              <span className="section-eyebrow">Development Process</span>
              <h2 className="section-title">From Blueprint to Production</h2>
            </div>
          </Reveal>
          <div className="cards-grid-4">
            {PROCESS_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 80}>
                <Tilt3DCard className="glass-card glass-card-hover feature-card" style={{ height: "100%" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "1.6rem", fontWeight: 700 }} className="gradient-text">
                    {item.step}
                  </span>
                  <h3 style={{ fontSize: "1.1rem" }}>{item.title}</h3>
                  <p style={{ fontSize: "0.9rem" }}>{item.desc}</p>
                </Tilt3DCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Projects */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-header">
              <span className="section-eyebrow">Featured Projects</span>
              <h2 className="section-title">Selected Digital Architectures</h2>
            </div>
          </Reveal>
          <div className="cards-grid-3">
            {FEATURED_PROJECTS.map((project, idx) => (
              <Reveal key={project.title} delay={idx * 80}>
                <Tilt3DCard className="glass-card glass-card-hover feature-card" style={{ height: "100%", padding: 20 }}>
                  <div
                    style={{
                      position: "relative",
                      borderRadius: 12,
                      overflow: "hidden",
                      height: 155,
                      border: "1px solid rgba(167, 139, 250, 0.24)",
                      marginBottom: 4,
                    }}
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      className="visual-showcase-img"
                    />
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--cyan)" }}>
                    {project.tag}
                  </span>
                  <h3 style={{ fontSize: "1.2rem" }}>{project.title}</h3>
                  <p style={{ fontSize: "0.91rem", flex: 1 }}>{project.summary}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingTop: 10 }}>
                    {project.metrics.map((m) => (
                      <span key={m} className="status-badge badge-purple">{m}</span>
                    ))}
                  </div>
                </Tilt3DCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Contact Section */}
      <section className="section" id="contact" style={{ background: "rgba(16, 18, 37, 0.55)" }}>
        <div className="container">
          <Reveal>
            <div className="cards-grid-2" style={{ alignItems: "start", gap: 40 }}>
              <div>
                <span className="section-eyebrow">Start a Conversation</span>
                <h2 className="section-title">
                  Ready to Build Your <span className="gradient-text">Digital Future?</span>
                </h2>
                <p style={{ marginBottom: 24 }}>
                  Send us your project goals directly here, or register for a BIT-BREAK Client Portal account to submit
                  structured requirements and schedule an appointment with our team.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <Link to="/register" className="btn btn-primary">
                    Create Client Account
                  </Link>
                  <Link to="/login" className="btn btn-secondary">
                    Client Portal Sign In
                  </Link>
                </div>
              </div>

              <ContactForm />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
