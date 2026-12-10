export default function SlotPicker({ slots = [], selectedStartTime, onSelect }) {
  if (!slots.length) {
    return (
      <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", padding: "8px 0" }}>
        Select a valid future date to inspect available consultation slots.
      </p>
    );
  }

  return (
    <div className="slot-grid">
      {slots.map((slot) => {
        const isSelected = selectedStartTime === slot.start;
        return (
          <button
            key={slot.start}
            type="button"
            disabled={!slot.available}
            onClick={() => onSelect(slot)}
            className={`slot-pill${isSelected ? " selected" : ""}`}
            title={slot.available ? "Available slot" : "Already reserved by an approved booking"}
          >
            <div>{slot.label}</div>
            <div style={{ fontSize: "0.7rem", marginTop: 2, opacity: 0.8 }}>
              {slot.available ? (isSelected ? "Selected" : "Available") : "Booked"}
            </div>
          </button>
        );
      })}
    </div>
  );
}
