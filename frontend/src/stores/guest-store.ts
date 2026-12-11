import { create } from 'zustand';

const GUEST_MODE_KEY = 'guestMode';
const GUEST_ID_KEY = 'guestId';

/**
 * Guest session identity. The guestId is a client-generated UUID v4 persisted
 * in localStorage and sent as `X-Guest-Id` on learning requests; guestMode is
 * the opt-in flag flipped by the "Continue as Guest" button.
 */
interface GuestState {
  isGuest: boolean;
  guestId: string | null;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
}

function newGuestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC 4122 v4 fallback for older browsers / non-secure contexts
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readInitial(): { isGuest: boolean; guestId: string | null } {
  try {
    const guestId = localStorage.getItem(GUEST_ID_KEY);
    const isGuest = localStorage.getItem(GUEST_MODE_KEY) === '1' && !!guestId;
    return { isGuest, guestId };
  } catch {
    return { isGuest: false, guestId: null };
  }
}

/** Non-hook read for api-client and other module-level consumers. */
export function isGuestModeActive(): boolean {
  try {
    return (
      localStorage.getItem(GUEST_MODE_KEY) === '1' &&
      !!localStorage.getItem(GUEST_ID_KEY)
    );
  } catch {
    return false;
  }
}

export function getGuestId(): string | null {
  try {
    return localStorage.getItem(GUEST_ID_KEY);
  } catch {
    return null;
  }
}

export const useGuestStore = create<GuestState>((set) => ({
  ...readInitial(),

  enterGuestMode: () => {
    const guestId = getGuestId() ?? newGuestId();
    try {
      localStorage.setItem(GUEST_ID_KEY, guestId);
      localStorage.setItem(GUEST_MODE_KEY, '1');
    } catch {
      // storage unavailable — guest session still works in-memory
    }
    set({ isGuest: true, guestId });
  },

  // Clears only the opt-in flag — guestId + local progress survive so a later
  // guest session on the same browser resumes where it left off.
  exitGuestMode: () => {
    try {
      localStorage.removeItem(GUEST_MODE_KEY);
    } catch {
      // storage unavailable — nothing to clear
    }
    set({ isGuest: false });
  },
}));
