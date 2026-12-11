import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/auth-store';
import { PageLoading } from '../../components/common';
import { LanternAccent } from '../../components/common/study-decor';
import { CalligraphyScrollWidget } from '../../components/common/study-room-scene';
import { getLessonStatus } from '../../api/daily-session';
import { useCurrentLesson, useDailySession } from '../../hooks/use-daily-session';
import { cn } from '../../utils/cn';

const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/**
 * Compute Mon..Sun active indicators from current streak and whether today is completed.
 * Index 0 = Monday .. 6 = Sunday.
 */
function buildWeekStrip(streak: number, completedToday: boolean) {
  const jsDay = new Date().getDay(); // 0=Sun..6=Sat
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const activeCount = Math.max(0, streak);

  return WEEKDAY_KEYS.map((key, idx) => {
    const isToday = idx === todayIdx;
    const isFuture = idx > todayIdx;
    let isDone = false;

    if (!isFuture && activeCount > 0) {
      const daysAgo = todayIdx - idx;
      if (completedToday) {
        isDone = daysAgo < activeCount;
      } else {
        isDone = daysAgo >= 1 && daysAgo <= activeCount;
      }
    }

    return { key, isToday, isFuture, isDone };
  });
}

/**
 * Daily Learning Hub: guides learners straight into their daily session (/today),
 * visualizes the 7-day habit streak, surfaces the in-progress lesson's 3-step state,
 * and offers one-tap spaced repetition review.
 */
export default function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, checkAuth, isLoading } = useAuthStore();
  const displayName = user?.username ?? t('guest.displayName');
  const { data: plan } = useDailySession();
  const { data: currentLesson } = useCurrentLesson();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const activeLessonId = currentLesson?.lessonId ?? plan?.nextLesson?.lessonId ?? null;
  const { data: lessonStatus } = useQuery({
    queryKey: ['lesson-status', activeLessonId],
    queryFn: () => getLessonStatus(activeLessonId!),
    enabled: !!activeLessonId,
    staleTime: 60_000,
  });

  const streak = plan?.streak ?? 0;
  const completedToday = plan?.completedToday ?? false;
  const dueVocabTotal = plan?.dueVocabularyTotal ?? 0;
  const dueDialogues = plan?.dueDialogues.length ?? 0;
  const weekDays = useMemo(() => buildWeekStrip(streak, completedToday), [streak, completedToday]);

  if (isLoading) {
    return <PageLoading text={t('dashboard.loading')} fullScreen />;
  }

  const lessonStages = [
    { key: 'vocab', label: t('learn.stage.vocab'), done: !!lessonStatus?.vocabCompletedAt || !!lessonStatus?.isCompleted },
    { key: 'dialogue', label: t('learn.stage.dialogue'), done: !!lessonStatus?.dialogueCompletedAt || !!lessonStatus?.isCompleted },
    { key: 'exercises', label: t('learn.stage.exercises'), done: !!lessonStatus?.exercisesCompletedAt || !!lessonStatus?.isCompleted },
  ];
  const completedStageCount = lessonStages.filter((s) => s.done).length;
  const activeLessonTitle = currentLesson?.lessonTitle ?? plan?.nextLesson?.lessonTitle ?? null;
  const activeLessonOrder = currentLesson?.order ?? plan?.nextLesson?.order ?? null;

  const hasMissionItems = dueDialogues > 0 || !!plan?.nextLesson || dueVocabTotal > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
            {t('dashboard.greeting', { name: displayName })}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-muted">
            {completedToday ? t('dashboard.subtitleDone') : t('dashboard.subtitle')}
          </p>
        </div>
        <Link
          to="/hsk"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-dark hover:text-primary transition-colors self-start sm:self-auto"
        >
          <span>{t('dashboard.exploreRoadmap')}</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Main 2-Column Daily Hub Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Daily Mission Hero + Continue Current Lesson */}
        <div className="lg:col-span-7 space-y-6">
          {/* Daily Mission Hero — Rosewood & Vermilion Study Banner */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4A2212] via-[#7A231B] to-[#9E2A22] text-[#FBF7EE] p-6 sm:p-8 shadow-primary border border-[#F5B301]/20">
            {/* Warm lantern corner glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 right-6 h-44 w-44 rounded-full opacity-30 blur-2xl"
              style={{ background: 'radial-gradient(circle, #FFB347, transparent 70%)' }}
            />
            {/* Hanging lantern accent */}
            <LanternAccent className="absolute top-0 right-6 sm:right-10 w-10 sm:w-12 opacity-90" />

            {/* Subtle decorative calligraphy watermark */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none calligraphy-text absolute -right-2 -bottom-6 text-[9.5rem] sm:text-[11.5rem] leading-none text-[#FBF7EE]/[0.09]"
            >
              学
            </span>

            <div className="relative z-10">
              {/* Top pill */}
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-white mb-4">
                <span aria-hidden="true">{completedToday ? '✓' : '✨'}</span>
                <span>
                  {completedToday ? t('dashboard.doneToday') : t('dashboard.quickStart')}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
                {completedToday ? t('dashboard.heroDoneTitle') : t('dashboard.heroTitle')}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-white/90 max-w-lg">
                {completedToday ? t('dashboard.heroDoneDesc') : t('dashboard.heroDesc')}
              </p>

              {/* Today's Plan Chips */}
              {hasMissionItems && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {dueDialogues > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs sm:text-sm font-medium text-white">
                      <span aria-hidden="true">🗣️</span>
                      {t('dashboard.missionDialogues', { count: dueDialogues })}
                    </span>
                  )}
                  {plan?.nextLesson && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs sm:text-sm font-medium text-white max-w-full">
                      <span aria-hidden="true">📖</span>
                      <span className="truncate chinese-text">
                        {t('learn.lessonLabel', { order: plan.nextLesson.order })} · {plan.nextLesson.lessonTitle}
                      </span>
                    </span>
                  )}
                  {dueVocabTotal > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs sm:text-sm font-medium text-white">
                      <span aria-hidden="true">🃏</span>
                      {t('dashboard.missionVocab', { count: dueVocabTotal })}
                    </span>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/today')}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base font-bold transition-all active:scale-[0.98]',
                    completedToday
                      ? 'bg-[#FBF7EE] text-[#7A231B] hover:bg-[#F6EFE0] shadow-md'
                      : 'bg-energy text-[#FFFDF8] hover:bg-energy-dark shadow-energy'
                  )}
                >
                  <span>{completedToday ? t('dashboard.practiceMore') : t('dashboard.startToday')}</span>
                  <span aria-hidden="true">→</span>
                </button>

                {activeLessonId && (
                  <button
                    type="button"
                    onClick={() => navigate(`/learn/${activeLessonId}`)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-4 py-3.5 text-sm font-semibold text-white transition-colors"
                  >
                    <span>{t('dashboard.openLessonWizard')}</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Continue Current Lesson Card */}
          {activeLessonId && activeLessonTitle && (
            <section className="card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="badge-primary mb-2">
                    {t('dashboard.currentLessonBadge')}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-foreground chinese-text">
                    {activeLessonOrder != null
                      ? `${t('learn.lessonLabel', { order: activeLessonOrder })} · ${activeLessonTitle}`
                      : activeLessonTitle}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full bg-background-alt px-3 py-1 text-xs font-bold text-muted">
                  {completedStageCount}/3
                </span>
              </div>

              {/* 3-Stage Mini Stepper */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                {lessonStages.map((stage, i) => {
                  const isNext = !stage.done && lessonStages.slice(0, i).every((s) => s.done);
                  return (
                    <div
                      key={stage.key}
                      className={cn(
                        'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors',
                        stage.done
                          ? 'border-accent/35 bg-accent-light/60 text-accent-hover dark:text-accent'
                          : isNext
                            ? 'border-primary/40 bg-primary-subtle text-primary-dark font-semibold'
                            : 'border-border bg-background-alt/50 text-muted'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                          stage.done
                            ? 'bg-accent text-white'
                            : isNext
                              ? 'bg-primary text-white'
                              : 'bg-border text-muted'
                        )}
                      >
                        {stage.done ? '✓' : i + 1}
                      </span>
                      <span className="truncate">{stage.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/80">
                <p className="text-xs sm:text-sm text-muted">
                  {completedStageCount === 0
                    ? t('dashboard.stageHintStart')
                    : completedStageCount < 3
                      ? t('dashboard.stageHintRemain', { count: 3 - completedStageCount })
                      : t('dashboard.stageHintDone')}
                </p>
                <Link
                  to={`/learn/${activeLessonId}`}
                  className="btn-primary btn-sm"
                >
                  {completedStageCount > 0 ? t('hsk.continue') : t('hsk.start')}
                </Link>
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Calligraphy Scroll + Weekly Habit Streak + Spaced Repetition Review */}
        <div className="lg:col-span-5 space-y-6">
          {/* Hanging Calligraphy Scroll — Chữ hôm nay */}
          <CalligraphyScrollWidget />

          {/* Weekly Streak Card */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {t('dashboard.habitTitle')}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-foreground">
                    {streak}
                  </span>
                  <span className="text-sm font-medium text-muted">
                    {t('dashboard.streakLabel')}
                  </span>
                </div>
              </div>
              <div
                className={cn(
                  'flex h-14 w-14 items-center justify-center rounded-2xl text-3xl',
                  completedToday || streak > 0
                    ? 'bg-energy-light border border-energy/20'
                    : 'bg-background-alt border border-border'
                )}
              >
                <span className={cn(completedToday && 'animate-pulse-soft')} aria-hidden="true">
                  🔥
                </span>
              </div>
            </div>

            {/* Mon - Sun Visual Strip */}
            <div className="grid grid-cols-7 gap-1.5 mb-4">
              {weekDays.map((day) => (
                <div key={day.key} className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all',
                      day.isDone
                        ? 'bg-energy text-white shadow-sm'
                        : day.isToday
                          ? 'border-2 border-dashed border-energy bg-energy-light/60 text-energy-dark animate-pulse-soft'
                          : 'bg-background-alt text-muted/60'
                    )}
                  >
                    {day.isDone ? '✓' : day.isToday ? '•' : ''}
                  </div>
                  <span
                    className={cn(
                      'text-[11px] font-semibold',
                      day.isToday ? 'text-energy-dark' : 'text-muted'
                    )}
                  >
                    {t(`dashboard.weekdays.${day.key}`)}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-sm text-muted rounded-xl bg-background-alt/70 px-3.5 py-2.5">
              {completedToday
                ? t('dashboard.streakKeepItUp')
                : t('dashboard.streakNudge')}
            </p>
          </section>

          {/* Spaced Repetition Review Card */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {t('dashboard.review')}
                </p>
                <h3 className="mt-1 text-lg font-bold text-foreground">
                  {t('dashboard.reviewTitle')}
                </h3>
              </div>
              <span
                className={cn(
                  'inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-sm font-extrabold',
                  dueVocabTotal > 0
                    ? 'bg-energy-light text-energy-dark'
                    : 'bg-accent-light text-accent-hover dark:text-accent'
                )}
              >
                {dueVocabTotal > 0 ? `${dueVocabTotal}` : '✓'}
              </span>
            </div>

            <p className="text-sm text-muted mb-5">
              {dueVocabTotal > 0 || dueDialogues > 0
                ? t('dashboard.reviewCount', { words: dueVocabTotal, dialogues: dueDialogues })
                : t('dashboard.allReviewedToday')}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              {dueVocabTotal > 0 ? (
                <Link
                  to="/vocabulary/study?mode=quiz&due=1"
                  className="btn-energy btn-md flex-1"
                >
                  {t('vocabulary.stats.startReview')}
                </Link>
              ) : (
                <Link
                  to="/vocabulary/study"
                  className="btn-secondary btn-md flex-1"
                >
                  {t('vocabulary.dashboard.quiz')}
                </Link>
              )}
              <Link
                to="/vocabulary/review"
                className="btn-ghost btn-md border border-border"
              >
                {t('dashboard.reviewStatsLink')}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
