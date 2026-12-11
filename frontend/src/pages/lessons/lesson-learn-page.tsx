import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { lessonsApi } from '../../api/lessons-api';
import { vocabularyApi } from '../../api/vocabulary-api';
import {
  CurrentLesson,
  LessonActivity,
  LessonProgress,
  completeActivity,
  getCurrentLesson,
  getLessonStatus,
  reviewDialogue,
} from '../../api/daily-session';
import { useResolveLessonId } from '../../hooks/use-resolve-lesson-id';
import { CURRENT_LESSON_QUERY_KEY, DAILY_SESSION_QUERY_KEY, useCurrentLesson } from '../../hooks/use-daily-session';
import { useAuthStore } from '../../stores/auth-store';
import { StageDefinition, StageStepper } from '../../components/lessons/stage-stepper';
import { DialogueReader } from '../../components/today/dialogue-reader';
import { PracticeItem } from '../../components/today/practice-runner';
import { VocabStage } from './vocab-stage';
import { ExercisesStage } from './exercises-stage';

const STAGES: StageDefinition[] = [
  { key: 'vocab', label: 'learn.stage.vocab' },
  { key: 'dialogue', label: 'learn.stage.dialogue' },
  { key: 'exercises', label: 'learn.stage.exercises' },
];

/**
 * Unified 3-stage lesson wizard: Vocabulary -> Listening Shadowing -> Exercises.
 * Each stage detects completion and persists via activity-complete.
 */
export default function LessonLearnPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { lessonId: lessonIdParam } = useParams<{ lessonId: string }>();
  const { lessonId, isResolving } = useResolveLessonId(lessonIdParam);
  const isAdmin = useAuthStore((s) => s.user?.isAdmin);
  const currentLessonQuery = useCurrentLesson();
  const [dismissedNotice, setDismissedNotice] = useState(false);

  const [done, setDone] = useState({ vocab: false, dialogue: false, exercises: false });
  const [stage, setStage] = useState(0);
  const [nextLesson, setNextLesson] = useState<CurrentLesson | null>(null);
  const [reStudying, setReStudying] = useState(false);

  const lessonQuery = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => lessonsApi.getLesson(lessonId!),
    enabled: !!lessonId,
  });
  const statusQuery = useQuery({
    queryKey: ['lesson-status', lessonId],
    queryFn: () => getLessonStatus(lessonId!),
    enabled: !!lessonId,
  });
  const vocabQuery = useQuery({
    queryKey: ['lesson-vocab', lessonId],
    queryFn: () => vocabularyApi.getByLesson(lessonId!),
    enabled: !!lessonId,
  });

  // Sequential unlock guard (users + guests): a lesson beyond the current
  // frontier is unreachable — bounce back to the frontier lesson. Admins and
  // lessons from a different course than the active one are exempt.
  const locked =
    !isAdmin &&
    !!lessonQuery.data &&
    !!currentLessonQuery.data &&
    currentLessonQuery.data.courseId === lessonQuery.data.hskLevel?.id &&
    currentLessonQuery.data.order !== null &&
    lessonQuery.data.order > currentLessonQuery.data.order;

  useEffect(() => {
    if (!locked) return;
    const target = currentLessonQuery.data?.lessonId;
    navigate(target ? `/learn/${target}` : '/dashboard', {
      replace: true,
      state: { lockedFromOrder: lessonQuery.data?.order },
    });
  }, [locked, currentLessonQuery.data, lessonQuery.data, navigate]);

  useEffect(() => {
    if (!statusQuery.data) return;
    const s = statusQuery.data;
    const flags = [
      !!s.vocabCompletedAt,
      !!s.dialogueCompletedAt,
      !!s.exercisesCompletedAt,
    ];
    const legacyComplete = s.isCompleted && flags.every((f) => !f);
    const doneFlags = legacyComplete ? [true, true, true] : flags;
    setDone({ vocab: doneFlags[0], dialogue: doneFlags[1], exercises: doneFlags[2] });
    const nextIdx = doneFlags.findIndex((f) => !f);
    setStage(nextIdx === -1 ? 2 : nextIdx);
  }, [statusQuery.data]);

  const allDone = done.vocab && done.dialogue && done.exercises;

  const applyProgress = useCallback((progress: LessonProgress) => {
    const flags = [
      !!progress.vocabCompletedAt,
      !!progress.dialogueCompletedAt,
      !!progress.exercisesCompletedAt,
    ];
    setDone({ vocab: flags[0], dialogue: flags[1], exercises: flags[2] });
    const nextIdx = flags.findIndex((f) => !f);
    setStage(nextIdx === -1 ? 2 : nextIdx);
  }, []);

  const markDone = useCallback(
    async (activity: LessonActivity) => {
      if (!lessonId) return;
      try {
        applyProgress(await completeActivity(lessonId, activity));
        void queryClient.invalidateQueries({ queryKey: DAILY_SESSION_QUERY_KEY });
        void queryClient.invalidateQueries({ queryKey: CURRENT_LESSON_QUERY_KEY });
        void queryClient.invalidateQueries({ queryKey: ['lesson-status', lessonId] });
      } catch {
        // best-effort — keep current stepper state
      }
    },
    [lessonId, applyProgress, queryClient],
  );

  const handleDialogueDone = useCallback(
    async (passed: boolean) => {
      if (!lessonId) return;
      try {
        await reviewDialogue(lessonId, passed);
      } catch {
        // SRS best-effort
      }
      if (passed) {
        await markDone('dialogue');
      }
    },
    [lessonId, markDone],
  );

  useEffect(() => {
    if (!allDone) return;
    let cancelled = false;
    getCurrentLesson()
      .then((next) => {
        if (!cancelled) setNextLesson(next);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [allDone]);

  const vocabItems = useMemo<PracticeItem[]>(
    () =>
      (vocabQuery.data ?? [])
        .filter((v) => v.hanzi && v.meaning)
        .map((v) => ({ id: v.id, hanzi: v.hanzi, pinyin: v.pinyin, meaning: v.meaning, english: v.english })),
    [vocabQuery.data],
  );

  if (isResolving || statusQuery.isLoading || lessonQuery.isLoading || currentLessonQuery.isLoading || locked) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface border border-border" />
        ))}
      </div>
    );
  }

  if (lessonQuery.error || !lessonQuery.data) {
    return (
      <div className="mx-auto max-w-md">
        <div className="card p-8 text-center">
          <p className="text-destructive font-medium mb-6">{t('lesson.loadError')}</p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn-primary btn-md"
          >
            {t('today.backHome')}
          </button>
        </div>
      </div>
    );
  }

  const lesson = lessonQuery.data;
  const completed = [done.vocab, done.dialogue, done.exercises];
  const recommendedIndex = completed.findIndex((c) => !c);
  const lessonTitle = `${t('learn.lessonLabel', { order: lesson.order })} · ${lesson.title}`;

  const renderStage = () => {
    if (stage === 0) {
      return <VocabStage items={vocabItems} lessonId={lesson.id} onComplete={() => markDone('vocab')} />;
    }
    if (stage === 1) {
      return (
        <DialogueReader
          title={lesson.title}
          lines={lesson.conversations}
          mode="new"
          onDone={handleDialogueDone}
        />
      );
    }
    return <ExercisesStage lessonId={lessonId!} onComplete={() => markDone('exercises')} />;
  };

  const lockedFromOrder = (location.state as { lockedFromOrder?: number } | null)
    ?.lockedFromOrder;

  return (
    <div className="space-y-6 animate-fade-in">
      {!!lockedFromOrder && !dismissedNotice && (
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
          <p className="text-sm font-medium text-amber-800">
            {t('learn.lockedNotice', { order: lockedFromOrder })}
          </p>
          <button
            type="button"
            onClick={() => setDismissedNotice(true)}
            className="text-amber-700 font-bold"
            aria-label={t('vocabulary.study.dismiss')}
          >
            ✕
          </button>
        </div>
      )}
      <header className="mx-auto max-w-3xl space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="chinese-text text-xl sm:text-2xl font-extrabold text-foreground">
            {lessonTitle}
          </h1>
          <span className="badge-primary">
            {completed.filter(Boolean).length}/3
          </span>
        </div>
        <StageStepper
          stages={STAGES}
          currentIndex={stage}
          completed={completed}
          recommendedIndex={recommendedIndex}
          onSelect={setStage}
        />
      </header>

      {allDone && !reStudying ? (
        <div className="card mx-auto max-w-xl p-8 text-center animate-bounce-in">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-accent-light text-4xl">
            🎉
          </div>
          <h2 className="text-2xl font-extrabold text-foreground mb-2">{t('learn.completeTitle')}</h2>
          <p className="text-muted mb-7">{t('learn.completeDesc')}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            {nextLesson?.lessonId && (
              <button
                type="button"
                onClick={() => navigate(`/learn/${nextLesson.lessonId}`)}
                className="btn-energy btn-lg"
              >
                {t('learn.nextLesson')}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setReStudying(true);
                setStage(0);
              }}
              className="btn-secondary btn-lg"
            >
              {t('learn.reStudy')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-ghost btn-lg border border-border"
            >
              {t('today.backHome')}
            </button>
          </div>
        </div>
      ) : (
        renderStage()
      )}
    </div>
  );
}
