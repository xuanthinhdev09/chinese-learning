/**
 * Guest lesson progress — the browser is the source of truth for guests.
 * Mirrors the LessonProgress shape returned by /daily-session so wizard and
 * roadmap code paths stay identical for users and guests.
 */

const GUEST_PROGRESS_KEY = 'guestLessonProgress';

export interface GuestLessonRecord {
  vocabCompletedAt: string | null;
  dialogueCompletedAt: string | null;
  exercisesCompletedAt: string | null;
  isCompleted: boolean;
  completedAt: string | null;
}

type GuestLessonActivity = 'vocab' | 'dialogue' | 'exercises';

const ACTIVITY_FIELD = {
  vocab: 'vocabCompletedAt',
  dialogue: 'dialogueCompletedAt',
  exercises: 'exercisesCompletedAt',
} as const;

function readMap(): Record<string, GuestLessonRecord> {
  try {
    const raw = localStorage.getItem(GUEST_PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMap(map: Record<string, GuestLessonRecord>): void {
  try {
    localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // storage unavailable — guest progress stays in-memory for the session
  }
}

export function getGuestLessonRecord(lessonId: string): GuestLessonRecord | null {
  return readMap()[lessonId] ?? null;
}

export function isGuestLessonCompleted(lessonId: string): boolean {
  return readMap()[lessonId]?.isCompleted === true;
}

/** Sticky flag write — setting an activity never clears the others. */
export function saveGuestActivity(
  lessonId: string,
  activity: GuestLessonActivity,
  at = new Date().toISOString()
): GuestLessonRecord {
  const map = readMap();
  const existing = map[lessonId];
  const record: GuestLessonRecord = {
    vocabCompletedAt: existing?.vocabCompletedAt ?? null,
    dialogueCompletedAt: existing?.dialogueCompletedAt ?? null,
    exercisesCompletedAt: existing?.exercisesCompletedAt ?? null,
    isCompleted: existing?.isCompleted ?? false,
    completedAt: existing?.completedAt ?? null,
  };
  const field = ACTIVITY_FIELD[activity];
  record[field] ??= at;
  const allDone =
    record.vocabCompletedAt != null &&
    record.dialogueCompletedAt != null &&
    record.exercisesCompletedAt != null;
  if (allDone && !record.isCompleted) {
    record.isCompleted = true;
    record.completedAt ??= at;
  }
  map[lessonId] = record;
  writeMap(map);
  return record;
}

/** Whole-session completion (the /today flow) — marks the lesson done outright. */
export function saveGuestLessonCompleted(
  lessonId: string,
  at = new Date().toISOString()
): void {
  const map = readMap();
  const existing = map[lessonId];
  map[lessonId] = {
    vocabCompletedAt: existing?.vocabCompletedAt ?? null,
    dialogueCompletedAt: existing?.dialogueCompletedAt ?? null,
    exercisesCompletedAt: existing?.exercisesCompletedAt ?? null,
    isCompleted: true,
    completedAt: at,
  };
  writeMap(map);
}

/**
 * Merge a server LessonProgress row into the local record — flags OR-combine
 * (either side may hold completions the other lacks: offline writes, cleared
 * storage). Server-side GuestProgress is the persistent source of truth;
 * localStorage stays a cache so roadmap locks read synchronously.
 */
export function mergeGuestLessonRecord(
  lessonId: string,
  remote: {
    vocabCompletedAt: string | null;
    dialogueCompletedAt: string | null;
    exercisesCompletedAt: string | null;
    isCompleted: boolean;
  }
): GuestLessonRecord {
  const map = readMap();
  const existing = map[lessonId];
  const record: GuestLessonRecord = {
    vocabCompletedAt: existing?.vocabCompletedAt ?? remote.vocabCompletedAt,
    dialogueCompletedAt: existing?.dialogueCompletedAt ?? remote.dialogueCompletedAt,
    exercisesCompletedAt: existing?.exercisesCompletedAt ?? remote.exercisesCompletedAt,
    isCompleted: (existing?.isCompleted ?? false) || remote.isCompleted,
    completedAt: existing?.completedAt ?? null,
  };
  if (record.isCompleted) {
    record.completedAt ??= new Date().toISOString();
  }
  map[lessonId] = record;
  writeMap(map);
  return record;
}

/** Any guest completion timestamped today → mirrors `completedToday`. */
export function hasGuestActivityToday(): boolean {
  const today = new Date().toDateString();
  return Object.values(readMap()).some((record) =>
    [
      record.vocabCompletedAt,
      record.dialogueCompletedAt,
      record.exercisesCompletedAt,
      record.completedAt,
    ].some((ts) => ts != null && new Date(ts).toDateString() === today)
  );
}
