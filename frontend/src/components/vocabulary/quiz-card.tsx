import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useVocabularyStore } from '../../stores/vocabulary-store';
import { getDisplayMeaning, useContentPreference } from '../../stores/language-preference-store';
import { useTtsAudio } from '../../hooks/use-tts-audio';
import { translateApiError } from '../../utils/translate-api-error';
import { cn } from '../../utils/cn';

/**
 * Vocabulary Quiz card — unified Jade & Sunrise design with 1-tap instant submission,
 * TTS pronunciation on reveal, and keyboard shortcuts (1-4).
 */
export function QuizCard() {
  const { t } = useTranslation();
  const preference = useContentPreference();
  const { play, isBusy: isSpeaking } = useTtsAudio();
  const {
    vocabularies,
    currentIndex,
    quiz,
    correctCount,
    quizCompleted,
    progressError,
    selectQuizOption,
    submitQuizAnswer,
    nextQuizQuestion,
    resetQuiz,
  } = useVocabularyStore();

  const current = vocabularies[currentIndex];
  const progress = vocabularies.length > 0 ? `${currentIndex + 1}/${vocabularies.length}` : '0/0';
  const score = vocabularies.length > 0 ? Math.round((correctCount / vocabularies.length) * 100) : 0;

  // Auto-advance ~1s after submitting
  useEffect(() => {
    if (!quiz.showResult) return;
    const timer = setTimeout(() => nextQuizQuestion(), 1050);
    return () => clearTimeout(timer);
  }, [quiz.showResult, nextQuizQuestion]);

  const handlePickOption = (optionId: string) => {
    if (quiz.showResult) return;
    selectQuizOption(optionId);
    // Defer submit to next tick so Zustand's selectedOption is read by submitQuizAnswer
    setTimeout(() => {
      void submitQuizAnswer();
    }, 0);
  };

  // Keyboard shortcuts 1-4
  useEffect(() => {
    if (quizCompleted || !current || quiz.showResult) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < quiz.options.length) {
        e.preventDefault();
        handlePickOption(quiz.options[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizCompleted, current?.id, quiz.showResult, quiz.options]);

  const meaning = current
    ? getDisplayMeaning(current.vietnamese || '', current.english || '', preference)
    : '';

  if (quizCompleted) {
    return (
      <div className="max-w-md mx-auto animate-bounce-in">
        <div className="card-elevated p-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-accent-light text-4xl">
            🎉
          </div>
          <h2 className="text-2xl font-extrabold text-foreground mb-3">
            {t('vocabulary.quiz.completed')}
          </h2>

          <div className="mb-7">
            <p className="text-5xl font-extrabold text-primary mb-1.5">
              {score}%
            </p>
            <p className="text-muted text-sm font-medium">
              {t('vocabulary.quiz.scoreLine', { correct: correctCount, total: vocabularies.length })}
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={resetQuiz}
              className="btn-primary btn-lg w-full"
            >
              {t('vocabulary.quiz.retry')}
            </button>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="btn-ghost btn-lg w-full border border-border"
            >
              {t('vocabulary.quiz.back')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="max-w-md mx-auto">
        <div className="card p-8 text-center">
          <p className="text-muted">{t('vocabulary.quiz.notLoaded')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Progress Header */}
      <div className="card p-4 mb-5">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              {t('vocabulary.flashcard.progress')}
            </span>
            <span className="text-sm font-extrabold text-foreground">{progress}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-muted">{t('vocabulary.quiz.scoreLabel')}:</span>
            <span className="badge-primary font-extrabold">{score}%</span>
          </div>
        </div>
        <div className="progress-bar">
          <div
            className="progress-value bg-primary"
            style={{ width: `${((currentIndex + 1) / vocabularies.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Quiz Card */}
      <div className="card-elevated relative p-6 sm:p-8">
        {quiz.showResult && (
          <button
            type="button"
            onClick={() => play(current.hanzi)}
            disabled={isSpeaking}
            className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-background-alt border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-primary-light hover:text-primary-dark"
            title={t('today.practice.speak')}
          >
            <span>{isSpeaking ? '🔊' : '🔈'}</span>
          </button>
        )}

        {/* Question */}
        <div className="text-center mb-7">
          {current.hskCode && (
            <span className="badge-muted mb-2">{current.hskCode}</span>
          )}

          <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            {t('vocabulary.quiz.question')}
          </p>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-3 break-words">
            {meaning}
          </h2>

          {current.pos && (
            <span className="badge bg-background-alt text-muted">
              {current.pos}
            </span>
          )}

          <div className={cn('mt-4 min-h-[2rem]', !quiz.showResult && 'invisible')}>
            <span className="text-2xl chinese-text font-bold text-foreground">{current.hanzi}</span>
            {current.traditional && current.traditional !== current.hanzi && (
              <span className="ml-2 text-lg chinese-text text-muted">({current.traditional})</span>
            )}
            <span className="ml-3 text-lg font-semibold text-primary-dark">{current.pinyin}</span>
          </div>
        </div>

        {/* 4 Hanzi Options — instant 1-tap selection */}
        <div className="grid grid-cols-2 gap-3">
          {quiz.options.map((option, index) => {
            const isSelected = quiz.selectedOption === option.id;
            const showCorrect = quiz.showResult && option.isCorrect;
            const showWrong = quiz.showResult && isSelected && !option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handlePickOption(option.id)}
                disabled={quiz.showResult}
                className={cn(
                  'relative w-full p-5 rounded-2xl border-2 transition-all active:scale-[0.98]',
                  showCorrect
                    ? 'border-accent bg-accent-light/70 text-accent-hover dark:text-accent shadow-sm'
                    : showWrong
                      ? 'border-destructive bg-destructive-light/70 text-destructive animate-shake'
                      : isSelected
                        ? 'border-primary bg-primary-subtle'
                        : 'border-border bg-surface hover:border-primary/50 hover:bg-primary-subtle',
                  quiz.showResult ? 'cursor-not-allowed' : 'cursor-pointer'
                )}
              >
                <span className="absolute top-2 left-2.5 text-[11px] font-bold text-muted/60">
                  {index + 1}
                </span>
                <span className="block text-3xl chinese-text font-semibold text-foreground break-words">
                  {option.hanzi}
                </span>
                {showCorrect && <span className="absolute top-2 right-2.5 text-accent font-bold">✓</span>}
                {showWrong && <span className="absolute top-2 right-2.5 text-destructive font-bold">✗</span>}
              </button>
            );
          })}
        </div>

        {/* Result feedback */}
        {quiz.showResult && (
          <div className="mt-5 text-center animate-fade-in">
            {quiz.isCorrect ? (
              <p className="text-accent font-bold text-sm sm:text-base">
                {t('vocabulary.quiz.correct', { hanzi: current.hanzi, meaning })}
              </p>
            ) : (
              <p className="text-destructive font-bold text-sm sm:text-base">
                {t('vocabulary.quiz.wrong', { hanzi: current.hanzi })}
              </p>
            )}
          </div>
        )}

        {progressError && (
          <p className="mt-3 text-xs text-destructive text-center">{translateApiError(progressError, t)}</p>
        )}
      </div>
    </div>
  );
}
