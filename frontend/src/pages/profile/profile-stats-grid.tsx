import { useTranslation } from 'react-i18next';
import { useProfileStats } from './hooks/use-profile-hooks';

/**
 * Learning-stat cards powered by GET /users/me/stats.
 */
export function ProfileStatsGrid() {
  const { t } = useTranslation();
  const { data: stats, isLoading, isError } = useProfileStats();

  const cards = [
    {
      emoji: '🃏',
      label: t('profile.stats.vocabLearned'),
      value: stats?.vocabularyLearned,
      color: 'text-primary-dark',
      bg: 'bg-primary-subtle border-primary/20',
    },
    {
      emoji: '📖',
      label: t('profile.stats.lessonsCompleted'),
      value: stats?.lessonsCompleted,
      color: 'text-accent-hover dark:text-accent',
      bg: 'bg-accent-light/60 border-accent/20',
    },
    {
      emoji: '🔥',
      label: t('profile.stats.streak'),
      value: stats?.streakDays,
      color: 'text-energy-dark',
      bg: 'bg-energy-light/70 border-energy/20',
    },
    {
      emoji: '📅',
      label: t('profile.stats.activeDays'),
      value: stats?.activeDays,
      color: 'text-energy-dark',
      bg: 'bg-warning-light/60 border-warning/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-2xl border p-5 text-center ${card.bg}`}
        >
          <p className="text-2xl mb-1" aria-hidden="true">{card.emoji}</p>
          <p className={`text-2xl sm:text-3xl font-extrabold ${card.color}`}>
            {isLoading ? '…' : isError ? '—' : card.value ?? 0}
          </p>
          <p className="text-xs font-medium text-muted mt-1">{card.label}</p>
        </div>
      ))}
      {isError && (
        <p className="col-span-2 sm:col-span-4 text-sm text-destructive text-center" role="alert">
          {t('profile.stats.loadError')}
        </p>
      )}
    </div>
  );
}
