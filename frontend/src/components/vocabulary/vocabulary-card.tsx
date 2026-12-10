import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Vocabulary } from '../../api/vocabulary-api';
import { useTtsAudio } from '../../hooks/use-tts-audio';
import { cn } from '../../utils/cn';
import { Badge } from '../ui';
import { getDisplayMeaning, useContentPreference } from '../../stores/language-preference-store';

export interface VocabularyCardProps {
  vocabulary: Vocabulary;
  showExample?: boolean;
  onSpeak?: (vocabulary: Vocabulary) => void;
  className?: string;
}

export default function VocabularyCard({
  vocabulary,
  showExample = true,
  onSpeak,
  className = ''
}: VocabularyCardProps) {
  const { t } = useTranslation();
  const { play, isBusy: isSpeaking } = useTtsAudio();
  const [hasSpoken, setHasSpoken] = useState(false);
  const preference = useContentPreference();
  const meaning = getDisplayMeaning(vocabulary.vietnamese || vocabulary.meaning || '', vocabulary.english || '', preference);

  const handleSpeak = () => {
    if (vocabulary.hanzi) {
      play(vocabulary.hanzi);
      setHasSpoken(true);
      onSpeak?.(vocabulary);
    }
  };

  const wordTypeBadge = vocabulary.wordType ? (
    <Badge variant="muted" className="text-xs">
      {vocabulary.wordType}
    </Badge>
  ) : null;

  return (
    <div className={cn('card-interactive relative p-6', className)}>
      {/* Subtle vermilion corner seal mark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-3.5 right-3.5 h-3 w-3 rounded-[3px] bg-primary/75"
      />
      <div className="text-center">
        {/* Hanzi inside subtle Tianzige (田字格) practice frame */}
        <div className="tianzige inline-flex items-center justify-center rounded-xl px-6 py-4 mb-4 min-w-[7.5rem] min-h-[7.5rem]">
          <div className="text-6xl font-bold text-foreground chinese-text tracking-wide leading-none">
            {vocabulary.hanzi}
          </div>
        </div>

        {/* Pinyin with tone marks */}
        <div className="text-2xl text-muted mb-3 font-light">
          {vocabulary.pinyin}
        </div>

        {/* Meaning — follows UI language */}
        <div className="text-xl text-foreground font-semibold mb-4">
          {meaning}
        </div>

        {/* Word type badge */}
        {wordTypeBadge && (
          <div className="mb-4">
            {wordTypeBadge}
          </div>
        )}

        {/* Example sentence */}
        {showExample && vocabulary.example && (
          <div className="mt-4 p-4 bg-background-alt rounded-lg text-left border border-border">
            <div className="text-sm text-foreground chinese-text leading-relaxed">
              {vocabulary.example}
            </div>
          </div>
        )}

        {/* Audio button */}
        <div className="mt-5">
          <button
            onClick={handleSpeak}
            disabled={isSpeaking || !vocabulary.hanzi}
            className={cn(
              'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-150',
              'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
              vocabulary.hanzi
                ? 'bg-primary-light text-primary-dark hover:bg-primary hover:text-[#FBF7EE] active:scale-95'
                : 'bg-background-alt text-muted/60 cursor-not-allowed'
            )}
          >
            <span className={cn('text-lg', isSpeaking && 'animate-pulse')}>
              {isSpeaking ? '🔊' : '🔈'}
            </span>
            <span>
              {isSpeaking ? t('vocabulary.card.speaking') : hasSpoken ? t('vocabulary.card.listenAgain') : t('vocabulary.card.listen')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Compact version for lists
export interface VocabularyCardCompactProps {
  vocabulary: Vocabulary;
  className?: string;
}

export function VocabularyCardCompact({ vocabulary, className = '' }: VocabularyCardCompactProps) {
  const { play, isBusy: isSpeaking } = useTtsAudio();
  const preference = useContentPreference();
  const meaning = getDisplayMeaning(vocabulary.vietnamese || vocabulary.meaning || '', vocabulary.english || '', preference);

  return (
    <div className={cn('card p-4 hover:shadow-md transition-shadow', className)}>
      <div className="flex items-center gap-4">
        {/* Hanzi */}
        <div className="text-3xl font-bold text-foreground chinese-text min-w-[3rem] text-center">
          {vocabulary.hanzi}
        </div>

        {/* Middle section */}
        <div className="flex-1 min-w-0">
          <div className="text-sm text-muted">{vocabulary.pinyin}</div>
          <div className="text-base font-medium text-foreground truncate">{meaning}</div>
          {vocabulary.wordType && (
            <span className="inline-block mt-1 text-xs text-muted">
              • {vocabulary.wordType}
            </span>
          )}
        </div>

        {/* Audio button */}
        <button
          onClick={() => vocabulary.hanzi && play(vocabulary.hanzi)}
          disabled={isSpeaking || !vocabulary.hanzi}
          className={cn(
            'p-2 rounded-lg transition-colors',
            vocabulary.hanzi
              ? 'hover:bg-primary-light text-primary'
              : 'text-muted/40 cursor-not-allowed'
          )}
        >
          <span className={cn(isSpeaking && 'animate-pulse')}>
            {isSpeaking ? '🔊' : '🔈'}
          </span>
        </button>
      </div>
    </div>
  );
}
