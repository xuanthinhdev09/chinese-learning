import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StatsCard } from '../../components/vocabulary/stats-card';
import { DeskActionArt } from '../../components/vocabulary/review-desk-art';
import { useVocabularyStore } from '../../stores/vocabulary-store';
import { translateApiError } from '../../utils/translate-api-error';

export function ReviewDashboardPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { getProgressStats } = useVocabularyStore();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getProgressStats();
      setStats(result);
    } catch (err) {
      setError(translateApiError(err, t));
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartReview = () => {
    navigate('/vocabulary/study?mode=quiz&due=1');
  };

  const deskActions = [
    {
      kind: 'lantern' as const,
      title: t('nav.today'),
      desc: t('dashboard.quickStart'),
      hanzi: '日',
      onClick: () => navigate('/today'),
    },
    {
      kind: 'brush' as const,
      title: t('vocabulary.dashboard.quiz'),
      desc: t('vocabulary.dashboard.quizDesc'),
      hanzi: '练',
      onClick: () => navigate('/vocabulary/study'),
    },
    {
      kind: 'books' as const,
      title: t('vocabulary.dashboard.viewLessons'),
      desc: t('vocabulary.dashboard.viewLessonsDesc'),
      hanzi: '籍',
      onClick: () => navigate('/hsk'),
    },
  ];

  const tips = [
    t('vocabulary.dashboard.tip1'),
    t('vocabulary.dashboard.tip2'),
    t('vocabulary.dashboard.tip3'),
    t('vocabulary.dashboard.tip4'),
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header with Vermilion Seal Stamp */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="seal-stamp h-12 w-12 rounded-xl text-3xl shrink-0"
          >
            温
          </span>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display flex items-baseline gap-2">
              <span>{t('vocabulary.dashboard.title')}</span>
              <span className="calligraphy-text text-xl font-normal text-primary/85 hidden sm:inline">
                案头温习
              </span>
            </h1>
            <p className="mt-1 text-sm sm:text-base text-muted">
              {t('vocabulary.dashboard.subtitle')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadStats}
          disabled={isLoading}
          className="btn-ghost btn-sm border border-border shrink-0"
          title={t('vocabulary.dashboard.refresh')}
        >
          <span aria-hidden="true" className={isLoading ? 'animate-spin' : ''}>🔄</span>
          <span className="hidden sm:inline">{t('vocabulary.dashboard.refresh')}</span>
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-destructive-light/60 border border-destructive/20 rounded-2xl p-4">
          <p className="text-destructive text-sm font-medium">{error}</p>
          <button
            type="button"
            onClick={loadStats}
            className="mt-2 text-xs font-bold underline text-destructive"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Wooden Study Cabinet + Bamboo Progress + Due Flashcard Stack */}
      <StatsCard
        stats={stats}
        isLoading={isLoading}
        onStartReview={stats?.dueToday > 0 ? handleStartReview : undefined}
      />

      {/* 3 Desk Objects — Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        {deskActions.map((item) => (
          <button
            key={item.kind}
            type="button"
            onClick={item.onClick}
            className="card-interactive group relative overflow-hidden p-5 text-left"
          >
            {/* Faint decorative calligraphy watermark */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none calligraphy-text absolute -right-1 -bottom-3 text-6xl text-wood/[0.08] dark:text-foreground/[0.06] transition-transform group-hover:scale-110"
            >
              {item.hanzi}
            </span>
            <div className="relative z-10">
              <div className="mb-3 transition-transform duration-200 group-hover:-translate-y-0.5">
                <DeskActionArt kind={item.kind} />
              </div>
              <h3 className="font-bold text-foreground mb-1 group-hover:text-primary-dark transition-colors">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                {item.desc}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Study Notebook — Learning Tips */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-card">
        {/* Left thread-bound notebook spine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-[#5a2d17] via-[#8b4a2b] to-[#5a2d17]"
        />
        <div className="pl-3">
          <div className="flex items-center gap-2 mb-3">
            <span className="calligraphy-text text-lg text-primary">札记</span>
            <h3 className="font-bold text-foreground">
              {t('vocabulary.dashboard.tipsTitle')}
            </h3>
          </div>
          <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-muted">
            {tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 rounded-full bg-primary/75 shrink-0"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
