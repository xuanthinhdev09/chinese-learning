import { apiClient } from '../lib/api-client';
import { isGuestModeActive } from '../stores/guest-store';
import {
  getGuestLessonRecord,
  hasGuestActivityToday,
  isGuestLessonCompleted,
  saveGuestActivity,
  saveGuestLessonCompleted,
} from '../lib/guest-progress';
import { lessonsApi } from './lessons-api';
import { vocabularyApi } from './vocabulary-api';

export interface DialogueLine {
  id: string;
  order: number;
  speaker: string | null;
  hanzi: string;
  pinyin: string;
  vietnamese: string;
  english: string | null;
  /** 课文 group within the lesson (3-4 titled dialogues per lesson); null on legacy data */
  dialogueOrder: number | null;
  dialogueTitleHanzi: string | null;
  dialogueTitleVi: string | null;
  dialogueTitleEn: string | null;
}

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  meaningEn?: string | null;
  example?: string | null;
  wordType?: string | null;
  isKeyword?: boolean;
}

export interface DueDialogue {
  lessonId: string;
  lessonTitle: string;
  stage: number;
  nextReviewAt: string | null;
  lines: DialogueLine[];
}

export interface NextLesson {
  lessonId: string;
  lessonTitle: string;
  order: number;
  lines: DialogueLine[];
  keywords: VocabItem[];
  vocabulary: VocabItem[];
}

export interface DueVocabularyItem {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  meaningEn?: string | null;
  progress: {
    masteryLevel: number;
    nextReviewAt: string | null;
    isMastered: boolean;
  };
}

export interface DailySessionPlan {
  dueDialogues: DueDialogue[];
  nextLesson: NextLesson | null;
  dueVocabulary: DueVocabularyItem[];
  dueVocabularyTotal: number;
  streak: number;
  completedToday: boolean;
}

export interface DialogueReviewResult {
  lessonId: string;
  stage: number;
  graduated: boolean;
  nextReviewAt: string | null;
}

export interface CompleteSessionResult {
  lessonId: string;
  isCompleted: boolean;
  completedAt: string;
  streak: number;
}

/** Lightweight next-lesson lookup for study-page pre-selection; all fields null when every lesson is completed */
export interface CurrentLesson {
  lessonId: string | null;
  lessonTitle: string | null;
  order: number | null;
  courseId: string | null;
}

export async function getCurrentLesson(): Promise<CurrentLesson> {
  const response = await apiClient.get('/daily-session/current-lesson');
  if (!response.ok) throw new Error('Failed to load current lesson');
  const current: CurrentLesson = await response.json();
  // Server always reports the course's first lesson for guests — advance past
  // lessons the guest already completed locally in this browser.
  if (!isGuestModeActive() || !current.courseId) return current;
  const lessons = await lessonsApi.getLessons({ hskLevelId: current.courseId, limit: 100 });
  const firstOpen = lessons.data.find((l) => !isGuestLessonCompleted(l.id));
  if (!firstOpen) {
    return { lessonId: null, lessonTitle: null, order: null, courseId: current.courseId };
  }
  return {
    lessonId: firstOpen.id,
    lessonTitle: firstOpen.title,
    order: firstOpen.order,
    courseId: current.courseId,
  };
}

export async function getDailySession(courseId?: string): Promise<DailySessionPlan> {
  const query = courseId ? `?courseId=${encodeURIComponent(courseId)}` : '';
  const response = await apiClient.get(`/daily-session${query}`);
  if (!response.ok) throw new Error('Failed to load study plan');
  const plan: DailySessionPlan = await response.json();
  if (!isGuestModeActive()) return plan;

  plan.completedToday = hasGuestActivityToday();
  if (!plan.nextLesson || !isGuestLessonCompleted(plan.nextLesson.lessonId)) {
    return plan;
  }

  // The guest finished the server's first lesson locally — rebuild the plan
  // around the first not-locally-completed lesson of the same course.
  const current = await getCurrentLesson();
  if (!current.lessonId || current.lessonId === plan.nextLesson.lessonId) {
    return { ...plan, nextLesson: null };
  }
  const [lesson, vocabulary] = await Promise.all([
    lessonsApi.getLesson(current.lessonId),
    vocabularyApi.getByLesson(current.lessonId),
  ]);
  return {
    ...plan,
    nextLesson: {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      order: lesson.order,
      lines: lesson.conversations,
      keywords: vocabulary.filter((v) => v.isKeyword).slice(0, 8),
      vocabulary,
    },
  };
}

export async function reviewDialogue(
  lessonId: string,
  passed: boolean
): Promise<DialogueReviewResult> {
  const response = await apiClient.post('/daily-session/dialogue-review', { lessonId, passed });
  if (!response.ok) throw new Error('Failed to save dialogue review');
  return response.json();
}

export async function completeSession(lessonId: string): Promise<CompleteSessionResult> {
  const response = await apiClient.post('/daily-session/complete', { lessonId });
  if (!response.ok) throw new Error('Failed to record session completion');
  const result: CompleteSessionResult = await response.json();
  // Guest progress is browser-scoped — persist the completion locally.
  if (isGuestModeActive()) saveGuestLessonCompleted(lessonId);
  return result;
}

/** Per-activity completion flags for a lesson (drives the 3-stage wizard) */
export interface LessonProgress {
  lessonId: string;
  vocabCompletedAt: string | null;
  dialogueCompletedAt: string | null;
  exercisesCompletedAt: string | null;
  isCompleted: boolean;
}

export type LessonActivity = 'vocab' | 'dialogue' | 'exercises';

export async function completeActivity(
  lessonId: string,
  activity: LessonActivity
): Promise<LessonProgress> {
  const response = await apiClient.post('/daily-session/activity-complete', { lessonId, activity });
  if (!response.ok) throw new Error('Failed to record activity completion');
  const progress: LessonProgress = await response.json();
  // The server echoes only this one flag for guests — merge sticky into the
  // localStorage record so the wizard resumes correctly after refresh.
  if (isGuestModeActive()) {
    return { lessonId, ...saveGuestActivity(lessonId, activity) };
  }
  return progress;
}

export async function getLessonStatus(lessonId: string): Promise<LessonProgress> {
  // Guest lesson flags live in localStorage — skip the (always-empty) server row.
  if (isGuestModeActive()) {
    const record = getGuestLessonRecord(lessonId);
    return {
      lessonId,
      vocabCompletedAt: record?.vocabCompletedAt ?? null,
      dialogueCompletedAt: record?.dialogueCompletedAt ?? null,
      exercisesCompletedAt: record?.exercisesCompletedAt ?? null,
      isCompleted: record?.isCompleted ?? false,
    };
  }
  const response = await apiClient.get(
    `/daily-session/lesson-status?lessonId=${encodeURIComponent(lessonId)}`
  );
  if (!response.ok) throw new Error('Failed to load lesson status');
  return response.json();
}
