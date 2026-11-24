import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  DailySessionPlan,
  DueDialogue,
  completeSession,
  getDailySession,
  reviewDialogue,
} from '../../api/daily-session';
import { vocabularyApi } from '../../api/vocabulary-api';
import { CURRENT_LESSON_QUERY_KEY, DAILY_SESSION_QUERY_KEY } from '../../hooks/use-daily-session';
import { DialogueReader } from '../../components/today/dialogue-reader';
import { PracticeItem, PracticeRunner } from '../../components/today/practice-runner';
import { SessionSummary } from '../../components/today/session-summary';
import { translateApiError } from '../../utils/translate-api-error';
import { cn } from '../../utils/cn';

type Step =
  | { kind: 'due-dialogue'; data: DueDialogue }
  | { kind: 'new-dialogue' }
  | { kind: 'keyword-cards' }
  | { kind: 'keyword-quiz' }
  | { kind: 'vocab-cards' };

const STEP_LABEL_KEYS: Record<Step['kind'], string> = {
  'due-dialogue': 'today.segment.dueDialogue',
  'new-dialogue': 'today.segment.newDialogue',
  'keyword-cards': 'today.segment.keywordCards',
  'keyword-quiz': 'today.segment.keywordQuiz',
  'vocab-cards': 'today.segment.vocabCards',
};

function toPracticeItems(items: Array<{ id: string; hanzi: string; pinyin: string; meaning: string; meaningEn?: string | null }>): PracticeItem[] {
  return items
    .filter((item) => item.hanzi && item.meaning)
    .map((item) => ({ id: item.id, hanzi: item.hanzi, pinyin: item.pinyin, meaning: item.meaning, english: item.meaningEn ?? undefined }));
}

/**
 * "Học hôm nay" — one-tap daily learning session.
 * Server plan decides the steps; empty sections are skipped automatically.
 */
export function TodaySessionPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [phase, setPhase] = useState<'loading' | 'empty' | 'active' | 'summary' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<DailySessionPlan | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [counts, setCounts] = useState({ dialoguesReviewed: 0, newDialogueDone: false, keywordsPracticed: 0, vocabReviewed: 0 });
  const [finalStreak, setFinalStreak] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getDailySession()
      .then((freshPlan) => {
        if (cancelled) return;
        const built: Step[] = [
          ...freshPlan.dueDialogues.map((d) => ({ kind: 'due-dialogue' as const, data: d })),
          ...(freshPlan.nextLesson && freshPlan.nextLesson.lines.length > 0
            ? [{ kind: 'new-dialogue' as const }]
            : []),
          ...(freshPlan.nextLesson && toPracticeItems(freshPlan.nextLesson.keywords).length > 0
            ? [{ kind: 'keyword-cards' as const }, { kind: 'keyword-quiz' as const }]
            : []),
          ...(toPracticeItems(freshPlan.dueVocabulary).length > 0 ? [{ kind: 'vocab-cards' as const }] : []),
        ];
        setPlan(freshPlan);
        if (built.length === 0) {
          setPhase('empty');
        } else {
          setSteps(built);
          setPhase('active');
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? translateApiError(e, t) : t('errors.unknown'));
          setPhase('error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  const recordVocabQuality = async (item: PracticeItem, quality: number) => {
    await vocabularyApi.recordProgress({ vocabularyId: item.id, quality });
  };

  const finish = async () => {
    if (plan?.nextLesson) {
      try {
        const result = await completeSession(plan.nextLesson.lessonId);
        setFinalStreak(result.streak);
      } catch {
        setFinalStreak(plan.streak);
      }
    } else {
      setFinalStreak(plan?.streak ?? 0);
    }
    void queryClient.invalidateQueries({ queryKey: DAILY_SESSION_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: CURRENT_LESSON_QUERY_KEY });
    setPhase('summary');
  };

  const advanceOrFinish = () => {
    if (stepIndex >= steps.length - 1) {
      void finish();
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handleStepDone = async (step: Step, passed?: boolean) => {
    try {
      if (step.kind === 'due-dialogue') {
        await reviewDialogue(step.data.lessonId, passed ?? true);
        setCounts((c) => ({ ...c, dialoguesReviewed: c.dialoguesReviewed + 1 }));
      } else if (step.kind === 'new-dialogue') {
        if (plan?.nextLesson) {
          await reviewDialogue(plan.nextLesson.lessonId, passed ?? true);
        }
        setCounts((c) => ({ ...c, newDialogueDone: true }));
      }
    } catch {
      // review persistence failures should not trap the user mid-session
    }
    advanceOrFinish();
  };

  if (phase === 'loading') {
    return (
      <div className="min-h-[55vh] flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-3xl animate-pulse-soft">
            🎯
          </div>
          <p className="text-muted font-medium">{t('today.loading')}</p>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="max-w-md mx-auto">
        <div className="card p-8 text-center">
          <div className="text-4xl mb-3">😕</div>
          <p className="text-destructive font-medium mb-6">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary btn-md"
          >
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'empty') {
    return (
      <div className="max-w-md mx-auto animate-bounce-in">
        <div className="card p-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-accent-light text-4xl">
            🌿
          </div>
          <h2 className="text-xl font-extrabold text-foreground mb-2">
            {plan?.completedToday ? t('today.emptyDone') : t('today.emptyNothing')}
          </h2>
          <p className="text-muted mb-6 text-sm sm:text-base">
            {plan?.completedToday
              ? t('today.emptyDoneDesc')
              : t('today.emptyNothingDesc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-primary btn-md"
            >
              {t('today.backHome')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/hsk')}
              className="btn-secondary btn-md"
            >
              {t('nav.hskLevels')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    return (
      <SessionSummary
        streak={finalStreak}
        counts={counts}
        onBack={() => navigate('/dashboard')}
      />
    );
  }

  const step = steps[stepIndex];
  if (!step) return null;
  const nextLesson = plan?.nextLesson ?? null;

  const sessionHeader = (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-bold text-primary-dark">
          {t('today.stepHeader', {
            current: stepIndex + 1,
            total: steps.length,
            label: t(STEP_LABEL_KEYS[step.kind]),
          })}
        </p>
        <span className="badge-energy">🔥 {plan?.streak ?? 0}</span>
      </div>
      {/* Segmented daily step bar */}
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {steps.map((_, idx) => (
          <div
            key={idx}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-all duration-300',
              idx < stepIndex
                ? 'bg-accent'
                : idx === stepIndex
                  ? 'bg-primary'
                  : 'bg-border'
            )}
          />
        ))}
      </div>
    </div>
  );
  const isDialogueStep = step.kind === 'due-dialogue' || step.kind === 'new-dialogue';

  return (
    <div className="mx-auto animate-fade-in">
      {!isDialogueStep && (
        <div className="max-w-lg mx-auto mb-4 px-1">{sessionHeader}</div>
      )}

      {step.kind === 'due-dialogue' && (
        <DialogueReader
          title={step.data.lessonTitle}
          lines={step.data.lines}
          mode="review"
          sessionHeader={sessionHeader}
          onDone={(passed) => handleStepDone(step, passed)}
        />
      )}

      {step.kind === 'new-dialogue' && nextLesson && (
        <DialogueReader
          title={nextLesson.lessonTitle}
          lines={nextLesson.lines}
          mode="new"
          sessionHeader={sessionHeader}
          onDone={(passed) => handleStepDone(step, passed)}
        />
      )}

      {step.kind === 'keyword-cards' && nextLesson && (
        <PracticeRunner
          title={t('today.keywordCardsTitle')}
          items={toPracticeItems(nextLesson.keywords)}
          mode="flashcard"
          onRate={async (item, quality) => {
            await recordVocabQuality(item, quality);
            setCounts((c) => ({ ...c, keywordsPracticed: c.keywordsPracticed + 1 }));
          }}
          onDone={advanceOrFinish}
        />
      )}

      {step.kind === 'keyword-quiz' && nextLesson && (
        <PracticeRunner
          title={t('today.keywordQuizTitle')}
          items={toPracticeItems(nextLesson.keywords)}
          mode="quiz"
          distractorPool={toPracticeItems(nextLesson.vocabulary)}
          lessonId={nextLesson.lessonId}
          onRate={recordVocabQuality}
          onDone={advanceOrFinish}
        />
      )}

      {step.kind === 'vocab-cards' && plan && (
        <PracticeRunner
          title={
            plan.dueVocabularyTotal > plan.dueVocabulary.length
              ? t('today.vocabDueTitleWithCount', { current: plan.dueVocabulary.length, total: plan.dueVocabularyTotal })
              : t('today.vocabDueTitle')
          }
          items={toPracticeItems(plan.dueVocabulary)}
          mode="flashcard"
          onRate={async (item, quality) => {
            await recordVocabQuality(item, quality);
            setCounts((c) => ({ ...c, vocabReviewed: c.vocabReviewed + 1 }));
          }}
          onDone={advanceOrFinish}
        />
      )}
    </div>
  );
}

export default TodaySessionPage;
