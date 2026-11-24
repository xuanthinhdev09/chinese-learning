import { cn } from '../../utils/cn';

/**
 * Circular learner avatar: chosen emoji from profile, or username initial.
 */
export function UserAvatar({
  user,
  size = 'md',
}: {
  user?: { username: string; email: string; avatar?: string };
  size?: 'md' | 'lg';
}) {
  const ring =
    'transition-all hover:ring-2 hover:ring-primary/35 rounded-full border border-border/80';
  const box = size === 'lg' ? 'h-12 w-12 text-xl' : 'h-9 w-9 text-base';
  if (user?.avatar) {
    return (
      <span
        className={cn(
          'flex items-center justify-center bg-primary-light select-none',
          box,
          ring
        )}
        aria-hidden="true"
      >
        {user.avatar}
      </span>
    );
  }
  const initial = (user?.username ?? user?.email ?? '?').charAt(0).toUpperCase();
  return (
    <span
      className={cn(
        'flex items-center justify-center bg-gradient-to-br from-primary to-primary-dark text-white text-sm font-bold select-none',
        box,
        ring
      )}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
