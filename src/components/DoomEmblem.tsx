interface DoomEmblemProps {
  size?: number;
  incursionMode?: boolean;
  crackedShield?: boolean;
}

/**
 * Custom Marvel Avengers: Doomsday Emblem:
 * - Default: Doctor Doom's metallic mask & glowing eyes looming over a fractured Avengers 'A'.
 * - CrackedShield mode: The battered, cracked Vibranium Shield & Avengers star still burning in the wreckage.
 */
export function DoomEmblem({ size = 44, incursionMode = false, crackedShield = false }: DoomEmblemProps) {
  const doomColor = incursionMode ? '#ff4d4d' : '#00ff9d';
  const avengerRed = '#ef4444';
  const avengerBlue = '#38bdf8';

  if (crackedShield) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: `drop-shadow(0 0 12px ${avengerRed}66)` }}
      >
        {/* Battered Vibranium Shield Rings */}
        <circle cx="50" cy="50" r="44" stroke={avengerRed} strokeWidth="6" opacity="0.85" />
        <circle cx="50" cy="50" r="34" stroke="#e2e8f0" strokeWidth="5" opacity="0.8" />
        <circle cx="50" cy="50" r="24" stroke={avengerRed} strokeWidth="5" opacity="0.85" />
        <circle cx="50" cy="50" r="15" fill="#0f172a" stroke={avengerBlue} strokeWidth="2" />
        {/* Avengers Star */}
        <polygon
          points="50,37 53.8,45.5 63,46.2 56,52.2 58.2,61 50,56.2 41.8,61 44,52.2 37,46.2 46.2,45.5"
          fill="#e2e8f0"
        />
        {/* Jagged Battle Cracks & Doom Scorch Marks */}
        <path
          d="M22 18 L43 41 L36 52 L54 67 L78 84"
          stroke="#020403"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M22 18 L43 41 L36 52 L54 67 L78 84"
          stroke={doomColor}
          strokeWidth="1.2"
          strokeDasharray="6 4"
        />
        <path d="M74 20 L58 38 L66 47" stroke="#020403" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: `drop-shadow(0 0 10px ${doomColor}66)` }}
    >
      <defs>
        <linearGradient id="doomSteel" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>

      {/* Fractured Outer Avengers Ring */}
      <circle cx="50" cy="50" r="45" stroke={doomColor} strokeWidth="2.4" strokeDasharray="18 6 4 6" />
      <circle cx="50" cy="50" r="39" stroke={avengerRed} strokeWidth="1.2" strokeDasharray="12 10" opacity="0.65" />

      {/* Shattered Avengers 'A' Behind Doom */}
      <path
        d="M50 12 L74 82 L64 82 L58 64 L42 64 L36 82 L26 82 Z"
        stroke="#94a3b8"
        strokeWidth="2"
        strokeDasharray="10 3"
        fill="rgba(15, 23, 42, 0.72)"
      />

      {/* Doctor Doom Metallic Mask */}
      <path
        d="M50 22 L66 32 L68 56 L58 76 L50 80 L42 76 L32 56 L34 32 Z"
        fill="url(#doomSteel)"
        stroke={doomColor}
        strokeWidth="1.5"
      />
      <path d="M35 36 L50 42 L65 36" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M38 44 L47 46 L45 49 L38 47 Z" fill={doomColor} />
      <path d="M62 44 L53 46 L55 49 L62 47 Z" fill={doomColor} />
      <path d="M43 60 H57 M44 65 H56 M46 70 H54" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
