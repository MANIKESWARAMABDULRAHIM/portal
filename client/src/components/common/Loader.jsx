export default function Loader({ fullscreen = false, message = "Loading..." }) {
  return (
    <div className={`loader-wrap${fullscreen ? " fullscreen" : ""}`} role="status" aria-live="polite">
      <div className="spinner" />
      {message && <p style={{ fontSize: "0.92rem" }}>{message}</p>}
    </div>
  );
}
