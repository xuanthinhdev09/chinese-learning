import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LessonSummary } from '../../api/hsk-api';
import { cn } from '../../utils/cn';

export type LessonVisualState = 'completed' | 'current' | 'unlocked' | 'locked';

interface LessonCardProps {
  lesson: LessonSummary;
  /** Backwards-compatible locked prop */
  locked?: boolean;
  /** Rich visual state along the roadmap */
  state?: LessonVisualState;
}

export default function LessonCard({ lesson, locked = false, state }: LessonCardProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const resolvedState: LessonVisualState = state ?? (locked ? 'locked' : 'unlocked');
  const isLocked = resolvedState === 'locked';
  const isCurrent = resolvedState === 'current';
  const isCompleted = resolvedState === 'completed';

  const handleOpen = () => {
    if (!isLocked) {
      navigate(`/learn/${lesson.id}`);
    }
  };

  return (
    <div
      onClick={handleOpen}
      role={isLocked ? undefined : 'button'}
      tabIndex={isLocked ? -1 : 0}
      onKeyDown={(e) => {
        if (!isLocked && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleOpen();
        }
      }}
      title={isLocked ? t('vocabulary.study.lessonLocked') : lesson.title}
      className={cn(
        'relative rounded-2xl border p-5 transition-all duration-200 flex flex-col justify-between',
        isLocked && 'bg-background-alt/50 border-border/70 opacity-65 cursor-not-allowed',
        isCompleted && 'bg-surface border-accent/35 shadow-card hover:shadow-md hover:-translate-y-0.5 cursor-pointer',
        isCurrent && 'bg-surface border-primary shadow-md ring-2 ring-primary/15 hover:-translate-y-0.5 cursor-pointer',
        resolvedState === 'unlocked' && 'bg-surface border-border shadow-card hover:shadow-md hover:border-primary/40 hover:-translate-y-0.5 cursor-pointer'
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div
            className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors',
              isLocked && 'bg-background-alt text-muted',
              isCompleted && 'bg-accent text-white',
              isCurrent && 'bg-primary text-white shadow-sm',
              resolvedState === 'unlocked' && 'bg-primary-light text-primary-dark'
            )}
          >
            {isLocked ? '🔒' : isCompleted ? '✓' : lesson.order}
          </div>

          <div className="flex items-center gap-1.5">
            {isCurrent && (
              <span className="badge-energy">{t('hsk.lessonCurrent')}</span>
            )}
            {isCompleted && (
              <span className="badge-accent">{t('hsk.lessonCompleted')}</span>
            )}
            <span className="badge bg-background-alt text-muted">
              {t('lesson.wordCount', { count: lesson.vocabularyCount })}
            </span>
          </div>
        </div>

        <h3 className="text-lg font-bold text-foreground mb-1.5 chinese-text leading-snug">
          {lesson.title}
        </h3>
        {lesson.description && (
          <p className="text-muted text-sm line-clamp-2">{lesson.description}</p>
        )}
      </div>

      {!isLocked && (
        <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-semibold">
          <span className={cn(isCurrent ? 'text-primary-dark' : isCompleted ? 'text-accent-hover dark:text-accent' : 'text-muted')}>
            {isCurrent
              ? t('hsk.continue')
              : isCompleted
                ? t('learn.reStudy')
                : t('hsk.start')}
          </span>
          <span aria-hidden="true" className="text-muted">→</span>
        </div>
      )}
    </div>
  );
}
