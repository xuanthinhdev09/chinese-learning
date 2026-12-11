import { useQuery } from '@tanstack/react-query';
import { getDailySession, getCurrentLesson } from '../api/daily-session';
import { useAuthStore } from '../stores/auth-store';
import { useGuestStore } from '../stores/guest-store';

export const DAILY_SESSION_QUERY_KEY = ['daily-session'] as const;
export const CURRENT_LESSON_QUERY_KEY = ['current-lesson'] as const;

/** Shared cached daily-session plan used by Header (streak/due pills) and Dashboard. */
export function useDailySession() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isGuest = useGuestStore((s) => s.isGuest);
  return useQuery({
    queryKey: DAILY_SESSION_QUERY_KEY,
    queryFn: () => getDailySession(),
    enabled: isAuthenticated || isGuest,
    staleTime: 60_000,
    retry: 1,
  });
}

/** Shared cached current lesson pointer for sequential roadmap highlighting. */
export function useCurrentLesson() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isGuest = useGuestStore((s) => s.isGuest);
  return useQuery({
    queryKey: CURRENT_LESSON_QUERY_KEY,
    queryFn: () => getCurrentLesson(),
    enabled: isAuthenticated || isGuest,
    staleTime: 60_000,
    retry: 1,
  });
}
