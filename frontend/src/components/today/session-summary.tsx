import { useTranslation } from 'react-i18next';

interface SessionSummaryProps {
  streak: number;
  counts: {
    dialoguesReviewed: number;
    newDialogueDone: boolean;
    keywordsPracticed: number;
    vocabReviewed: number;
  };
  onBack: () => void;
}

/**
 * Celebratory end-of-session recap reinforcing daily habit reward.
 */
export function SessionSummary({ streak, counts, onBack }: SessionSummaryProps) {
  const { t } = useTranslation();
  const totalActions =
    counts.dialoguesReviewed +
    (counts.newDialogueDone ? 1 : 0) +
    counts.keywordsPracticed +
    counts.vocabReviewed;

  return (
    <div className="max-w-lg mx-auto animate-bounce-in">
      <div className="card-elevated p-7 sm:p-8 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-energy-light text-4xl shadow-sm">
          🎉
        </div>
        <h2 className="text-2xl font-extrabold text-foreground mb-2">
          {t('today.summary.title')}
        </h2>
        <p className="text-muted mb-7 text-sm sm:text-base">
          {t('today.summary.completed', { count: totalActions })}
        </p>

        <div className="grid grid-cols-2 gap-3 mb-7">
          <div className="rounded-2xl bg-energy-light/70 border border-energy/20 px-4 py-4">
            <p className="text-2xl mb-1" aria-hidden="true">🔥</p>
            <p className="text-2xl font-extrabold text-energy-dark">{streak}</p>
            <p className="text-xs font-medium text-muted">{t('today.summary.streak')}</p>
          </div>
          <div className="rounded-2xl bg-primary-subtle border border-primary/20 px-4 py-4">
            <p className="text-2xl mb-1" aria-hidden="true">🗣️</p>
            <p className="text-2xl font-extrabold text-primary-dark">{counts.dialoguesReviewed}</p>
            <p className="text-xs font-medium text-muted">{t('today.summary.dialoguesReviewed')}</p>
          </div>
          <div className="rounded-2xl bg-accent-light/60 border border-accent/20 px-4 py-4">
            <p className="text-2xl mb-1" aria-hidden="true">📖</p>
            <p className="text-2xl font-extrabold text-accent-hover dark:text-accent">
              {counts.newDialogueDone ? '✓' : '—'}
            </p>
            <p className="text-xs font-medium text-muted">{t('today.summary.newLesson')}</p>
          </div>
          <div className="rounded-2xl bg-background-alt border border-border px-4 py-4">
            <p className="text-2xl mb-1" aria-hidden="true">🃏</p>
            <p className="text-2xl font-extrabold text-foreground">
              {counts.keywordsPracticed + counts.vocabReviewed}
            </p>
            <p className="text-xs font-medium text-muted">{t('today.summary.wordsPracticed')}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="btn-primary btn-lg w-full"
        >
          {t('today.backHome')}
        </button>

        <p className="text-xs sm:text-sm text-muted mt-5">
          {t('today.summary.seeYouTomorrow')}
        </p>
      </div>
    </div>
  );
}
