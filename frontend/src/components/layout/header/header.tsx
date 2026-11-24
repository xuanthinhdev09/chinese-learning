import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../../stores/auth-store';
import { useDailySession } from '../../../hooks/use-daily-session';
import { Button } from '../../ui/button/button';
import {
  Dropdown,
  DropdownHeader,
  DropdownItem,
  DropdownSeparator,
} from '../../ui/dropdown/dropdown';
import { LanguageToggle } from '../language-toggle/language-toggle';
import { cn } from '../../../utils/cn';
import { UserAvatar } from '../user-avatar';

export interface HeaderProps {
  className?: string;
}

export const Header = React.forwardRef<HTMLElement, HeaderProps>(
  ({ className = '' }, ref) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { t } = useTranslation();
    const { isAuthenticated, user, logout } = useAuthStore();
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
          'sticky top-0 z-50 w-full border-b border-border/80 bg-surface/90 backdrop-blur-md',
          className
        )}
      >
        <div className="container-custom">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand Logo */}
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 group shrink-0"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white font-bold text-lg chinese-text shadow-sm transition-transform group-hover:scale-105">
                中
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-display font-bold text-base sm:text-lg text-foreground tracking-tight">
                  HSK Learning
                </span>
              </div>
            </Link>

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
