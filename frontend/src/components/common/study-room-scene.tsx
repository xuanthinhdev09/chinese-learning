import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../stores/theme-store';
import { useTtsAudio } from '../../hooks/use-tts-audio';
import { cn } from '../../utils/cn';

const HOME_HUB_URL = (import.meta.env.VITE_HOME_HUB_URL as string | undefined)?.trim();

/**
 * Ambient room wall elements matching home-hub's 1F Thư Phòng:
 * - Two swaying red lanterns hanging from the ceiling
 * - Circular Moon Gate window (月洞门) with bamboo, mountains, and day/night sky + moon
 *   Clickable when HOME_HUB_URL is configured — acts as a "gate" back to Home Hub
 */
export function StudyRoomBackdrop() {
  const { t } = useTranslation();
  const theme = useThemeStore((s) => s.theme);
  const isNight = theme === 'night';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Left hanging lantern (visible on wide screens where margins exist) */}
      <svg
        viewBox="0 0 90 150"
        className="hidden xl:block absolute top-16 left-5 w-16 opacity-85 dark:opacity-95 origin-top animate-lantern-sway"
      >
        <defs>
          <radialGradient id="wallLanternGlowL">
            <stop offset="0%" stopColor="#ffb347" stopOpacity={isNight ? '0.85' : '0.35'} />
            <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="45" y1="0" x2="45" y2="30" stroke="#5a2d17" strokeWidth="2" />
        <circle cx="45" cy="58" r="40" fill="url(#wallLanternGlowL)" />
        <rect x="34" y="30" width="22" height="5" rx="1.5" fill="#f5b301" />
        <ellipse cx="45" cy="58" rx="21" ry="20" fill="#d62828" />
        <ellipse cx="45" cy="58" rx="10" ry="20" fill="none" stroke="#9b1c1c" strokeWidth="1.4" />
        <line x1="45" y1="38" x2="45" y2="78" stroke="#9b1c1c" strokeWidth="1.4" />
        <rect x="34" y="76" width="22" height="5" rx="1.5" fill="#f5b301" />
        <path d="M41 81 v16 M45 81 v20 M49 81 v16" stroke="#f5b301" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      {/* Right hanging lantern */}
      <svg
        viewBox="0 0 90 150"
        style={{ animationDelay: '-1.8s' }}
        className="hidden xl:block absolute top-16 right-5 w-14 opacity-80 dark:opacity-95 origin-top animate-lantern-sway"
      >
        <defs>
          <radialGradient id="wallLanternGlowR">
            <stop offset="0%" stopColor="#ffb347" stopOpacity={isNight ? '0.85' : '0.35'} />
            <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="45" y1="0" x2="45" y2="24" stroke="#5a2d17" strokeWidth="2" />
        <circle cx="45" cy="52" r="40" fill="url(#wallLanternGlowR)" />
        <rect x="34" y="24" width="22" height="5" rx="1.5" fill="#f5b301" />
        <ellipse cx="45" cy="52" rx="21" ry="20" fill="#d62828" />
        <ellipse cx="45" cy="52" rx="10" ry="20" fill="none" stroke="#9b1c1c" strokeWidth="1.4" />
        <line x1="45" y1="32" x2="45" y2="72" stroke="#9b1c1c" strokeWidth="1.4" />
        <rect x="34" y="70" width="22" height="5" rx="1.5" fill="#f5b301" />
        <path d="M41 75 v16 M45 75 v20 M49 75 v16" stroke="#f5b301" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      {/* Moon Gate Window (月洞门) on upper-right wall — clickable gate to Home Hub */}
      {HOME_HUB_URL && (
        <a
          href={HOME_HUB_URL}
          title={t('calligraphyScroll.homeHubTooltip')}
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto hidden lg:block absolute top-24 right-8 xl:right-20 w-44 xl:w-52 opacity-40 dark:opacity-55 transition-opacity duration-500 hover:opacity-70 dark:hover:opacity-80 cursor-pointer"
          style={{ outline: 'none' }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              window.open(HOME_HUB_URL, '_blank', 'noopener,noreferrer');
            }
          }}
          tabIndex={0}
          role="link"
          aria-label={t('calligraphyScroll.homeHubTooltip')}
        >
          <svg viewBox="0 0 220 220" className="w-full h-full">
            <defs>
              <clipPath id="roomMoonWindowClip">
                <circle cx="110" cy="110" r="92" />
              </clipPath>
            </defs>
            <circle
              cx="110"
              cy="110"
              r="92"
              fill={isNight ? '#1e2a5a' : '#bfe6ff'}
              className="transition-colors duration-700"
            />
            <g clipPath="url(#roomMoonWindowClip)">
              {/* Moon at night, soft sun halo in day */}
              <circle
                cx="152"
                cy="64"
                r="19"
                fill={isNight ? '#fef3c7' : '#fff7d6'}
                opacity={isNight ? 0.95 : 0.75}
              />
              {/* Mountains */}
              <path
                d="M12 206 L72 136 L108 168 L154 118 L214 206 Z"
                fill={isNight ? '#2b3a6b' : '#7aa7c7'}
                className="transition-colors duration-700"
              />
              {/* Bamboo */}
              <rect x="44" y="16" width="8" height="196" fill="#3f7d3a" />
              <rect x="42" y="72" width="12" height="3" fill="#2f5e2b" />
              <rect x="42" y="132" width="12" height="3" fill="#2f5e2b" />
              <rect x="68" y="34" width="6" height="178" fill="#4d8f46" />
              <rect x="66" y="102" width="10" height="3" fill="#2f5e2b" />
              <path
                d="M52 72 q24 -12 40 -3 q-20 8 -40 3 z M52 132 q24 -12 36 -2 q-20 7 -36 2 z M44 102 q-18 -10 -30 -2 q16 5 30 2 z"
                fill="#4d9a47"
              />
            </g>
            {/* Lattice */}
            <g stroke="#5a2d17" strokeWidth="4" clipPath="url(#roomMoonWindowClip)">
              <line x1="68" y1="16" x2="68" y2="206" />
              <line x1="110" y1="16" x2="110" y2="206" />
              <line x1="152" y1="16" x2="152" y2="206" />
              <line x1="16" y1="68" x2="206" y2="68" />
              <line x1="16" y1="110" x2="206" y2="110" />
              <line x1="16" y1="152" x2="206" y2="152" />
            </g>
            <circle cx="110" cy="110" r="92" fill="none" stroke="#5a2d17" strokeWidth="10" />
            <circle cx="110" cy="110" r="101" fill="none" stroke="#3d1e0f" strokeWidth="2.5" />
            {/* Subtle glow ring on hover/focus */}
            <circle
              cx="110"
              cy="110"
              r="98"
              fill="none"
              stroke="#f5b301"
              strokeWidth="2"
              opacity="0"
              className="group-hover:opacity-60 group-focus-visible:opacity-60 transition-opacity duration-300"
            />
          </svg>
          {/* Tooltip label */}
          <span className="sr-only">{t('calligraphyScroll.homeHubTooltip')}</span>
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-background-alt/95 px-2 py-0.5 text-[10px] font-medium text-muted opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none">
            🌙 {t('calligraphyScroll.homeHubTooltip')}
          </div>
        </a>
      )}
      {!HOME_HUB_URL && (
        <svg
          viewBox="0 0 220 220"
          className="hidden lg:block absolute top-24 right-8 xl:right-20 w-44 xl:w-52 opacity-40 dark:opacity-55 transition-opacity duration-500"
        >
          <defs>
            <clipPath id="roomMoonWindowClip">
              <circle cx="110" cy="110" r="92" />
            </clipPath>
          </defs>
          <circle
            cx="110"
            cy="110"
            r="92"
            fill={isNight ? '#1e2a5a' : '#bfe6ff'}
            className="transition-colors duration-700"
          />
          <g clipPath="url(#roomMoonWindowClip)">
            {/* Moon at night, soft sun halo in day */}
            <circle
              cx="152"
              cy="64"
              r="19"
              fill={isNight ? '#fef3c7' : '#fff7d6'}
              opacity={isNight ? 0.95 : 0.75}
            />
            {/* Mountains */}
            <path
              d="M12 206 L72 136 L108 168 L154 118 L214 206 Z"
              fill={isNight ? '#2b3a6b' : '#7aa7c7'}
              className="transition-colors duration-700"
            />
            {/* Bamboo */}
            <rect x="44" y="16" width="8" height="196" fill="#3f7d3a" />
            <rect x="42" y="72" width="12" height="3" fill="#2f5e2b" />
            <rect x="42" y="132" width="12" height="3" fill="#2f5e2b" />
            <rect x="68" y="34" width="6" height="178" fill="#4d8f46" />
            <rect x="66" y="102" width="10" height="3" fill="#2f5e2b" />
            <path
              d="M52 72 q24 -12 40 -3 q-20 8 -40 3 z M52 132 q24 -12 36 -2 q-20 7 -36 2 z M44 102 q-18 -10 -30 -2 q16 5 30 2 z"
              fill="#4d9a47"
            />
          </g>
          {/* Lattice */}
          <g stroke="#5a2d17" strokeWidth="4" clipPath="url(#roomMoonWindowClip)">
            <line x1="68" y1="16" x2="68" y2="206" />
            <line x1="110" y1="16" x2="110" y2="206" />
            <line x1="152" y1="16" x2="152" y2="206" />
            <line x1="16" y1="68" x2="206" y2="68" />
            <line x1="16" y1="110" x2="206" y2="110" />
            <line x1="16" y1="152" x2="206" y2="152" />
          </g>
          <circle cx="110" cy="110" r="92" fill="none" stroke="#5a2d17" strokeWidth="10" />
          <circle cx="110" cy="110" r="101" fill="none" stroke="#3d1e0f" strokeWidth="2.5" />
        </svg>
      )}
    </div>
  );
}

const CAT_QUOTES = [
  '加油! (jiāyóu) — Cố lên nhé! 🐾',
  '喝杯茶吧! (hē bēi chá ba) — Nghỉ uống tách trà nào 🍵',
  '每天进步一点点! — Mỗi ngày tiến bộ một chút ✨',
  '喵~ (miāo~) — Học xong bài hôm nay chưa? 🐱',
  '温故而知新! — Ôn cũ để biết mới 📖',
];

/**
 * Living study-room furniture strip at the bottom of the page:
 * - Wood wainscoting + floorboards
 * - Left: Wooden bookshelf + Potted Bonsai
 * - Right: Tea table with steaming celadon teapot + 2 cups + Interactive sleeping orange cat
 * - Small Moon Gate (小月洞门) decorative gate on the right wall — clickable when HOME_HUB_URL is set
 */
export function StudyRoomFloor() {
  const { t } = useTranslation();
  const [catMsg, setCatMsg] = useState<string | null>(null);
  const [msgIdx, setMsgIdx] = useState(0);

  const handlePetCat = () => {
    setCatMsg(CAT_QUOTES[msgIdx % CAT_QUOTES.length]);
    setMsgIdx((i) => i + 1);
  };

  return (
    <footer className="relative z-10 mt-auto w-full overflow-hidden select-none pt-10 pb-16 md:pb-0">
      {/* Furniture row sitting on top of the wood floor */}
      <div className="container-custom relative flex items-end justify-between gap-4 -mb-1">
        {/* Left: Bookshelf + Bonsai */}
        <div className="flex items-end gap-2 sm:gap-4 pointer-events-none">
          {/* Compact Wooden Bookshelf */}
          <svg viewBox="0 0 110 92" className="hidden sm:block w-24 h-20 shrink-0">
            <rect x="4" y="4" width="102" height="88" rx="2" fill="#5a2d17" />
            <rect x="9" y="8" width="92" height="80" fill="#3d1e0f" />
            {/* Shelf 1 books */}
            <rect x="12" y="14" width="8" height="24" fill="#b91c1c" />
            <rect x="21" y="18" width="7" height="20" fill="#1e3a8a" />
            <rect x="29" y="12" width="9" height="26" fill="#065f46" />
            <rect x="39" y="16" width="8" height="22" fill="#a16207" />
            <rect x="52" y="15" width="7" height="23" fill="#7c2d12" />
            <rect x="60" y="19" width="9" height="19" fill="#9d174d" />
            <rect x="70" y="13" width="8" height="25" fill="#334155" />
            <rect x="79" y="17" width="8" height="21" fill="#b91c1c" />
            <rect x="4" y="38" width="102" height="4" fill="#5a2d17" />
            {/* Shelf 2 books */}
            <rect x="12" y="47" width="9" height="24" fill="#065f46" />
            <rect x="22" y="51" width="7" height="20" fill="#a16207" />
            <rect x="30" y="46" width="8" height="25" fill="#b91c1c" />
            <rect x="39" y="49" width="8" height="22" fill="#1e3a8a" />
            <rect x="54" y="48" width="9" height="23" fill="#7c2d12" />
            <rect x="64" y="52" width="8" height="19" fill="#334155" />
            <rect x="73" y="46" width="9" height="25" fill="#9d174d" />
            <rect x="83" y="50" width="7" height="21" fill="#065f46" />
            <rect x="4" y="71" width="102" height="4" fill="#5a2d17" />
          </svg>

          {/* Potted Bonsai */}
          <svg viewBox="0 0 80 86" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0">
            <rect x="18" y="68" width="44" height="16" rx="2" fill="#1e3a8a" />
            <rect x="14" y="65" width="52" height="5" rx="1" fill="#1e40af" />
            <path
              d="M40 65 q-4 -20 9 -36 q-13 9 -18 -7"
              stroke="#5a2d17"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <g fill="#2f6b3a">
              <ellipse cx="52" cy="27" rx="19" ry="9.5" />
              <ellipse cx="27" cy="22" rx="14" ry="7.5" />
              <ellipse cx="41" cy="14" rx="13" ry="6.5" fill="#3d8a4a" />
            </g>
          </svg>
        </div>

        {/* Center-right: Tea table with steaming celadon teapot + Interactive sleeping orange cat */}
        <div className="flex items-end gap-3 sm:gap-6 relative">
          {/* Tea Table + Celadon Teapot + 2 Cups + Steam */}
          <svg viewBox="0 0 130 82" className="w-28 sm:w-32 h-20 shrink-0 pointer-events-none">
            {/* Steam */}
            <path
              className="study-steam"
              d="M66 30 q-3 -5 0 -10 q3 -5 0 -10"
              stroke="rgb(var(--rgb-muted))"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            <path
              className="study-steam"
              style={{ animationDelay: '-1.3s' }}
              d="M78 46 q-3 -5 0 -10 q3 -5 0 -10"
              stroke="rgb(var(--rgb-muted))"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
            />
            <path
              className="study-steam"
              style={{ animationDelay: '-2.2s' }}
              d="M71 28 q-3 -5 0 -10 q3 -5 0 -10"
              stroke="rgb(var(--rgb-muted))"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
            />
            {/* Teapot */}
            <path d="M26 42 q-10 2 -8 10 q2 5 8 3" stroke="#6aa58b" strokeWidth="3" fill="none" />
            <path d="M53 47 q10 -2 12 -12 l3 1 q-2 14 -13 16 z" fill="#7fb69e" />
            <ellipse cx="40" cy="48" rx="15" ry="11" fill="#7fb69e" />
            <ellipse cx="40" cy="37" rx="8" ry="3" fill="#6aa58b" />
            <circle cx="40" cy="33" r="2.5" fill="#6aa58b" />
            {/* 2 Tea cups */}
            <rect x="74" y="51" width="10" height="8" rx="2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
            <rect x="90" y="51" width="10" height="8" rx="2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
            {/* Table */}
            <rect x="6" y="59" width="114" height="7" rx="2" fill="#7c2d12" />
            <rect x="14" y="66" width="6" height="16" fill="#5a2d17" />
            <rect x="106" y="66" width="6" height="16" fill="#5a2d17" />
          </svg>

          {/* Interactive Sleeping Orange Cat */}
          <div className="relative flex flex-col items-end">
            {catMsg && (
              <div
                role="status"
                className="mb-1.5 max-w-[230px] rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground shadow-md animate-bounce-in"
              >
                {catMsg}
              </div>
            )}
            <button
              type="button"
              onClick={handlePetCat}
              title={t('calligraphyScroll.catPetTooltip')}
              className="group focus:outline-none cursor-pointer transition-transform hover:scale-105 active:scale-95"
            >
              <svg viewBox="0 0 96 52" className="w-24 h-13">
                <path
                  className="study-cat-tail"
                  d="M72 44 q15 0 14 -15"
                  stroke="#f59e0b"
                  strokeWidth="5"
                  fill="none"
                  strokeLinecap="round"
                />
                <ellipse cx="50" cy="41" rx="23" ry="9" fill="#f59e0b" />
                <path
                  d="M45 33 q2 8 0 16 M55 33 q2 8 0 16"
                  stroke="#d97706"
                  strokeWidth="2"
                  fill="none"
                />
                <path d="M24 33 l2 -8 l5 6 z M32 31 l4 -7 l3 8 z" fill="#f59e0b" />
                <circle cx="30" cy="39" r="9" fill="#f59e0b" />
                <path
                  d="M25 39 q2 1.6 4 0 M32 39 q2 1.6 4 0"
                  stroke="#7c2d12"
                  strokeWidth="1.2"
                  fill="none"
                />
                <text className="study-zzz" x="16" y="24" fontSize="11" fontWeight="700" fill="#8b4a2b">
                  z
                </text>
                <text
                  className="study-zzz"
                  style={{ animationDelay: '-1.5s' }}
                  x="9"
                  y="20"
                  fontSize="9"
                  fontWeight="700"
                  fill="#8b4a2b"
                >
                  z
                </text>
              </svg>
            </button>
          </div>

          {/* Small Moon Gate (小月洞门) — decorative gate on right wall, clickable to Home Hub */}
          {HOME_HUB_URL && (
            <a
              href={HOME_HUB_URL}
              title={t('calligraphyScroll.homeHubTooltip')}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto relative group"
              style={{ outline: 'none' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  window.open(HOME_HUB_URL, '_blank', 'noopener,noreferrer');
                }
              }}
              tabIndex={0}
              role="link"
              aria-label={t('calligraphyScroll.homeHubTooltip')}
            >
              <svg
                viewBox="0 0 80 100"
                className="w-14 h-20 shrink-0 transition-transform duration-300 group-hover:-translate-x-1 group-hover:scale-105"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="smallMoonGateClip">
                    <path d="M40 8 L40 20 Q40 8 72 50 Q40 92 40 92 L40 80 Q40 20 8 50 Q40 8 40 8 Z" />
                  </clipPath>
                  <radialGradient id="gateGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#f5b301" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Gate frame - wood */}
                <path
                  d="M40 8 L40 20 Q40 8 72 50 Q40 92 40 92 L40 80 Q40 20 8 50 Q40 8 40 8 Z"
                  fill="#5a2d17"
                  stroke="#3d1e0f"
                  strokeWidth="2"
                />
                {/* Inner arch - lighter wood */}
                <path
                  d="M40 16 L40 26 Q40 16 64 50 Q40 84 40 84 L40 74 Q40 26 16 50 Q40 16 40 16 Z"
                  fill="#7c3a1f"
                />
                {/* Gate opening - night sky with moon */}
                <circle
                  cx="40"
                  cy="50"
                  r="28"
                  fill="#1e2a5a"
                  clipPath="url(#smallMoonGateClip)"
                />
                {/* Moon */}
                <circle cx="55" cy="35" r="6" fill="#fef3c7" opacity="0.95" clipPath="url(#smallMoonGateClip)" />
                {/* Bamboo silhouette */}
                <rect x="20" y="22" width="3" height="60" fill="#2f5e2b" clipPath="url(#smallMoonGateClip)" />
                <rect x="18" y="45" width="7" height="2" fill="#2f5e2b" clipPath="url(#smallMoonGateClip)" />
                <rect x="18" y="65" width="7" height="2" fill="#2f5e2b" clipPath="url(#smallMoonGateClip)" />
                {/* Lattice bars */}
                <g stroke="#3d1e0f" strokeWidth="2" clipPath="url(#smallMoonGateClip)">
                  <line x1="40" y1="20" x2="40" y2="80" />
                  <line x1="16" y1="50" x2="64" y2="50" />
                </g>
                {/* Subtle glow on hover */}
                <ellipse
                  cx="40"
                  cy="50"
                  rx="30"
                  ry="32"
                  fill="url(#gateGlow)"
                  opacity="0"
                  className="group-hover:opacity-100 transition-opacity duration-500"
                />
              </svg>
              {/* Tooltip */}
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-background-alt/95 px-2 py-0.5 text-[10px] font-medium text-muted opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none">
                🏮 {t('calligraphyScroll.homeHubTooltip')}
              </div>
            </a>
          )}
        </div>
      </div>

      {/* Wooden wainscoting & floorboards strip (matching home-hub study room floor) */}
      <div className="w-full border-t-4 border-[#5a2d17] bg-[#8b4a2b] dark:bg-[#3d2012]">
        <div className="h-2.5 w-full bg-[#6b3a22] dark:bg-[#2a150b] border-t border-[#5a2d17]/70" />
      </div>
    </footer>
  );
}

const DAILY_HANZI: ReadonlyArray<[string, string, string, string]> = [
  ['学', 'xué', 'học tập', 'to learn, study'],
  ['书', 'shū', 'sách, thư pháp', 'book, calligraphy'],
  ['茶', 'chá', 'trà', 'tea'],
  ['家', 'jiā', 'nhà', 'home, family'],
  ['静', 'jìng', 'tĩnh lặng', 'quiet, still'],
  ['道', 'dào', 'con đường', 'the way, path'],
  ['心', 'xīn', 'trái tim', 'heart, mind'],
  ['梦', 'mèng', 'giấc mơ', 'dream'],
  ['月', 'yuè', 'mặt trăng', 'moon'],
  ['光', 'guāng', 'ánh sáng', 'light'],
  ['和', 'hé', 'hòa hợp', 'harmony, peace'],
  ['友', 'yǒu', 'bạn bè', 'friend'],
  ['福', 'fú', 'phúc lành', 'blessing, fortune'],
  ['春', 'chūn', 'mùa xuân', 'spring'],
];

/**
 * Interactive Hanging Calligraphy Scroll (卷轴) for the Dashboard,
 * mirroring the scroll hanging on the wall of Thư Phòng in home-hub.
 */
export function CalligraphyScrollWidget({ className }: { className?: string }) {
  const { t, i18n } = useTranslation();
  const [index, setIndex] = useState(() => new Date().getDate() % DAILY_HANZI.length);
  const [drawKey, setDrawKey] = useState(0);
  const { play, isBusy } = useTtsAudio();

  const [hanzi, pinyin, meaningVi, meaningEn] = DAILY_HANZI[index];
  const meaning = i18n.language === 'en' ? meaningEn : meaningVi;

  const handleNext = () => {
    setIndex((i) => (i + 1) % DAILY_HANZI.length);
    setDrawKey((k) => k + 1);
  };

  return (
    <section className={cn('card p-5 flex flex-col items-center text-center', className)}>
      <div className="w-full flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          {t('calligraphyScroll.title')}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => play(hanzi)}
            disabled={isBusy}
            title={t('calligraphyScroll.pronounce')}
            className="inline-flex items-center gap-1 rounded-lg bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary-dark hover:bg-primary hover:text-[#FBF7EE] transition-colors disabled:opacity-50"
          >
            <span aria-hidden="true">{isBusy ? '🔊' : '🔈'}</span>
            <span>{t('calligraphyScroll.listen')}</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            title={t('calligraphyScroll.changeChar')}
            className="inline-flex items-center rounded-lg border border-border bg-background-alt/70 px-2.5 py-1 text-xs font-semibold text-muted hover:text-foreground hover:border-primary/40 transition-colors"
          >
            {t('calligraphyScroll.changeBtn')}
          </button>
        </div>
      </div>

      {/* Hanging scroll SVG */}
      <button
        type="button"
        onClick={handleNext}
        title={t('calligraphyScroll.nextCharTooltip')}
        className="group relative w-full max-w-[230px] focus:outline-none cursor-pointer"
      >
        <svg viewBox="0 0 220 205" className="w-full h-auto drop-shadow-sm">
          {/* Hanging cord & nail */}
          <path d="M110 6 L46 24 M110 6 L174 24" stroke="#5a2d17" strokeWidth="1.5" />
          <circle cx="110" cy="6" r="3" fill="#5a2d17" />
          {/* Top wooden roller */}
          <rect x="26" y="22" width="168" height="9" rx="4.5" fill="#5a2d17" />
          <rect x="20" y="23.5" width="8" height="6" rx="2" fill="#3d1e0f" />
          <rect x="192" y="23.5" width="8" height="6" rx="2" fill="#3d1e0f" />
          {/* Xuan paper body */}
          <rect
            x="38"
            y="31"
            width="144"
            height="156"
            className="fill-[#f8f1de] dark:fill-[#2c2119] stroke-[#dfd0b4] dark:stroke-[#4a3728]"
            strokeWidth="1.2"
          />
          {/* Subtle inner border */}
          <rect
            x="45"
            y="38"
            width="130"
            height="142"
            fill="none"
            stroke="#c8a97e"
            strokeOpacity="0.45"
            strokeWidth="0.8"
          />
          {/* Animated Calligraphy Hanzi */}
          <text
            key={drawKey}
            x="110"
            y="114"
            textAnchor="middle"
            className="calligraphy-text study-hanzi-draw fill-[#231710] dark:fill-[#f5e9d3] stroke-[#231710] dark:stroke-[#f5e9d3]"
            fontSize="76"
            strokeWidth="1.2"
          >
            {hanzi}
          </text>
          {/* Pinyin & Meaning */}
          <text
            x="110"
            y="145"
            textAnchor="middle"
            className="fill-[#8b4a2b] dark:fill-[#e5a93b]"
            fontSize="15"
            fontWeight="700"
          >
            {pinyin}
          </text>
          <text
            x="110"
            y="165"
            textAnchor="middle"
            className="fill-[#6b5646] dark:fill-[#b59e88]"
            fontSize="12.5"
            fontWeight="500"
          >
            {meaning}
          </text>
          {/* Vermilion Seal Stamp */}
          <rect x="155" y="159" width="13" height="13" rx="2" fill="#c1121f" opacity="0.88" />
          <text x="161.5" y="168.5" textAnchor="middle" fontSize="8" fill="#fbf7ee" className="calligraphy-text">
            印
          </text>
          {/* Bottom wooden roller */}
          <rect x="26" y="185" width="168" height="10" rx="5" fill="#5a2d17" />
          <rect x="20" y="186.5" width="8" height="7" rx="2" fill="#3d1e0f" />
          <rect x="192" y="186.5" width="8" height="7" rx="2" fill="#3d1e0f" />
        </svg>
      </button>
    </section>
  );
}

/**
 * Miniature wooden bookshelf emblem for the HSK Roadmap header.
 */
export function BookshelfEmblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" aria-hidden="true" className={cn('w-12 h-11 shrink-0', className)}>
      <rect x="2" y="2" width="60" height="52" rx="4" fill="#5a2d17" />
      <rect x="6" y="6" width="52" height="44" rx="2" fill="#3d1e0f" />
      {/* 6 books matching the 6 HSK mineral pigment colors */}
      <rect x="9" y="10" width="7" height="16" rx="1" fill="#4E8B6F" />
      <rect x="17" y="12" width="7" height="14" rx="1" fill="#3B6E8C" />
      <rect x="25" y="9" width="7" height="17" rx="1" fill="#7B5B8C" />
      <rect x="33" y="11" width="7" height="15" rx="1" fill="#C28222" />
      <rect x="41" y="10" width="7" height="16" rx="1" fill="#B82925" />
      <rect x="49" y="12" width="6" height="14" rx="1" fill="#7A6B63" />
      <rect x="4" y="26" width="56" height="3.5" fill="#5a2d17" />
      <rect x="10" y="33" width="10" height="14" rx="1" fill="#a16207" />
      <rect x="21" y="35" width="8" height="12" rx="1" fill="#b91c1c" />
      <rect x="31" y="32" width="9" height="15" rx="1" fill="#065f46" />
      <rect x="42" y="34" width="12" height="13" rx="1" fill="#1e3a8a" />
    </svg>
  );
}