import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AppointmentCalendar({ appointments = [], onSelectAppointment }) {
  const initialDate = appointments[0]?.appointment_date
    ? new Date(`${appointments[0].appointment_date}T00:00:00`)
    : new Date();

  const [cursor, setCursor] = useState(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const events = appointments.filter((a) => a.appointment_date === iso);
    cells.push({ day: d, iso, events });
  }

  return (
    <div className="glass-card" style={{ padding: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ fontSize: "1.1rem" }}>
          {cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}
        </h3>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            aria-label="Next month"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="calendar-grid" style={{ marginBottom: 8 }}>
        {DAYS.map((day) => (
          <div key={day} style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--text-muted)", textAlign: "center" }}>
            {day}
          </div>
        ))}
      </div>

      <div className="calendar-grid">
        {cells.map((cell, idx) =>
          !cell ? (
            <div key={`empty-${idx}`} className="calendar-cell is-empty" />
          ) : (
            <div key={cell.iso} className="calendar-cell">
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                {cell.day}
              </span>
              {cell.events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className="calendar-event-chip"
                  style={{
                    borderColor:
                      ev.status === "APPROVED"
                        ? "rgba(34,197,94,0.45)"
                        : ev.status === "REJECTED"
                          ? "rgba(239,68,68,0.45)"
                          : "rgba(245,158,11,0.45)",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                  onClick={() => onSelectAppointment?.(ev)}
                  title={`${ev.start_time.slice(0, 5)} • ${ev.company_name} (${ev.status})`}
                >
                  {ev.start_time.slice(0, 5)} {ev.company_name}
                </button>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
