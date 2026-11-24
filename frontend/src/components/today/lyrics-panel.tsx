import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { DialogueLine } from '../../api/daily-session';
import { cn } from '../../utils/cn';
import { getDisplayMeaning, useContentPreference } from '../../stores/language-preference-store';

interface LyricsPanelProps {
  lines: DialogueLine[];
  index: number;
  onSelectLine: (index: number) => void;
  showPinyin: boolean;
  showVietnamese: boolean;
  className?: string;
}

/**
 * Music-lyrics style dialogue shadowing panel with smooth center-scroll and stable heights.
 */
export function LyricsPanel({ lines, index, onSelectLine, showPinyin, showVietnamese, className }: LyricsPanelProps) {
  const { t } = useTranslation();
  const preference = useContentPreference();

  const activeLineRef = useCallback(
    (element: HTMLButtonElement | null) => {
      if (!element) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      element.scrollIntoView({
        block: 'center',
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index],
  );

  const renderLine = (line: DialogueLine, lineIndex: number) => {
    const isActive = lineIndex === index;
    const isPast = lineIndex < index;
    const titleMeaning = getDisplayMeaning(line.dialogueTitleVi || '', line.dialogueTitleEn || '', preference);
    const showGroupHeader =
      line.dialogueOrder !== null &&
      (lineIndex === 0 || lines[lineIndex - 1].dialogueOrder !== line.dialogueOrder);
    return (
      <div key={line.id}>
        {showGroupHeader && (
          <p className="mb-2 mt-4 flex items-baseline justify-center gap-2 text-xs font-bold uppercase tracking-wide text-muted first:mt-0">
            <span className="chinese-text normal-case text-primary-dark">
              {t('today.lyrics.groupHeader', { order: line.dialogueOrder, title: line.dialogueTitleHanzi })}
            </span>
            {titleMeaning && <span className="font-normal normal-case">({titleMeaning})</span>}
          </p>
        )}
        <button
          type="button"
          ref={isActive ? activeLineRef : undefined}
          aria-current={isActive ? 'true' : undefined}
          onClick={() => onSelectLine(lineIndex)}
          className={cn(
            'w-full rounded-2xl border px-4 py-4 text-center transition-all duration-300',
            isActive
              ? 'border-primary/25 bg-surface shadow-card'
              : 'border-transparent cursor-pointer hover:bg-surface/60',
          )}
        >
          {isActive && line.speaker && (
            <span className="mb-1.5 inline-block rounded-full bg-primary-light px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-dark">
              {line.speaker}
            </span>
          )}
          <span
            className={cn(
              'chinese-text block break-words font-bold leading-snug transition-colors',
              isActive ? 'text-2xl text-foreground sm:text-3xl' : 'text-base',
              !isActive && (isPast ? 'text-primary-dark/55' : 'text-muted/55'),
            )}
          >
            {line.hanzi}
          </span>
          {showPinyin && (
            <span
              className={cn(
                'block break-words font-medium',
                isActive ? 'mt-2 text-base text-primary-dark sm:text-lg' : 'mt-1 text-xs text-muted/75',
              )}
            >
              {line.pinyin}
            </span>
          )}
          {showVietnamese && (
            <span
              className={cn(
                'block break-words',
                isActive ? 'mt-1.5 text-sm text-muted sm:text-base' : 'mt-1 text-xs text-muted/65',
              )}
            >
              {getDisplayMeaning(line.vietnamese, line.english || '', preference)}
            </span>
          )}
        </button>
      </div>
    );
  };

  return (
    <div
      className={cn(
        'h-[55vh] overflow-y-auto sm:h-[60vh] [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]',
        className,
      )}
    >
      <div className="space-y-1.5 py-[20vh]">{lines.map(renderLine)}</div>
    </div>
  );
}
