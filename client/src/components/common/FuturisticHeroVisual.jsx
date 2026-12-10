import { useRef, useState } from "react";
import { Activity, Cpu, Layers, ShieldCheck } from "lucide-react";

const TELEMETRY_MODULES = [
  {
    icon: Layers,
    label: "AI & Cloud Orchestration",
    meta: "Zero-Downtime Microservices",
    pct: 94,
    color: "var(--gradient-primary)",
  },
  {
    icon: Activity,
    label: "Real-Time Client Telemetry",
    meta: "Milestones & Delivery Velocity",
    pct: 88,
    color: "linear-gradient(90deg, #3b82f6, #22d3ee)",
  },
  {
    icon: ShieldCheck,
    label: "Enterprise Security Mesh",
    meta: "RBAC + Encrypted Session Layer",
    pct: 100,
    color: "linear-gradient(90deg, #8b5cf6, #22c55e)",
  },
];

function WireframeCube({ variant }) {
  return (
    <div className={`cube-3d-scene ${variant}`}>
      <div className="cube-3d">
        <div className="cube-face front" />
        <div className="cube-face back" />
        <div className="cube-face right" />
        <div className="cube-face left" />
        <div className="cube-face top" />
        <div className="cube-face bottom" />
      </div>
    </div>
  );
}

export default function FuturisticHeroVisual() {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 2, ry: -4 });

  const handleMouseMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: Number(((0.5 - py) * 14).toFixed(2)),
      ry: Number(((px - 0.5) * 16).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 2, ry: -4 });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero-visual-stage"
      aria-hidden="true"
    >
      <div className="hero-orb-glow" />
      <div className="holo-orbit-ring ring-1" />
      <div className="holo-orbit-ring ring-2" />

      <span className="hero-sparkle" style={{ top: "10%", left: "12%", animationDelay: "0s" }} />
      <span className="hero-sparkle" style={{ top: "20%", right: "8%", animationDelay: "1.2s" }} />
      <span className="hero-sparkle" style={{ bottom: "14%", left: "16%", animationDelay: "2.1s" }} />
      <span className="hero-sparkle" style={{ bottom: "10%", right: "14%", animationDelay: "0.7s" }} />

      {/* Interactive 3D Stage */}
      <div
        className="holo-stage-3d"
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="holo-panel">
          <WireframeCube variant="cube-tr" />
          <WireframeCube variant="cube-bl" />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="feature-icon-box" style={{ width: 38, height: 38 }}>
                <Cpu size={18} />
              </div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--cyan)", fontFamily: "var(--font-mono)" }}>
                  BIT-BREAK // 3D CORE ENGINE
                </div>
                <div style={{ fontWeight: 700, fontSize: "1rem" }}>Digital Architecture Hub</div>
              </div>
            </div>
            <span className="status-badge badge-success">
              <span className="dot" />
              Live Sync
            </span>
          </div>

          {/* 3D Quantum Core Visual Viewport */}
          <div className="hero-core-banner">
            <img
              src="/images/hero-3d-core.jpg"
              alt=""
              className="hero-core-img"
            />
            <div className="hero-core-scan" />
            <div
              style={{
                position: "absolute",
                inset: "auto 12px 10px 12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "rgba(8, 9, 20, 0.78)",
                  border: "1px solid rgba(34, 211, 238, 0.4)",
                  color: "var(--cyan)",
                }}
              >
                NEURAL CORE // 3D MESH
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "rgba(8, 9, 20, 0.78)",
                  border: "1px solid rgba(139, 92, 246, 0.4)",
                  color: "var(--secondary-purple)",
                }}
              >
                99.98% SLA
              </span>
            </div>
          </div>

          {/* Simulated Holographic Module Cards */}
          <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
            {TELEMETRY_MODULES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 12,
                    background: "rgba(8, 9, 20, 0.72)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Icon size={16} color="#a78bfa" />
                      <div>
                        <div style={{ fontSize: "0.86rem", fontWeight: 600 }}>{item.label}</div>
                        <div style={{ fontSize: "0.73rem", color: "var(--text-muted)" }}>{item.meta}</div>
                      </div>
                    </div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--cyan)" }}>
                      {item.pct}%
                    </span>
                  </div>
                  <div className="progress-track" style={{ height: 5 }}>
                    <div className="progress-fill" style={{ width: `${item.pct}%`, background: item.color }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 12,
              borderTop: "1px solid rgba(255,255,255,0.08)",
              fontSize: "0.78rem",
              color: "var(--text-secondary)",
            }}
          >
            <span>Role-Isolated Client & Admin Portals</span>
            <span style={{ fontFamily: "var(--font-mono)", color: "var(--secondary-purple)" }}>TLS • JWT • SQL</span>
          </div>
        </div>
      </div>
    </div>
  );
}
