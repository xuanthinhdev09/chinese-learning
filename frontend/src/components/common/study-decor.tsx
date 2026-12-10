import { cn } from '../../utils/cn';

/**
 * Subtle Moon Gate (月洞门) + bamboo silhouette backdrop for auth pages,
 * echoing the circular window in the Home Hub's Thư Phòng room.
 */
export function MoonGateBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 overflow-hidden select-none',
        className
      )}
    >
      {/* Top-left warm lantern ambient glow */}
      <div
        className="absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-35 dark:opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgb(var(--rgb-energy)), transparent 70%)' }}
      />
      {/* Bottom-right Moon Gate SVG */}
      <svg
        viewBox="0 0 320 320"
        className="absolute -bottom-16 -right-16 h-80 w-80 sm:h-[26rem] sm:w-[26rem] opacity-[0.14] dark:opacity-[0.18]"
      >
        <defs>
          <clipPath id="authMoonGateClip">
            <circle cx="160" cy="160" r="136" />
          </clipPath>
        </defs>
        <g clipPath="url(#authMoonGateClip)">
          {/* Soft sky / moon */}
          <circle cx="212" cy="96" r="26" fill="rgb(var(--rgb-energy))" opacity="0.55" />
          {/* Distant mountains */}
          <path
            d="M16 296 L96 198 L148 240 L214 172 L308 296 Z"
            fill="rgb(var(--rgb-wood))"
            opacity="0.45"
          />
          {/* Bamboo stalks & leaves */}
          <rect x="74" y="24" width="9" height="272" fill="rgb(var(--rgb-accent))" />
          <rect x="72" y="102" width="13" height="3" fill="rgb(var(--rgb-wood))" />
          <rect x="72" y="182" width="13" height="3" fill="rgb(var(--rgb-wood))" />
          <rect x="104" y="48" width="7" height="248" fill="rgb(var(--rgb-accent))" opacity="0.85" />
          <rect x="102" y="142" width="11" height="3" fill="rgb(var(--rgb-wood))" />
          <path
            d="M83 102 Q114 86 134 98 Q108 110 83 102 Z M83 182 Q112 166 130 180 Q106 190 83 182 Z M74 142 Q48 128 32 140 Q54 150 74 142 Z"
            fill="rgb(var(--rgb-accent))"
          />
        </g>
        {/* Lattice & circular wooden frame */}
        <g stroke="rgb(var(--rgb-wood))" strokeWidth="3.5" opacity="0.55" clipPath="url(#authMoonGateClip)">
          <line x1="110" y1="24" x2="110" y2="296" />
          <line x1="160" y1="24" x2="160" y2="296" />
          <line x1="210" y1="24" x2="210" y2="296" />
          <line x1="24" y1="110" x2="296" y2="110" />
          <line x1="24" y1="160" x2="296" y2="160" />
          <line x1="24" y1="210" x2="296" y2="210" />
        </g>
        <circle cx="160" cy="160" r="136" fill="none" stroke="rgb(var(--rgb-wood))" strokeWidth="10" />
        <circle cx="160" cy="160" r="146" fill="none" stroke="rgb(var(--rgb-wood))" strokeWidth="2" opacity="0.6" />
      </svg>
    </div>
  );
}

/**
 * Small hanging red lantern accent for the Dashboard Study Hero.
 */
export function LanternAccent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 110"
      className={cn('pointer-events-none select-none origin-top animate-lantern-sway', className)}
    >
      <defs>
        <radialGradient id="heroLanternGlow">
          <stop offset="0%" stopColor="#FFD27D" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FF9E2C" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1="32" y1="0" x2="32" y2="24" stroke="#F5C469" strokeWidth="1.5" opacity="0.85" />
      <circle cx="32" cy="48" r="30" fill="url(#heroLanternGlow)" />
      <rect x="23" y="24" width="18" height="4.5" rx="1.5" fill="#F5B301" />
      <ellipse cx="32" cy="48" rx="18" ry="19" fill="#D62828" />
      <ellipse cx="32" cy="48" rx="9" ry="19" fill="none" stroke="#9B1C1C" strokeWidth="1.2" />
      <line x1="32" y1="29" x2="32" y2="67" stroke="#9B1C1C" strokeWidth="1.2" />
      <rect x="23" y="65" width="18" height="4.5" rx="1.5" fill="#F5B301" />
      <path d="M29 70 v16 M32 70 v19 M35 70 v16" stroke="#F5B301" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
