import { useState } from "react";
import { RotateCw } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const TOOLTIP_STYLE = {
  backgroundColor: "rgba(11, 13, 28, 0.94)",
  border: "1px solid rgba(34, 211, 238, 0.35)",
  borderRadius: "12px",
  color: "#ffffff",
  fontSize: "0.84rem",
  boxShadow: "0 14px 36px rgba(3, 4, 14, 0.78)",
};

/**
 * Custom 3D extruded isometric SVG bar shape for Recharts BarChart.
 */
function Bar3DShape({ x = 0, y = 0, width = 0, height = 0, fill = "#8b5cf6" }) {
  if (!height || height <= 2 || width <= 0) return null;

  const depthX = Math.min(8, Math.max(4, Math.round(width * 0.24)));
  const depthY = Math.min(6, Math.max(3, Math.round(depthX * 0.72)));
  const r = Math.min(4, width / 4);

  const topPoints = `${x},${y} ${x + depthX},${y - depthY} ${x + width + depthX},${y - depthY} ${x + width},${y}`;
  const sidePoints = `${x + width},${y} ${x + width + depthX},${y - depthY} ${x + width + depthX},${y + height - depthY} ${x + width},${y + height}`;

  return (
    <g>
      {/* 3D Top Bevel Face */}
      <polygon points={topPoints} fill={fill} opacity={0.95} />
      <polygon points={topPoints} fill="#ffffff" opacity={0.28} />

      {/* 3D Right Extruded Side Face */}
      <polygon points={sidePoints} fill={fill} opacity={0.85} />
      <polygon points={sidePoints} fill="#05060f" opacity={0.38} />

      {/* Front Illuminated Face */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={r}
        fill={fill}
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={0.8}
      />
      <rect
        x={x}
        y={y}
        width={Math.max(2, width * 0.32)}
        height={height}
        rx={r}
        fill="#ffffff"
        opacity={0.14}
      />
    </g>
  );
}

function ChartHeader({ title, subtitle, onReplay }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <h3 style={{ fontSize: "1.08rem" }}>{title}</h3>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "2px 8px",
              borderRadius: 999,
              fontSize: "0.66rem",
              fontFamily: "var(--font-mono)",
              fontWeight: 600,
              color: "var(--cyan)",
              background: "rgba(34, 211, 238, 0.1)",
              border: "1px solid rgba(34, 211, 238, 0.28)",
            }}
          >
            <span className="dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--cyan)" }} />
            3D LIVE
          </span>
        </div>
        <p style={{ fontSize: "0.84rem" }}>{subtitle}</p>
      </div>
      {onReplay && (
        <button
          type="button"
          className="icon-btn"
          style={{ width: 32, height: 32, flexShrink: 0 }}
          onClick={onReplay}
          title="Replay 3D chart animation"
          aria-label={`Replay ${title} animation`}
        >
          <RotateCw size={14} />
        </button>
      )}
    </div>
  );
}

export function ProjectStatusChart({ data = [] }) {
  const [animKey, setAnimKey] = useState(0);
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <div className="glass-card chart-card-3d">
      <ChartHeader
        title="Project Status Distribution"
        subtitle="3D layered ring breakdown across all portfolio stages"
        onReplay={() => setAnimKey((k) => k + 1)}
      />
      {data.length === 0 ? (
        <p style={{ padding: "48px 0", textAlign: "center", fontSize: "0.88rem" }}>No projects in selected range.</p>
      ) : (
        <>
          <div style={{ position: "relative", width: "100%", height: 245 }}>
            <ResponsiveContainer key={animKey}>
              <PieChart>
                <defs>
                  <filter id="bb3dPieGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#8b5cf6" floodOpacity="0.35" />
                  </filter>
                </defs>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                  isAnimationActive
                  animationBegin={80}
                  animationDuration={1050}
                  animationEasing="ease-out"
                  style={{ filter: "url(#bb3dPieGlow)" }}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="rgba(10,12,26,0.75)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <span style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", fontWeight: 700 }}>{total}</span>
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", letterSpacing: "0.06em" }}>PROJECTS</span>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginTop: 8 }}>
            {data.map((d) => (
              <span key={d.name} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: d.color, boxShadow: `0 0 8px ${d.color}` }} />
                {d.name}: <strong style={{ color: "var(--text-primary)" }}>{d.value}</strong>
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function MonthlyActivityChart({ data = [] }) {
  const [animKey, setAnimKey] = useState(0);

  return (
    <div className="glass-card chart-card-3d">
      <ChartHeader
        title="Monthly Project Activity"
        subtitle="3D bar comparison of created vs completed deliverables"
        onReplay={() => setAnimKey((k) => k + 1)}
      />
      <div style={{ width: "100%", height: 264 }}>
        <ResponsiveContainer key={animKey}>
          <BarChart data={data} barGap={8}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="month" stroke="#a5a8c3" fontSize={12} />
            <YAxis stroke="#a5a8c3" fontSize={12} allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(139, 92, 246, 0.08)" }} />
            <Bar
              dataKey="projects"
              name="Created Projects"
              fill="#8b5cf6"
              shape={<Bar3DShape />}
              isAnimationActive
              animationDuration={1050}
              animationEasing="ease-out"
            />
            <Bar
              dataKey="completed"
              name="Completed"
              fill="#22d3ee"
              shape={<Bar3DShape />}
              isAnimationActive
              animationBegin={180}
              animationDuration={1100}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ClientGrowthChart({ data = [] }) {
  const [animKey, setAnimKey] = useState(0);

  return (
    <div className="glass-card chart-card-3d">
      <ChartHeader
        title="Client Registration Growth"
        subtitle="Animated MySQL onboarding velocity curve"
        onReplay={() => setAnimKey((k) => k + 1)}
      />
      <div style={{ width: "100%", height: 264 }}>
        <ResponsiveContainer key={animKey}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="bbClientsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.5} />
                <stop offset="55%" stopColor="#3b82f6" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
              </linearGradient>
              <filter id="bb3dAreaGlow" x="-10%" y="-10%" width="120%" height="130%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#22d3ee" floodOpacity="0.45" />
              </filter>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="month" stroke="#a5a8c3" fontSize={12} />
            <YAxis stroke="#a5a8c3" fontSize={12} allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Area
              type="monotone"
              dataKey="clients"
              name="New Clients"
              stroke="#22d3ee"
              fill="url(#bbClientsGrad)"
              strokeWidth={3}
              activeDot={{ r: 6, fill: "#22d3ee", stroke: "#ffffff", strokeWidth: 2 }}
              isAnimationActive
              animationDuration={1150}
              style={{ filter: "url(#bb3dAreaGlow)" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ProjectCompletionChart({ data = [] }) {
  const [animKey, setAnimKey] = useState(0);

  return (
    <div className="glass-card chart-card-3d">
      <ChartHeader
        title="Project Completion Statistics"
        subtitle="Live velocity stream of completed vs newly initiated work"
        onReplay={() => setAnimKey((k) => k + 1)}
      />
      <div style={{ width: "100%", height: 264 }} className="moving-line-dash">
        <ResponsiveContainer key={animKey}>
          <LineChart data={data}>
            <defs>
              <filter id="bb3dLineGlow" x="-10%" y="-10%" width="120%" height="130%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#22c55e" floodOpacity="0.45" />
              </filter>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="month" stroke="#a5a8c3" fontSize={12} />
            <YAxis stroke="#a5a8c3" fontSize={12} allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Line
              type="monotone"
              dataKey="completed"
              name="Completed Projects"
              stroke="#22c55e"
              strokeWidth={3}
              dot={{ r: 4.5, fill: "#22c55e", stroke: "#0b0d1e", strokeWidth: 2 }}
              activeDot={{ r: 7, fill: "#22c55e", stroke: "#ffffff", strokeWidth: 2 }}
              isAnimationActive
              animationDuration={1100}
              style={{ filter: "url(#bb3dLineGlow)" }}
            />
            <Line
              type="monotone"
              dataKey="projects"
              name="Total Created"
              stroke="#a78bfa"
              strokeWidth={2.2}
              strokeDasharray="6 6"
              dot={false}
              isAnimationActive
              animationDuration={1250}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AppointmentStatusChart({ data = [] }) {
  const [animKey, setAnimKey] = useState(0);

  return (
    <div className="glass-card chart-card-3d">
      <ChartHeader
        title="Appointment Status Breakdown"
        subtitle="3D isometric distribution across confirmation and completion stages"
        onReplay={() => setAnimKey((k) => k + 1)}
      />
      {data.length === 0 ? (
        <p style={{ padding: "48px 0", textAlign: "center", fontSize: "0.88rem" }}>No appointments in selected range.</p>
      ) : (
        <div style={{ width: "100%", height: 264 }}>
          <ResponsiveContainer key={animKey}>
            <BarChart data={data}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="name" stroke="#a5a8c3" fontSize={11} />
              <YAxis stroke="#a5a8c3" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(34, 211, 238, 0.08)" }} />
              <Bar
                dataKey="value"
                name="Appointments"
                shape={<Bar3DShape />}
                isAnimationActive
                animationDuration={1050}
                animationEasing="ease-out"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function ClientPortfolioBarChart({ projects = [] }) {
  const [animKey, setAnimKey] = useState(0);
  const chartData = projects.slice(0, 6).map((p) => ({
    name: p.project_code || p.title?.slice(0, 14) || "Project",
    progress: Number(p.progress_percentage || 0),
    color: p.status === "COMPLETED" ? "#22c55e" : p.status === "ONGOING" ? "#22d3ee" : "#8b5cf6",
  }));

  return (
    <div className="glass-card chart-card-3d">
      <ChartHeader
        title="Project Delivery Telemetry"
        subtitle="3D progress velocity across your active BIT-BREAK initiatives"
        onReplay={() => setAnimKey((k) => k + 1)}
      />
      {chartData.length === 0 ? (
        <p style={{ padding: "42px 0", textAlign: "center", fontSize: "0.88rem" }}>No assigned projects yet.</p>
      ) : (
        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer key={animKey}>
            <BarChart data={chartData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="name" stroke="#a5a8c3" fontSize={11} />
              <YAxis stroke="#a5a8c3" fontSize={12} domain={[0, 100]} unit="%" />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(139, 92, 246, 0.08)" }} />
              <Bar
                dataKey="progress"
                name="Completion %"
                shape={<Bar3DShape />}
                isAnimationActive
                animationDuration={1050}
                animationEasing="ease-out"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
