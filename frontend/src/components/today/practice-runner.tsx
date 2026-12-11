import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTtsAudio } from '../../hooks/use-tts-audio';
import { cn } from '../../utils/cn';
import {
  getDisplayMeaning,
  useContentPreference,
  type LanguagePreference,
} from '../../stores/language-preference-store';
import { buildHanziChoiceOptions } from '../../utils/build-hanzi-choice-quiz-options';
import { useHanziQuizDistractorPool } from '../../hooks/use-hanzi-quiz-distractor-pool';
import { useScrollIntoViewWhenShown } from '../../hooks/use-scroll-into-view-when-shown';

export interface PracticeItem {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  english?: string;
}

function displayMeaning(item: PracticeItem, preference: LanguagePreference): string {
  return getDisplayMeaning(item.meaning, item.english || '', preference);
}

interface PracticeRunnerProps {
  title: string;
  items: PracticeItem[];
  mode: 'flashcard' | 'quiz';
  onRate: (item: PracticeItem, quality: number) => Promise<void>;
  onDone: () => void;
  distractorPool?: PracticeItem[];
  lessonId?: string;
}

const RATING_OPTIONS = [
  {
    keyNum: '1',
    value: 0,
    labelKey: 'today.practice.again',
    emoji: '↺',
    style: 'border-destructive/25 bg-destructive-light/70 text-destructive hover:bg-destructive hover:text-white',
  },
  {
    keyNum: '2',
    value: 3,
    labelKey: 'today.practice.hard',
    emoji: '💪',
    style: 'border-warning/30 bg-warning-light/80 text-energy-dark hover:bg-warning hover:text-white',
  },
  {
    keyNum: '3',
    value: 4,
    labelKey: 'today.practice.good',
    emoji: '👍',
    style: 'border-accent/30 bg-accent-light/80 text-accent-hover dark:text-accent hover:bg-accent hover:text-white',
  },
  {
    keyNum: '4',
    value: 5,
    labelKey: 'today.practice.easy',
    emoji: '⚡',
    style: 'border-primary/30 bg-primary-light text-primary-dark hover:bg-primary hover:text-white',
  },
];

const PRAISE_MILESTONES: Record<number, string> = {
  3: 'today.practice.praise3',
  5: 'today.practice.praise5',
  10: 'today.practice.praise10',
  20: 'today.practice.praise20',
};

/**
 * Sequential practice over a vocab list (Flashcard SM-2 or 4-choice Hanzi Quiz).
 * Supports keyboard shortcuts (Space to reveal, 1-4 to rate or pick option).
 */
export function PracticeRunner({ title, items, mode, onRate, onDone, distractorPool, lessonId }: PracticeRunnerProps) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [correctStreak, setCorrectStreak] = useState(0);
  const [praiseKey, setPraiseKey] = useState<string | null>(null);
  const { play, isBusy: isSpeaking } = useTtsAudio();
  const preference = useContentPreference();

  const current = items[index];
  const ratingRef = useScrollIntoViewWhenShown<HTMLDivElement>(mode === 'flashcard' && revealed);

  const getMeaning = useCallback((item: PracticeItem) => displayMeaning(item, preference), [preference]);
  const { pool, isLoading: isPoolLoading } = useHanziQuizDistractorPool({
    items,
    extraPool: distractorPool,
    lessonId,
    enabled: mode === 'quiz',
    getMeaning,
  });

  const options = useMemo(() => {
    if (mode !== 'quiz' || !current) return [];
    return buildHanziChoiceOptions(current, pool, getMeaning);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, mode, getMeaning, pool.length]);

  const advance = useCallback(() => {
    setRevealed(false);
    setPicked(null);
    setError(null);
    if (index >= items.length - 1) {
      onDone();
    } else {
      setIndex((current2) => current2 + 1);
    }
  }, [index, items.length, onDone]);

  const handleRate = useCallback(async (quality: number) => {
    if (!current || saving) return;
    setSaving(true);
    setError(null);
    try {
      await onRate(current, quality);
      advance();
    } catch {
      setError(t('today.practice.saveFailed'));
    } finally {
      setSaving(false);
    }
  }, [current, saving, onRate, advance, t]);

  const handlePick = useCallback(async (optionId: string) => {
    if (!current || picked || saving) return;
    setPicked(optionId);
    const correct = optionId === current.id;
    const newStreak = correct ? correctStreak + 1 : 0;
    setCorrectStreak(newStreak);
    setPraiseKey(correct ? PRAISE_MILESTONES[newStreak] ?? null : null);
    setSaving(true);
    try {
      await onRate(current, correct ? 4 : 0);
      setTimeout(advance, 750);
    } catch {
      setError(t('today.practice.saveFailed'));
    } finally {
      setSaving(false);
    }
  }, [current, picked, saving, correctStreak, onRate, advance, t]);

  // Keyboard shortcuts: Space to reveal flashcard, 1-4 to rate or pick option
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (mode === 'flashcard') {
        if (e.code === 'Space' && !revealed) {
          e.preventDefault();
          setRevealed(true);
          return;
        }
        if (revealed && !saving) {
          const match = RATING_OPTIONS.find((opt) => opt.keyNum === e.key);
          if (match) {
            e.preventDefault();
            void handleRate(match.value);
          }
        }
      } else if (mode === 'quiz' && !picked && !saving) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < options.length) {
          e.preventDefault();
          void handlePick(options[idx].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, revealed, saving, picked, options, handleRate, handlePick]);

  if (!current) {
    return (
      <div className="card p-8 text-center max-w-lg mx-auto">
        <p className="text-muted mb-4">{t('today.practice.empty')}</p>
        <button type="button" onClick={onDone} className="btn-primary btn-md">
          {t('today.practice.continue')}
        </button>
      </div>
    );
  }

  const progressPct = Math.round(((index + 1) / items.length) * 100);

  return (
    <div className="max-w-lg mx-auto pb-16 sm:pb-6">
      {/* Top progress header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="text-xs sm:text-sm font-semibold text-muted">
          {title}
        </p>
        <div className="flex items-center gap-2">
          {mode === 'quiz' && correctStreak >= 2 && (
            <span className="badge-energy animate-bounce-in">
              🔥 {correctStreak}
            </span>
          )}
          <span className="text-xs sm:text-sm font-bold text-foreground">
            {index + 1}/{items.length}
          </span>
        </div>
      </div>

      <div className="progress-bar mb-5">
        <div
          className="progress-value bg-primary"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main study card */}
      <div className="card-elevated relative p-6 sm:p-8 text-center flex flex-col justify-center min-h-[300px]">
        {(mode === 'flashcard' || picked) && (
          <button
            type="button"
            onClick={() => play(current.hanzi)}
            disabled={isSpeaking}
            className={cn(
              'absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border',
              isSpeaking
                ? 'bg-primary-light border-primary/30 text-primary-dark cursor-not-allowed'
                : 'bg-background-alt border-border text-foreground hover:bg-primary-light hover:text-primary-dark hover:border-primary/30 active:scale-95'
            )}
            title={t('today.practice.speak')}
          >
            <span className={cn(isSpeaking && 'animate-pulse')}>{isSpeaking ? '🔊' : '🔈'}</span>
            <span className="hidden sm:inline">{t('today.practice.speak')}</span>
          </button>
        )}

        {mode === 'flashcard' ? (
          <div className="pt-4">
            <p className="text-5xl sm:text-6xl font-bold text-foreground chinese-text mb-6 break-words tracking-wide">
              {current.hanzi}
            </p>
            {revealed ? (
              <div className="animate-fade-in">
                <p className="text-xl sm:text-2xl text-primary-dark font-semibold mb-4">
                  {current.pinyin}
                </p>
                <div className="w-16 h-0.5 bg-border rounded-full mx-auto mb-4" />
                <p className="text-xl font-bold text-foreground">
                  {displayMeaning(current, preference)}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="btn-secondary btn-lg mt-2"
              >
                {t('today.practice.reveal')}
              </button>
            )}
          </div>
        ) : (
          <div className="pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              {t('today.practice.pickHanzi')}
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2 break-words">
              {displayMeaning(current, preference)}
            </p>
            <p className={cn('text-lg font-semibold text-primary-dark mb-6 min-h-[1.75rem]', !picked && 'invisible')}>
              <span className="chinese-text">{current.hanzi}</span> · {current.pinyin}
            </p>

            {isPoolLoading ? (
              <p className="text-muted py-8">{t('common.loading')}</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {options.map((option, idx) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handlePick(option.id)}
                    disabled={Boolean(picked) || saving}
                    className={cn(
                      'relative px-4 py-5 rounded-2xl border-2 text-3xl chinese-text font-semibold transition-all break-words active:scale-[0.98]',
                      picked && option.isCorrect
                        ? 'border-accent bg-accent-light/70 text-accent-hover dark:text-accent shadow-sm'
                        : picked === option.id
                          ? 'border-destructive bg-destructive-light/70 text-destructive animate-shake'
                          : 'border-border bg-surface text-foreground hover:border-primary/50 hover:bg-primary-subtle disabled:opacity-60'
                    )}
                  >
                    <span className="absolute top-2 left-2.5 text-[11px] font-sans font-bold text-muted/60">
                      {idx + 1}
                    </span>
                    {option.hanzi}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {praiseKey && (
        <p className="text-center mt-4 text-base font-extrabold text-energy-dark animate-bounce-in" role="status">
          {t(praiseKey)}
        </p>
      )}

      {error && (
        <p className="text-sm text-destructive text-center mt-4 animate-shake">
          {error}{' '}
          <button
            type="button"
            onClick={() => handleRate(mode === 'quiz' ? (picked === current.id ? 4 : 0) : 4)}
            className="underline font-semibold"
          >
            {t('common.retry')}
          </button>
        </p>
      )}

      {/* Soft-tinted SM-2 rating grid */}
      {mode === 'flashcard' && revealed && (
        <div ref={ratingRef} className="mt-5 scroll-mb-24 animate-slide-up sm:scroll-mb-6">
          <div className="grid grid-cols-4 gap-2">
            {RATING_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleRate(option.value)}
                disabled={saving}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-xl border transition-all active:scale-95',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  option.style
                )}
              >
                <span className="hidden sm:block absolute top-1.5 right-2 text-[10px] font-bold opacity-55">
                  {option.keyNum}
                </span>
                <span className="text-lg leading-none">{option.emoji}</span>
                <span className="text-xs font-bold">{t(option.labelKey)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
