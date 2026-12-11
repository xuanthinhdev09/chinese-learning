import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';
import { AVATAR_EMOJIS } from './avatar-emojis';

export interface AvatarEmojiPickerProps {
  value?: string;
  onChange: (emoji: string) => void;
}

/**
 * Controlled grid of preset avatar emojis — tap to select.
 * The selected emoji gets a highlight ring.
 */
export function AvatarEmojiPicker({ value, onChange }: AvatarEmojiPickerProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label={t('profile.avatarPickerLabel')}>
      {AVATAR_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          role="radio"
          aria-checked={value === emoji}
          onClick={() => onChange(emoji)}
          className={cn(
            'aspect-square flex items-center justify-center',
            'text-2xl rounded-xl',
            'bg-background-alt',
            'border border-border dark:border-gray-600',
            'transition-all duration-150',
            'hover:bg-background-alt/80',
            'active:scale-95',
            value === emoji &&
              'ring-2 ring-primary border-primary bg-primary-light'
          )}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
