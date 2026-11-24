import { useTranslation } from 'react-i18next';
import { ProgressStatsResponse } from '../../api/vocabulary-api';

interface StatsCardProps {
  stats: ProgressStatsResponse | null;
  isLoading?: boolean;
  onStartReview?: () => void;
}

export function StatsCard({ stats, isLoading, onStartReview }: StatsCardProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="card p-6 animate-pulse">
        <div className="h-5 bg-background-alt rounded w-1/3 mb-5" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-background-alt rounded-xl" />
          ))}
        </div>
        <div className="h-12 bg-background-alt rounded-xl" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="card p-6">
        <p className="text-muted">{t('vocabulary.stats.loadError')}</p>
      </div>
    );
  }

  const total = Math.max(stats.total, 0);
  const masteredPct = total > 0 ? Math.round((stats.mastered / total) * 100) : 0;
  const learningPct = total > 0 ? Math.round((stats.learning / total) * 100) : 0;

  const statItems = [
    {
      label: t('vocabulary.stats.total'),
      value: stats.total,
      bgColor: 'bg-background-alt/80 border-border',
      valueColor: 'text-foreground',
    },
    {
      label: t('vocabulary.stats.new'),
      value: stats.new,
      bgColor: 'bg-primary-subtle border-primary/20',
      valueColor: 'text-primary-dark',
    },
    {
      label: t('vocabulary.stats.learning'),
      value: stats.learning,
      bgColor: 'bg-energy-light/75 border-energy/20',
      valueColor: 'text-energy-dark',
    },
    {
      label: t('vocabulary.stats.mastered'),
      value: stats.mastered,
      bgColor: 'bg-accent-light/70 border-accent/25',
      valueColor: 'text-emerald-800',
    },
  ];

  return (
    <div className="card p-6 sm:p-7">
      {/* Header with streak */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <h2 className="text-xl font-extrabold text-foreground">
          {t('vocabulary.stats.title')}
        </h2>
        {stats.streak > 0 && (
          <div className="badge-energy px-3 py-1 text-xs sm:text-sm">
            <span aria-hidden="true">🔥</span>
            <span>{t('vocabulary.stats.streakDays', { count: stats.streak })}</span>
          </div>
        )}
      </div>

      {/* Stacked mastery distribution bar */}
      {total > 0 && (
        <div className="mb-5">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-background-alt">
            {masteredPct > 0 && (
              <div
                className="bg-accent transition-all duration-600"
                style={{ width: `${masteredPct}%` }}
              />
            )}
            {learningPct > 0 && (
              <div
                className="bg-energy transition-all duration-600"
                style={{ width: `${learningPct}%` }}
              />
            )}
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {statItems.map((item) => (
          <div
            key={item.label}
            className={`${item.bgColor} rounded-2xl border p-4 text-center`}
          >
            <p className={`text-2xl font-extrabold mb-0.5 ${item.valueColor}`}>
              {item.value}
            </p>
            <p className="text-xs font-medium text-muted">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Due Today CTA section */}
      <div className="border-t border-border/80 pt-5">
        {stats.dueToday > 0 ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-energy-light/60 border border-energy/20 p-4 sm:p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-energy-dark">
                {t('vocabulary.stats.dueTodayLabel')}
              </p>
              <p className="text-2xl font-extrabold text-foreground mt-0.5">
                {t('vocabulary.stats.dueTodayCount', { count: stats.dueToday })}
              </p>
            </div>
            {onStartReview && (
              <button
                type="button"
                onClick={onStartReview}
                className="btn-energy btn-lg shrink-0"
              >
                {t('vocabulary.stats.startReview')} →
              </button>
            )}
          </div>
        ) : (
          <div className="text-center py-4 px-5 bg-accent-light/50 border border-accent/20 rounded-2xl">
            <p className="text-emerald-800 font-bold">
              {t('vocabulary.stats.allDone')}
            </p>
            <p className="text-sm text-emerald-700/80 mt-1">
              {t('vocabulary.stats.allDoneHint')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
