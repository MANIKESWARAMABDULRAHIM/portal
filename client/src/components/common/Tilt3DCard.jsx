import { useRef, useState } from "react";

export default function Tilt3DCard({ children, className = "", style = {}, maxTilt = 7 }) {
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState("");
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;
    setTransformStyle(
      `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px) scale3d(1.015, 1.015, 1.015)`
    );
    setSpot({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
  };

  const handleMouseLeave = () => {
    setTransformStyle("");
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-3d-card ${className}`}
      style={{
        ...style,
        transform: transformStyle || undefined,
        "--spot-x": `${spot.x}%`,
        "--spot-y": `${spot.y}%`,
        "--spot-opacity": spot.active ? 1 : 0,
      }}
    >
      {children}
    </div>
  );
}
