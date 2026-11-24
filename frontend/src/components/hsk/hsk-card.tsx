import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { HskLevel } from '../../api/hsk-api';
import { cn } from '../../utils/cn';
import { Progress, Badge } from '../ui';

export interface HskCardProps {
  hsk: HskLevel;
  progress?: number; // 0-100
  doneLessons?: number;
  isCurrent?: boolean;
  locked?: boolean;
  className?: string;
}

const hskColors = {
  1: { bg: 'bg-hsk-1', light: 'bg-teal-50', text: 'text-teal-700', ring: 'ring-teal-500/30' },
  2: { bg: 'bg-hsk-2', light: 'bg-sky-50', text: 'text-sky-700', ring: 'ring-sky-500/30' },
  3: { bg: 'bg-hsk-3', light: 'bg-violet-50', text: 'text-violet-700', ring: 'ring-violet-500/30' },
  4: { bg: 'bg-hsk-4', light: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-500/30' },
  5: { bg: 'bg-hsk-5', light: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-500/30' },
  6: { bg: 'bg-hsk-6', light: 'bg-slate-100', text: 'text-slate-700', ring: 'ring-slate-500/30' },
};

export default function HskCard({
  hsk,
  progress = 0,
  doneLessons,
  isCurrent = false,
  locked = false,
  className = '',
}: HskCardProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const colors = hskColors[hsk.level as keyof typeof hskColors] || hskColors[1];

  const isEmpty = hsk.lessonCount === 0;
  const isInactive = locked || isEmpty;

  const handleClick = () => {
    if (!isInactive) {
      navigate(`/hsk/${hsk.level}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      role={isInactive ? undefined : 'button'}
      tabIndex={isInactive ? -1 : 0}
      onKeyDown={(e) => {
        if (!isInactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick();
        }
      }}
      className={cn(
        'relative overflow-hidden group rounded-2xl border bg-surface transition-all duration-200',
        isInactive
          ? 'border-border/70 opacity-65 cursor-not-allowed'
          : 'card-interactive',
        isCurrent && !isInactive && 'border-primary/50 ring-2 ring-primary/15',
        className
      )}
    >
      {/* Top progress strip */}
      {progress > 0 && !isInactive && (
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-background-alt">
          <div
            className={cn('h-full transition-all duration-600', colors.bg)}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Lock overlay */}
      {locked && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface/60 z-10">
          <span className="text-3xl" aria-hidden="true">🔒</span>
        </div>
      )}

      <div className="p-6">
        {/* Header with level emblem & badges */}
        <div className="flex items-start justify-between gap-2 mb-4">
          <div
            className={cn(
              'w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105',
              colors.bg
            )}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-85 leading-none">
              HSK
            </span>
            <span className="text-2xl font-extrabold font-display leading-none mt-0.5">
              {hsk.level}
            </span>
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            {isCurrent && !isInactive && (
              <Badge variant="energy">{t('hsk.studyingBadge')}</Badge>
            )}
            <Badge variant={isInactive ? 'muted' : 'primary'}>
              {isEmpty ? t('hsk.noContent') : t('hsk.lessonCount', { count: hsk.lessonCount })}
            </Badge>
          </div>
        </div>

        {/* Title & description */}
        <h3 className="text-xl font-bold text-foreground mb-1.5 chinese-text group-hover:text-primary-dark transition-colors">
          {hsk.name}
        </h3>
        {hsk.description && (
          <p className="text-muted text-sm line-clamp-2">{hsk.description}</p>
        )}

        {/* Progress block */}
        {!isInactive && (progress > 0 || doneLessons !== undefined) && (
          <div className="mt-4 pt-4 border-t border-border/70">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className={cn('font-semibold', colors.text)}>
                {t('hsk.percentComplete', { percent: Math.round(progress) })}
              </span>
              <span className="text-muted">
                {t('hsk.lessonsDone', {
                  done: doneLessons ?? Math.round((hsk.lessonCount * progress) / 100),
                  total: hsk.lessonCount,
                })}
              </span>
            </div>
            <Progress value={progress} color="primary" size="md" />
          </div>
        )}

        {/* Action prompt */}
        {!isInactive && (
          <div className="mt-5 flex items-center justify-between">
            <span
              className={cn(
                'inline-flex items-center gap-1 text-sm font-bold group-hover:translate-x-1 transition-transform',
                isCurrent ? 'text-primary-dark' : colors.text
              )}
            >
              {progress > 0 || isCurrent ? t('hsk.continue') : t('hsk.start')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
