import { Link } from "react-router-dom";

export default function BrandLogo({ to = "/", size = 36 }) {
  return (
    <Link to={to} className="brand-link" aria-label="BIT-BREAK Home">
      <span
        className="brand-emblem-3d"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <img
          src="/images/bitbreak-logo.jpg"
          alt=""
          width={size}
          height={size}
          className="brand-emblem-img"
        />
      </span>
      <span className="brand-wordmark">
        BIT-<span className="brand-text-accent">BREAK</span>
      </span>
    </Link>
  );
}
