import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDailySession } from '../../hooks/use-daily-session';
import { cn } from '../../utils/cn';

/**
 * Thumb-friendly fixed bottom navigation bar for mobile learners.
 * Keeps Daily Home, HSK Roadmap, Review (with due badge), and Profile one tap away.
 */
export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const { data: plan } = useDailySession();

  const dueTotal = (plan?.dueVocabularyTotal ?? 0) + (plan?.dueDialogues.length ?? 0);

  const items = [
    {
      to: '/dashboard',
      label: t('nav.today'),
      active: pathname === '/dashboard' || pathname.startsWith('/today'),
      icon: (active: boolean) => (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={active ? 1.8 : 2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M3 12h2m14 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      to: '/hsk',
      label: t('nav.hskLevels'),
      active: pathname.startsWith('/hsk') || pathname.startsWith('/learn'),
      icon: (active: boolean) => (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={active ? 1.8 : 2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5A2.5 2.5 0 016.5 4H12v16H6.5A2.5 2.5 0 014 17.5v-11zM20 6.5A2.5 2.5 0 0017.5 4H12v16h5.5a2.5 2.5 0 002.5-2.5v-11z" />
        </svg>
      ),
    },
    {
      to: '/vocabulary/review',
      label: t('nav.review'),
      active: pathname.startsWith('/vocabulary'),
      badge: dueTotal > 0 ? dueTotal : undefined,
      icon: (active: boolean) => (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.3 : 2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 0113.66-5.66L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.66 5.66L4 15.5M4 20v-4.5h4.5" />
        </svg>
      ),
    },
    {
      to: '/profile',
      label: t('nav.profile'),
      active: pathname.startsWith('/profile'),
      icon: (active: boolean) => (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={active ? 1.8 : 2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      aria-label={t('nav.mainNav')}
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto px-2">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              'relative flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors',
              item.active ? 'text-primary font-semibold' : 'text-muted hover:text-foreground'
            )}
          >
            <span className="relative">
              {item.icon(item.active)}
              {item.badge !== undefined && (
                <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-[1.1rem] items-center justify-center rounded-full bg-energy px-1 py-0.5 text-[10px] font-bold leading-none text-white">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </span>
            <span className="text-[11px] leading-tight truncate max-w-[4.5rem]">
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
