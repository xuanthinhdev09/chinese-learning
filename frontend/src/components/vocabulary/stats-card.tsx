import { useTranslation } from 'react-i18next';
import { ProgressStatsResponse } from '../../api/vocabulary-api';
import {
  BambooProgressBar,
  DoneTeaCupArt,
  DueFlashcardStack,
} from './review-desk-art';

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
            <div key={i} className="h-24 bg-background-alt rounded-xl" />
          ))}
        </div>
        <div className="h-20 bg-background-alt rounded-xl" />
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

  // Four wooden study-cabinet drawers (书匣四屉)
  const drawers = [
    {
      hanzi: '总',
      label: t('vocabulary.stats.total'),
      value: stats.total,
      drawerBg: 'bg-background-alt/75 border-wood/30',
      tagBg: 'bg-wood/15 text-wood dark:text-wood-light',
      valueColor: 'text-foreground',
    },
    {
      hanzi: '新',
      label: t('vocabulary.stats.new'),
      value: stats.new,
      drawerBg: 'bg-primary-subtle border-primary/25',
      tagBg: 'bg-primary-light text-primary-dark',
      valueColor: 'text-primary-dark',
    },
    {
      hanzi: '习',
      label: t('vocabulary.stats.learning'),
      value: stats.learning,
      drawerBg: 'bg-energy-light/75 border-energy/25',
      tagBg: 'bg-energy/15 text-energy-dark',
      valueColor: 'text-energy-dark',
    },
    {
      hanzi: '熟',
      label: t('vocabulary.stats.mastered'),
      value: stats.mastered,
      drawerBg: 'bg-accent-light/70 border-accent/30',
      tagBg: 'bg-primary text-[#FBF7EE]', // Vermilion "mastered" seal stamp
      valueColor: 'text-accent-hover dark:text-accent',
    },
  ];

  return (
    <div className="card overflow-hidden">
      {/* Wooden cabinet top trim */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#5a2d17] via-[#8b4a2b] to-[#5a2d17]" />

      <div className="p-6 sm:p-7">
        {/* Header with streak lantern pill */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-baseline gap-2">
            <h2 className="text-xl font-extrabold text-foreground">
              {t('vocabulary.stats.title')}
            </h2>
            <span className="calligraphy-text text-lg text-primary/85">书匣</span>
          </div>
          {stats.streak > 0 && (
            <div className="badge-energy px-3 py-1 text-xs sm:text-sm border border-energy/25">
              <span aria-hidden="true">🏮</span>
              <span>{t('vocabulary.stats.streakDays', { count: stats.streak })}</span>
            </div>
          )}
        </div>

        {/* Bamboo-node mastery progress bar */}
        {total > 0 && (
          <div className="mb-6">
            <BambooProgressBar masteredPct={masteredPct} learningPct={learningPct} />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
              <span>
                {t('vocabulary.stats.mastered')}: <strong className="text-accent-hover dark:text-accent">{masteredPct}%</strong>
              </span>
              <span>
                {t('vocabulary.stats.learning')}: <strong className="text-energy-dark">{learningPct}%</strong>
              </span>
            </div>
          </div>
        )}

        {/* 4 Wooden Cabinet Drawers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {drawers.map((d) => (
            <div
              key={d.hanzi}
              className={`${d.drawerBg} relative rounded-2xl border p-3.5 sm:p-4 text-center shadow-sm transition-transform hover:-translate-y-0.5`}
            >
              {/* Top paper label tag with calligraphy character */}
              <span
                aria-hidden="true"
                className={`${d.tagBg} calligraphy-text inline-flex h-7 w-7 items-center justify-center rounded-md text-base leading-none mb-2 shadow-sm`}
              >
                {d.hanzi}
              </span>
              <p className={`text-2xl font-extrabold leading-tight ${d.valueColor}`}>
                {d.value}
              </p>
              <p className="text-xs font-medium text-muted mt-0.5">{d.label}</p>
              {/* Brass drawer pull ring */}
              <div
                aria-hidden="true"
                className="mx-auto mt-2.5 h-1.5 w-7 rounded-full bg-[#c88a1e]/45 border border-[#8b4a2b]/30"
              />
            </div>
          ))}
        </div>

        {/* Due Today Desk Tray */}
        <div className="border-t border-border/80 pt-5">
          {stats.dueToday > 0 ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-energy-light/60 border border-energy/25 p-4 sm:p-5">
              <div className="flex items-center gap-4">
                <DueFlashcardStack count={stats.dueToday} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-energy-dark">
                    {t('vocabulary.stats.dueTodayLabel')} · 今日温习
                  </p>
                  <p className="text-2xl font-extrabold text-foreground mt-0.5">
                    {t('vocabulary.stats.dueTodayCount', { count: stats.dueToday })}
                  </p>
                </div>
              </div>
              {onStartReview && (
                <button
                  type="button"
                  onClick={onStartReview}
                  className="btn-primary btn-lg shrink-0"
                >
                  {t('vocabulary.stats.startReview')} →
                </button>
              )}
            </div>
          ) : (
            <div className="text-center py-4 px-5 bg-accent-light/55 border border-accent/25 rounded-2xl">
              <DoneTeaCupArt />
              <p className="text-accent-hover dark:text-accent font-bold">
                {t('vocabulary.stats.allDone')}
              </p>
              <p className="text-sm text-muted mt-1">
                {t('vocabulary.stats.allDoneHint')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
