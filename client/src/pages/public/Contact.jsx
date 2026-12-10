import { Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "../../components/common/ContactForm";
import Tilt3DCard from "../../components/common/Tilt3DCard";

export default function Contact() {
  return (
    <div className="page-enter">
      <section className="section bg-grid-pattern">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow hero-stagger-1">Contact BIT-BREAK</span>
            <h1 className="hero-title hero-stagger-2" style={{ fontSize: "clamp(2.1rem, 4vw, 3.1rem)" }}>
              Let’s Architect Your <span className="gradient-text">Next Digital Initiative</span>
            </h1>
            <p className="section-subtitle hero-stagger-3">
              Submit your inquiry below. Every message is stored securely and routed directly to our administrative
              solutions team.
            </p>
          </div>

          <div className="cards-grid-2" style={{ alignItems: "start", gap: 36 }}>
            <div style={{ display: "grid", gap: 16 }}>
              <div className="visual-showcase-frame" style={{ height: 195 }}>
                <img
                  src="/images/hero-3d-core.jpg"
                  alt="BIT-BREAK Global Architecture Communications"
                  className="visual-showcase-img"
                />
                <div className="hero-core-scan" />
                <div className="visual-showcase-overlay">
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
                    SOLUTIONS DESK // 24H RESPONSE SLA
                  </span>
                  <span className="status-badge badge-success">
                    <span className="dot" />
                    Online
                  </span>
                </div>
              </div>

              {[
                { icon: Mail, title: "Email", value: "hello@bit-break.io" },
                { icon: Phone, title: "Phone", value: "+1 (555) 234-8910" },
                { icon: MapPin, title: "Headquarters", value: "548 Market St, San Francisco, CA • Global Remote" },
                { icon: Clock, title: "Consultation Hours", value: "Mon – Fri, 09:00 – 18:00 (Online & In-Person)" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Tilt3DCard key={item.title} className="glass-card glass-card-hover" style={{ padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
                    <div className="feature-icon-box">
                      <Icon size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{item.title}</div>
                      <div style={{ fontWeight: 600 }}>{item.value}</div>
                    </div>
                  </Tilt3DCard>
                );
              })}
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
