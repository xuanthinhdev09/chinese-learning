import { useTranslation } from 'react-i18next';
import { SpeedControl } from './speed-control';
import { LyricsLayerToggles } from './lyrics-layer-toggles';
import { cn } from '../../utils/cn';

interface PlaybackControlsProps {
  isBusy: boolean;
  isPaused: boolean;
  onPlayPause: () => void;
  speed: number;
  onSpeedChange: (value: number) => void;
  showPinyin: boolean;
  showVietnamese: boolean;
  onTogglePinyin: () => void;
  onToggleVietnamese: () => void;
}

/**
 * Shared playback control bar for DialogueReader (desktop sidebar & mobile footer).
 */
export function PlaybackControls({
  isBusy,
  isPaused,
  onPlayPause,
  speed,
  onSpeedChange,
  showPinyin,
  showVietnamese,
  onTogglePinyin,
  onToggleVietnamese,
}: PlaybackControlsProps) {
  const { t } = useTranslation();
  const isPlaying = isBusy && !isPaused;

  return (
    <>
      <button
        type="button"
        onClick={onPlayPause}
        className={cn(
          'inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm transition-all active:scale-95 shadow-sm',
          isPlaying
            ? 'bg-energy text-white hover:bg-energy-dark shadow-energy'
            : 'bg-primary text-white hover:bg-primary-dark shadow-primary'
        )}
        title={
          isBusy
            ? isPaused
              ? t('today.dialogue.resumeTitle')
              : t('today.dialogue.pauseTitle')
            : t('today.dialogue.playTitle')
        }
      >
        <span aria-hidden="true">{isPlaying ? '⏸' : '▶'}</span>
        <span>
          {isBusy ? (isPaused ? t('today.dialogue.resume') : t('today.dialogue.pause')) : t('today.dialogue.play')}
        </span>
      </button>

      <SpeedControl value={speed} onChange={onSpeedChange} />

      <LyricsLayerToggles
        showPinyin={showPinyin}
        showVietnamese={showVietnamese}
        onTogglePinyin={onTogglePinyin}
        onToggleVietnamese={onToggleVietnamese}
      />
    </>
  );
}

interface DialogueActionsProps {
  showNextGroup: boolean;
  mode: 'new' | 'review';
  onNextGroup: () => void;
  onDone: (passed: boolean) => void;
}

export function DialogueActions({ showNextGroup, mode, onNextGroup, onDone }: DialogueActionsProps) {
  const { t } = useTranslation();
  if (showNextGroup) {
    return (
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onNextGroup}
          className="btn-primary btn-lg flex-1"
          title={t('today.dialogue.nextGroupTitle')}
        >
          {t('today.dialogue.nextGroup')}
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      {mode === 'new' ? (
        <>
          <button
            type="button"
            onClick={() => onDone(true)}
            className="btn btn-lg flex-1 bg-accent text-white hover:bg-accent-hover shadow-sm"
            title={t('today.dialogue.passedTitle')}
          >
            {t('today.dialogue.passed')}
          </button>
          <button
            type="button"
            onClick={() => onDone(false)}
            className="btn btn-lg flex-1 bg-warning-light text-energy-dark border border-warning/30 hover:bg-warning/20"
            title={t('today.dialogue.failedTitle')}
          >
            {t('today.dialogue.failed')}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => onDone(true)}
          className="btn btn-lg flex-1 bg-accent text-white hover:bg-accent-hover shadow-sm"
        >
          {t('today.dialogue.reviewed')}
        </button>
      )}
    </div>
  );
}
