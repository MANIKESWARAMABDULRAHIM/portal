export default function ProjectProgressBar({ percentage = 0, showLabel = true }) {
  const safePct = Math.min(100, Math.max(0, Number(percentage) || 0));

  return (
    <div style={{ display: "grid", gap: 5 }}>
      {showLabel && (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem" }}>
          <span style={{ color: "var(--text-muted)" }}>Progress</span>
          <span style={{ fontFamily: "var(--font-mono)", color: "var(--cyan)", fontWeight: 600 }}>{safePct}%</span>
        </div>
      )}
      <div className="progress-track" role="progressbar" aria-valuenow={safePct} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${safePct}%` }} />
      </div>
    </div>
  );
}
