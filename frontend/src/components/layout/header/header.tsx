import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../../stores/auth-store';
import { useGuestStore } from '../../../stores/guest-store';
import { useDailySession } from '../../../hooks/use-daily-session';
import { Button } from '../../ui/button/button';
import {
  Dropdown,
  DropdownHeader,
  DropdownItem,
  DropdownSeparator,
} from '../../ui/dropdown/dropdown';
import { LanguageToggle } from '../language-toggle/language-toggle';
import { ThemeToggle } from '../theme-toggle';
import { cn } from '../../../utils/cn';
import { UserAvatar } from '../user-avatar';

const HOME_HUB_URL = (import.meta.env.VITE_HOME_HUB_URL as string | undefined)?.trim();

export interface HeaderProps {
  className?: string;
}

export const Header = React.forwardRef<HTMLElement, HeaderProps>(
  ({ className = '' }, ref) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { t } = useTranslation();
    const { isAuthenticated, user, logout } = useAuthStore();
    const isGuest = useGuestStore((state) => state.isGuest);
    const { data: plan } = useDailySession();

    const streak = plan?.streak ?? 0;
    const dueTotal = (plan?.dueVocabularyTotal ?? 0) + (plan?.dueDialogues.length ?? 0);
    const completedToday = plan?.completedToday ?? false;

    const handleLogout = async () => {
      await logout();
      navigate('/login');
    };

    const navItems = [
      {
        to: '/dashboard',
        label: t('nav.today'),
        active: pathname === '/dashboard' || pathname.startsWith('/today'),
      },
      {
        to: '/hsk',
        label: t('nav.hskLevels'),
        active: pathname.startsWith('/hsk') || pathname.startsWith('/learn'),
      },
      {
        to: '/vocabulary/review',
        label: t('nav.review'),
        active: pathname.startsWith('/vocabulary'),
        badge: dueTotal > 0 ? dueTotal : undefined,
      },
    ];

    return (
      <header
        ref={ref}
        className={cn(
          'sticky top-0 z-50 w-full border-b border-border/90 bg-surface/92 backdrop-blur-md shadow-sm',
          'before:block before:h-0.5 before:w-full before:bg-gradient-to-r before:from-wood/70 before:via-primary/80 before:to-wood/70',
          className
        )}
      >
        <div className="container-custom">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand Logo — Vermilion Seal Stamp (印章) */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {HOME_HUB_URL && (
                <a
                  href={HOME_HUB_URL}
                  title="Về ngôi nhà (Home Hub)"
                  className="inline-flex items-center gap-1 rounded-xl border border-border bg-background-alt/70 px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-primary/40 hover:bg-surface hover:text-foreground"
                >
                  <span aria-hidden="true">🏠</span>
                  <span className="hidden sm:inline">Về nhà</span>
                </a>
              )}
              <Link
                to="/dashboard"
                className="flex items-center gap-2.5 group shrink-0"
              >
                <span className="seal-stamp h-9 w-9 text-2xl leading-none transition-transform group-hover:scale-105 group-hover:-rotate-3">
                  书
                </span>
                <div className="flex flex-col leading-none">
                  <span className="font-display font-bold text-base sm:text-lg text-foreground tracking-tight flex items-baseline gap-1.5">
                    <span>Thư Phòng</span>
                    <span className="calligraphy-text text-sm sm:text-base font-normal text-primary opacity-90">
                      书房
                    </span>
                  </span>
                </div>
              </Link>
            </div>

            {/* Primary Desktop Navigation */}
            {isAuthenticated && (
              <nav
                aria-label={t('nav.mainNav')}
                className="hidden md:flex items-center gap-1 rounded-xl bg-background-alt/80 p-1 border border-border/60"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      'relative inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-150',
                      item.active
                        ? 'bg-surface text-primary-dark shadow-sm'
                        : 'text-muted hover:text-foreground hover:bg-surface/60'
                    )}
                  >
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={cn(
                          'inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
                          item.active
                            ? 'bg-energy text-white'
                            : 'bg-energy-light text-energy-dark'
                        )}
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </nav>
            )}

            {/* Right Controls */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Persistent Streak Pill */}
                <Link
                  to="/today"
                  title={t('dashboard.streakLabel')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs sm:text-sm font-bold transition-all border',
                    completedToday || streak > 0
                      ? 'bg-energy-light border-energy/25 text-energy-dark hover:bg-energy/15'
                      : 'bg-background-alt border-border text-muted hover:text-foreground'
                  )}
                >
                  <span aria-hidden="true" className={cn(completedToday && 'animate-pulse-soft')}>
                    🔥
                  </span>
                  <span>{streak}</span>
                </Link>

                <ThemeToggle />
                <LanguageToggle />

                <Dropdown
                  align="end"
                  trigger={
                    <button
                      type="button"
                      className="rounded-full focus:outline-none"
                      aria-label={t('nav.profile')}
                    >
                      <UserAvatar user={user ?? undefined} />
                    </button>
                  }
                >
                  <DropdownHeader className="normal-case">
                    <p className="font-semibold text-foreground text-sm truncate">
                      {user?.username}
                    </p>
                    <p className="text-xs font-normal text-muted truncate">
                      {user?.email}
                    </p>
                  </DropdownHeader>
                  <DropdownSeparator />
                  <DropdownItem onClick={() => navigate('/profile')}>
                    {t('nav.profile')}
                  </DropdownItem>
                  <DropdownItem danger onClick={handleLogout}>
                    {t('nav.logout')}
                  </DropdownItem>
                </Dropdown>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                {isGuest && (
                  <span className="badge-primary hidden sm:inline-flex">
                    {t('guest.badge')}
                  </span>
                )}
                <ThemeToggle />
                <LanguageToggle />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/login')}
                >
                  {t('nav.login')}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/register')}
                >
                  {t('nav.signUp')}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>
    );
  }
);

Header.displayName = 'Header';
