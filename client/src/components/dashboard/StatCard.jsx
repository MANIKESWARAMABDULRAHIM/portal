import Tilt3DCard from "../common/Tilt3DCard";

export default function StatCard({ label, value, delta, icon: Icon, accentColor = "#8b5cf6" }) {
  return (
    <Tilt3DCard className="glass-card glass-card-hover stat-card" maxTilt={5}>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {delta && <div className="stat-delta">{delta}</div>}
      </div>
      {Icon && (
        <div
          className="feature-icon-box"
          style={{
            background: `${accentColor}22`,
            borderColor: `${accentColor}58`,
            color: accentColor,
            boxShadow: `0 6px 20px ${accentColor}28`,
          }}
        >
          <Icon size={21} />
        </div>
      )}
    </Tilt3DCard>
  );
}
