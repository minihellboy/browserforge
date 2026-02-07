"use client";

interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 24, className }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Browser window frame */}
      <rect x="2" y="2" width="28" height="28" rx="4" stroke="currentColor" strokeWidth="2" opacity="0.3" />
      {/* Browser title bar dots */}
      <circle cx="7" cy="7" r="1.5" fill="#ef4444" opacity="0.8" />
      <circle cx="12" cy="7" r="1.5" fill="#eab308" opacity="0.8" />
      <circle cx="17" cy="7" r="1.5" fill="#22c55e" opacity="0.8" />
      {/* Divider line */}
      <line x1="2" y1="12" x2="30" y2="12" stroke="currentColor" strokeWidth="1.5" opacity="0.2" />
      {/* Anvil shape — the forge */}
      <path
        d="M10 25 L10 21 L8 21 L8 20 L24 20 L24 21 L22 21 L22 25 L10 25Z"
        fill="url(#forge-gradient)"
        opacity="0.9"
      />
      {/* Hammer */}
      <rect x="15" y="13" width="2" height="7" rx="0.5" fill="currentColor" opacity="0.7" />
      <rect x="11" y="13" width="10" height="3" rx="1" fill="url(#forge-gradient)" />
      {/* Spark particles */}
      <rect x="9" y="16" width="2" height="2" fill="#22c55e" opacity="0.8" />
      <rect x="22" y="15" width="1.5" height="1.5" fill="#22c55e" opacity="0.6" />
      <rect x="25" y="17" width="1" height="1" fill="#22c55e" opacity="0.4" />
      <rect x="7" y="18" width="1" height="1" fill="#22c55e" opacity="0.5" />
      {/* Gradient defs */}
      <defs>
        <linearGradient id="forge-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function LogoMark({ size = 20, className }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Compact anvil + hammer mark */}
      {/* Anvil base */}
      <path
        d="M5 19 L5 16 L3 16 L3 15 L21 15 L21 16 L19 16 L19 19 L5 19Z"
        fill="url(#mark-gradient)"
        opacity="0.9"
      />
      {/* Hammer head */}
      <rect x="7" y="7" width="10" height="3.5" rx="1" fill="url(#mark-gradient)" />
      {/* Hammer handle */}
      <rect x="11" y="9" width="2" height="6" rx="0.5" fill="currentColor" opacity="0.6" />
      {/* Sparks — pixel style */}
      <rect x="5" y="11" width="2" height="2" fill="#22c55e" opacity="0.7" />
      <rect x="18" y="10" width="1.5" height="1.5" fill="#22c55e" opacity="0.5" />
      <rect x="20" y="12" width="1" height="1" fill="#22c55e" opacity="0.4" />
      <rect x="3" y="13" width="1" height="1" fill="#22c55e" opacity="0.3" />
      {/* Top spark */}
      <rect x="9" y="4" width="1.5" height="1.5" fill="#22c55e" opacity="0.5" />
      <rect x="14" y="5" width="1" height="1" fill="#06b6d4" opacity="0.4" />
      <defs>
        <linearGradient id="mark-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
    </svg>
  );
}
