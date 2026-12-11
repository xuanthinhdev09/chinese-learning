import { ReactNode } from 'react';
import { getDisplayMeaning, useContentPreference } from '../../stores/language-preference-store';

/**
 * Small presentation pieces shared by the exercise renderers: letter
 * buttons, answer marks, and the standard hanzi/pinyin text stack
 * (with an optional vi/en gloss line that follows the UI language).
 */

export function LetterButton({
  value,
  label,
  selected,
  correct,
  wrong,
  disabled,
  className,
  onClick,
}: {
  value: string;
  label?: ReactNode;
  selected: boolean;
  correct?: boolean;
  wrong?: boolean;
  disabled?: boolean;
  /** extra classes for callers that resize/reshape the button (e.g. flex-1) */
  className?: string;
  onClick: () => void;
}) {
  let cls =
    'flex min-w-9 items-center justify-center rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors ';
  if (correct) cls += 'border-accent bg-accent-light text-accent-hover dark:text-accent ';
  else if (wrong) cls += 'border-destructive/40 bg-destructive-light text-destructive ';
  else if (selected) cls += 'border-primary bg-primary-light text-primary-dark ';
  else cls += 'border-border bg-surface text-muted hover:border-primary/60 ';
  if (disabled && !correct && !wrong) cls += 'opacity-60';
  if (className) cls += className;
  return (
    <button type="button" className={cls} disabled={disabled} onClick={onClick}>
      {label ?? value}
    </button>
  );
}

export function AnswerMark({ correct }: { correct: boolean }) {
  return (
    <span className={`ml-2 text-sm font-bold ${correct ? 'text-green-600' : 'text-red-500'}`}>
      {correct ? '✓' : '✗'}
    </span>
  );
}

export function SentenceText({
  hanzi,
  pinyin,
  vi,
  en,
}: {
  hanzi?: string;
  pinyin?: string;
  vi?: string;
  en?: string;
}) {
  const preference = useContentPreference();
  const gloss = getDisplayMeaning(vi || '', en || '', preference);
  return (
    <div className="min-w-0">
      {hanzi && <p className="chinese-text text-base text-foreground">{hanzi}</p>}
      {pinyin && <p className="text-sm italic text-primary-dark">{pinyin}</p>}
      {gloss && <p className="text-xs text-muted">{gloss}</p>}
    </div>
  );
}
