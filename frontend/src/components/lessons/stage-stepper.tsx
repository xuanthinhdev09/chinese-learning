import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

export interface StageDefinition {
  key: string;
  /** i18n key resolved via t() inside the stepper */
  label: string;
}

interface StageStepperProps {
  stages: StageDefinition[];
  currentIndex: number;
  /** completed[i] === true renders a checkmark */
  completed: boolean[];
  /** first unfinished step (recommended order) — soft "nên làm" highlight */
  recommendedIndex?: number;
  onSelect: (index: number) => void;
}

/**
 * Horizontal 3-step indicator for the lesson wizard.
 * Every step remains freely clickable while gently scaffolding the recommended next step.
 */
export function StageStepper({
  stages,
  currentIndex,
  completed,
  recommendedIndex = -1,
  onSelect,
}: StageStepperProps) {
  const { t } = useTranslation();
  const activeRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }, [currentIndex]);

  return (
    <ol className="-mx-4 flex snap-x snap-mandatory items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:snap-none sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
      {stages.map((stage, index) => {
        const isDone = completed[index];
        const isActive = index === currentIndex;
        const isRecommended = index === recommendedIndex && !isDone;
        return (
          <li
            key={stage.key}
            ref={isActive ? activeRef : undefined}
            className="flex shrink-0 snap-start items-center gap-2 sm:flex-1 sm:shrink sm:gap-3"
          >
            <button
              type="button"
              onClick={() => onSelect(index)}
              className={cn(
                'flex min-w-0 flex-1 items-center gap-2.5 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-left transition-all',
                isActive
                  ? 'border-primary bg-primary-subtle shadow-sm ring-1 ring-primary/20'
                  : isDone
                    ? 'border-accent/40 bg-accent-light/40'
                    : 'border-border bg-surface',
                isRecommended && !isActive && 'border-energy/45 ring-1 ring-energy/20',
                'hover:border-primary/50'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                  isDone
                    ? 'bg-accent text-white'
                    : isActive
                      ? 'bg-primary text-white'
                      : 'bg-background-alt text-muted'
                )}
              >
                {isDone ? '✓' : index + 1}
              </span>
              <span
                className={cn(
                  'text-sm sm:truncate',
                  isActive ? 'font-bold text-primary-dark' : isDone ? 'font-semibold text-foreground' : 'font-medium text-muted'
                )}
              >
                {t(stage.label)}
              </span>
              {isRecommended && (
                <span className="ml-auto shrink-0 rounded-full bg-energy-light px-2 py-0.5 text-[10px] font-bold text-energy-dark">
                  {t('learn.recommended')}
                </span>
              )}
            </button>
            {index < stages.length - 1 && (
              <span
                className={cn(
                  'h-0.5 w-3 shrink-0 rounded-full sm:w-5',
                  isDone ? 'bg-accent/50' : 'bg-border'
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
