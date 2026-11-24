import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../utils/cn';

export interface BreadcrumbConfig {
  labelKey: string;
  to?: string;
}

/**
 * Route-prefix breadcrumb configuration (max 2 levels: Home + current/parent section).
 * Covers detail & study routes including /learn/:lessonId and /today.
 */
const crumbByPrefix: Array<{ prefix: string } & BreadcrumbConfig> = [
  { prefix: '/today', labelKey: 'nav.today' },
  { prefix: '/vocabulary/study', labelKey: 'nav.review', to: '/vocabulary/review' },
  { prefix: '/vocabulary/review', labelKey: 'nav.review' },
  { prefix: '/hsk/', labelKey: 'nav.hskLevels', to: '/hsk' },
  { prefix: '/learn/', labelKey: 'nav.hskLevels', to: '/hsk' },
  { prefix: '/lessons/', labelKey: 'nav.hskLevels', to: '/hsk' },
];

export function getBreadcrumb(pathname: string): BreadcrumbConfig | null {
  return crumbByPrefix.find((c) => pathname.startsWith(c.prefix)) ?? null;
}

/**
 * Clean inline breadcrumb rendered in-flow at the top of sub-pages.
 * Eliminates sticky/fixed overlap issues on mobile and wide study views.
 */
export function Breadcrumbs() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const crumb = getBreadcrumb(pathname);

  if (!crumb) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-border/80 px-3 py-1.5 text-xs sm:text-sm shadow-sm">
        <li>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 font-medium text-muted hover:text-primary transition-colors"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z" />
            </svg>
            <span>{t('nav.home')}</span>
          </Link>
        </li>

        <li aria-hidden="true" className="text-border select-none">
          /
        </li>

        <li>
          {crumb.to ? (
            <Link
              to={crumb.to}
              className={cn(
                'inline-flex items-center gap-1 font-semibold text-primary-dark hover:text-primary transition-colors'
              )}
            >
              <span>←</span>
              <span>{t(crumb.labelKey)}</span>
            </Link>
          ) : (
            <span className="font-semibold text-foreground">
              {t(crumb.labelKey)}
            </span>
          )}
        </li>
      </ol>
    </nav>
  );
}
