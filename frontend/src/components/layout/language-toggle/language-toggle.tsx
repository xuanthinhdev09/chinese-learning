import { useTranslation } from 'react-i18next';

import { cn } from '../../../utils/cn';
import { UI_LANGUAGES } from '../../../i18n';
import { useUiLanguage } from '../../../stores/ui-language-store';

interface LanguageToggleProps {
  className?: string;
}

/** Segmented VI/EN control that switches the whole UI language. */
export function LanguageToggle({ className = '' }: LanguageToggleProps) {
  const { t } = useTranslation();
  const lang = useUiLanguage((state) => state.lang);
  const setLang = useUiLanguage((state) => state.setLang);

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-border bg-background-alt/70 p-0.5',
        className
      )}
      role="group"
      aria-label={t('common.language')}
    >
      {UI_LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={cn(
            'px-2.5 py-1 text-xs font-bold rounded-full transition-all',
            lang === code
              ? 'bg-primary text-white shadow-sm'
              : 'text-muted hover:text-foreground'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
