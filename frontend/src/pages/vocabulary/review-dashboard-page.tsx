import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StatsCard } from '../../components/vocabulary/stats-card';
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

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header with subtle refresh action */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
            {t('vocabulary.dashboard.title')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-muted">
            {t('vocabulary.dashboard.subtitle')}
          </p>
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

      {/* Stats Card */}
      <StatsCard
        stats={stats}
        isLoading={isLoading}
        onStartReview={stats?.dueToday > 0 ? handleStartReview : undefined}
      />

      {/* Focused Quick Actions — 3 distinct destinations */}
      <div className="grid sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigate('/today')}
          className="card-interactive p-5 text-left"
        >
          <div className="w-11 h-11 bg-energy-light rounded-xl flex items-center justify-center mb-3.5 text-xl">
            🔥
          </div>
          <h3 className="font-bold text-foreground mb-1">
            {t('nav.today')}
          </h3>
          <p className="text-xs sm:text-sm text-muted">
            {t('dashboard.quickStart')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/vocabulary/study')}
          className="card-interactive p-5 text-left"
        >
          <div className="w-11 h-11 bg-primary-light rounded-xl flex items-center justify-center mb-3.5 text-xl">
            🎯
          </div>
          <h3 className="font-bold text-foreground mb-1">
            {t('vocabulary.dashboard.quiz')}
          </h3>
          <p className="text-xs sm:text-sm text-muted">
            {t('vocabulary.dashboard.quizDesc')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/hsk')}
          className="card-interactive p-5 text-left"
        >
          <div className="w-11 h-11 bg-accent-light rounded-xl flex items-center justify-center mb-3.5 text-xl">
            📖
          </div>
          <h3 className="font-bold text-foreground mb-1">
            {t('vocabulary.dashboard.viewLessons')}
          </h3>
          <p className="text-xs sm:text-sm text-muted">
            {t('vocabulary.dashboard.viewLessonsDesc')}
          </p>
        </button>
      </div>

      {/* Learning Tips */}
      <div className="rounded-2xl border border-primary/20 bg-primary-subtle/80 p-5 sm:p-6">
        <h3 className="font-bold text-foreground mb-3">
          {t('vocabulary.dashboard.tipsTitle')}
        </h3>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-muted">
          <li>• {t('vocabulary.dashboard.tip1')}</li>
          <li>• {t('vocabulary.dashboard.tip2')}</li>
          <li>• {t('vocabulary.dashboard.tip3')}</li>
          <li>• {t('vocabulary.dashboard.tip4')}</li>
        </ul>
      </div>
    </div>
  );
}
