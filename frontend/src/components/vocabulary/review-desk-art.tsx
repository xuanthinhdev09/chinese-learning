import { cn } from '../../utils/cn';

/**
 * Segmented Bamboo Stalk Progress Bar (竹节) replacing a plain progress bar.
 * Shows mastered (celadon bamboo green) + learning (warm lantern gold) segments.
 */
export function BambooProgressBar({
  masteredPct,
  learningPct,
  className,
}: {
  masteredPct: number;
  learningPct: number;
  className?: string;
}) {
  const m = Math.max(0, Math.min(100, masteredPct));
  const l = Math.max(0, Math.min(100 - m, learningPct));

  return (
    <div className={cn('relative flex items-center gap-2', className)}>
      <div className="relative flex h-3.5 w-full overflow-hidden rounded-full border border-[#5a2d17]/25 bg-background-alt shadow-inner">
        {m > 0 && (
          <div
            className="h-full bg-gradient-to-r from-[#3f7d3a] to-[#5ea658] transition-all duration-600"
            style={{ width: `${m}%` }}
          />
        )}
        {l > 0 && (
          <div
            className="h-full bg-gradient-to-r from-[#c88a1e] to-[#e5a93b] transition-all duration-600"
            style={{ width: `${l}%` }}
          />
        )}
        {/* Bamboo node joints */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-5"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="border-r border-[#3d1e0f]/25 dark:border-[#18120e]/45 last:border-r-0"
            />
          ))}
        </div>
      </div>
      {/* Little bamboo leaf tip */}
      <svg viewBox="0 0 28 20" aria-hidden="true" className="w-6 h-5 shrink-0">
        <path d="M2 13 Q13 3 25 7 Q15 15 2 13 Z" fill="#4E8B6F" />
        <path d="M5 14 Q14 11 21 17 Q11 19 5 14 Z" fill="#3f7d3a" opacity="0.85" />
      </svg>
    </div>
  );
}

/**
 * Stack of Xuan-paper flashcards tied with a red silk ribbon for Due Today.
 */
export function DueFlashcardStack({ count }: { count: number }) {
  const layers = count >= 20 ? 3 : count >= 6 ? 2 : 1;
  return (
    <svg viewBox="0 0 92 78" aria-hidden="true" className="w-20 h-16 shrink-0 drop-shadow-sm">
      {layers >= 3 && (
        <rect
          x="14"
          y="24"
          width="66"
          height="46"
          rx="6"
          transform="rotate(-5 47 47)"
          className="fill-[#e9d8b8] dark:fill-[#38291e] stroke-[#b89b72] dark:stroke-[#5c4433]"
          strokeWidth="1.2"
        />
      )}
      {layers >= 2 && (
        <rect
          x="13"
          y="18"
          width="66"
          height="46"
          rx="6"
          transform="rotate(3 46 41)"
          className="fill-[#f2e4c9] dark:fill-[#423124] stroke-[#c4a77d] dark:stroke-[#684d3a]"
          strokeWidth="1.2"
        />
      )}
      {/* Top Xuan paper card */}
      <rect
        x="12"
        y="12"
        width="66"
        height="46"
        rx="6"
        className="fill-[#fbf7ee] dark:fill-[#2c2119] stroke-[#c8a97e] dark:stroke-[#6b4f3b]"
        strokeWidth="1.5"
      />
      {/* Red silk ribbon */}
      <rect x="12" y="30" width="66" height="6" fill="#c1121f" opacity="0.85" />
      <rect x="41" y="12" width="6" height="46" fill="#c1121f" opacity="0.85" />
      {/* Center seal medallion */}
      <circle cx="44" cy="33" r="11" fill="#b82925" stroke="#f5b301" strokeWidth="1.5" />
      <text
        x="44"
        y="37.5"
        textAnchor="middle"
        fontSize="12"
        fill="#fbf7ee"
        className="calligraphy-text"
      >
        温
      </text>
    </svg>
  );
}

/**
 * Steaming celadon teacup + vermilion "清" seal when all due reviews are finished.
 */
export function DoneTeaCupArt() {
  return (
    <svg viewBox="0 0 88 70" aria-hidden="true" className="w-20 h-16 mx-auto mb-1">
      {/* Steam */}
      <path
        className="study-steam"
        d="M36 26 q-3 -5 0 -10 q3 -5 0 -10"
        stroke="rgb(var(--rgb-accent))"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        className="study-steam"
        style={{ animationDelay: '-1.4s' }}
        d="M46 24 q-3 -5 0 -10 q3 -5 0 -10"
        stroke="rgb(var(--rgb-accent))"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      {/* Saucer */}
      <ellipse cx="42" cy="56" rx="28" ry="6" fill="#5a2d17" opacity="0.85" />
      {/* Celadon cup */}
      <path d="M22 34 h40 v10 a18 14 0 0 1 -40 0 z" fill="#7fb69e" stroke="#4E8B6F" strokeWidth="1.2" />
      <ellipse cx="42" cy="34" rx="20" ry="4.5" fill="#9fd1ba" stroke="#4E8B6F" strokeWidth="1" />
      <ellipse cx="42" cy="34.5" rx="15" ry="2.8" fill="#4E8B6F" opacity="0.55" />
      {/* Small vermilion seal stamp */}
      <rect x="64" y="14" width="18" height="18" rx="3" fill="#b82925" />
      <text x="73" y="27" textAnchor="middle" fontSize="11" fill="#fbf7ee" className="calligraphy-text">
        清
      </text>
    </svg>
  );
}

/**
 * Three bespoke desk-object illustrations for the Quick Action cards:
 * - lantern: Today's session
 * - brush: Calligraphy brush & inkstone (Vocabulary Quiz)
 * - books: Traditional thread-bound Chinese books (HSK Roadmap)
 */
export function DeskActionArt({ kind }: { kind: 'lantern' | 'brush' | 'books' }) {
  if (kind === 'lantern') {
    return (
      <svg viewBox="0 0 56 56" aria-hidden="true" className="w-12 h-12 shrink-0">
        <defs>
          <radialGradient id="deskLanternGlow">
            <stop offset="0%" stopColor="#ffb347" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="28" cy="27" r="24" fill="url(#deskLanternGlow)" />
        <line x1="28" y1="4" x2="28" y2="12" stroke="#5a2d17" strokeWidth="2" />
        <rect x="21" y="12" width="14" height="3.5" rx="1" fill="#f5b301" />
        <ellipse cx="28" cy="27" rx="14" ry="13" fill="#d62828" />
        <ellipse cx="28" cy="27" rx="7" ry="13" fill="none" stroke="#9b1c1c" strokeWidth="1.2" />
        <line x1="28" y1="14" x2="28" y2="40" stroke="#9b1c1c" strokeWidth="1.2" />
        <rect x="21" y="39" width="14" height="3.5" rx="1" fill="#f5b301" />
        <path d="M25 43 v8 M28 43 v10 M31 43 v8" stroke="#f5b301" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'brush') {
    return (
      <svg viewBox="0 0 56 56" aria-hidden="true" className="w-12 h-12 shrink-0">
        {/* Inkstone (砚台) */}
        <rect x="10" y="30" width="32" height="18" rx="5" fill="#3a3330" stroke="#1f1b19" strokeWidth="1.5" />
        <ellipse cx="26" cy="39" rx="11" ry="5" fill="#171413" />
        <ellipse cx="24" cy="38" rx="4" ry="1.5" fill="#5c534e" opacity="0.5" />
        {/* Calligraphy brush resting diagonally */}
        <g transform="rotate(-34 32 26)">
          <rect x="22" y="6" width="5" height="30" rx="2.5" fill="#8b4a2b" />
          <rect x="22" y="33" width="5" height="3.5" fill="#f5b301" />
          <path d="M22 36.5 Q24.5 47 24.5 47 Q27 36.5 27 36.5 Z" fill="#1c1917" />
        </g>
      </svg>
    );
  }

  // Thread-bound books (线装书)
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" className="w-12 h-12 shrink-0">
      {/* Bottom book */}
      <rect x="8" y="34" width="40" height="12" rx="2.5" fill="#3B6E8C" stroke="#24485e" strokeWidth="1.2" />
      <rect x="10" y="36" width="36" height="3" fill="#f8f1de" opacity="0.85" />
      {/* Middle book */}
      <rect x="11" y="23" width="36" height="11" rx="2.5" fill="#4E8B6F" stroke="#2e5c47" strokeWidth="1.2" />
      <rect x="13" y="25" width="32" height="2.8" fill="#f8f1de" opacity="0.85" />
      {/* Top book */}
      <rect x="9" y="12" width="38" height="11" rx="2.5" fill="#b82925" stroke="#7d1916" strokeWidth="1.2" />
      <rect x="11" y="14" width="34" height="2.8" fill="#f8f1de" opacity="0.85" />
      {/* Thread binding stitches */}
      <g stroke="#f5b301" strokeWidth="1.3">
        <line x1="17" y1="12" x2="17" y2="23" />
        <line x1="17" y1="34" x2="17" y2="46" />
      </g>
    </svg>
  );
}
