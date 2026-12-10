import { useThemeStore } from '../../stores/theme-store';
import { cn } from '../../utils/cn';

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useThemeStore();
  const isNight = theme === 'night';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isNight ? 'Chuyển sang ban ngày (Giấy xuyến)' : 'Chuyển sang ban đêm (Ánh đèn lồng)'}
      aria-label={isNight ? 'Switch to day mode' : 'Switch to night mode'}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background-alt/70 text-base transition-all duration-200 hover:border-primary/40 hover:bg-surface active:scale-95',
        className
      )}
    >
      <span aria-hidden="true" className="leading-none">
        {isNight ? '☀️' : '🌙'}
      </span>
    </button>
  );
}
