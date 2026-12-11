import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Conversation, Lesson } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SpacedRepetitionService } from '../spaced-repetition/spaced-repetition.service';
import {
  CompleteActivityDto,
  CompleteSessionDto,
  CompleteSessionResultDto,
  CurrentLessonDto,
  DailySessionResponseDto,
  DialogueLineDto,
  DialogueReviewResultDto,
  LessonProgressDto,
  NextLessonDto,
  RecordDialogueReviewDto,
} from './dto/daily-session.dto';

// Dialogue spaced repetition: reviewing at stage s schedules the next review
// in INTERVALS[s] days; stage 4 = graduated (no further schedule)
const DIALOGUE_INTERVALS_DAYS = [1, 3, 7, 14];
const GRADUATED_STAGE = 4;
// Lesson keywords feeding the daily exercises (plan: fixed params, YAGNI)
const KEYWORDS_PER_LESSON = 8;
const DUE_VOCABULARY_LIMIT = 15;

// Maps the wizard activity name to its UserProgress timestamp column
const ACTIVITY_FIELD = {
  vocab: 'vocabCompletedAt',
  dialogue: 'dialogueCompletedAt',
  exercises: 'exercisesCompletedAt',
} as const;

function toLineDto(conversation: Conversation): DialogueLineDto {
  return {
    id: conversation.id,
    order: conversation.order,
    speaker: conversation.speaker,
    hanzi: conversation.hanzi,
    pinyin: conversation.pinyin,
    vietnamese: conversation.vietnamese,
    english: conversation.english,
    dialogueOrder: conversation.dialogueOrder,
    dialogueTitleHanzi: conversation.dialogueTitleHanzi,
    dialogueTitleVi: conversation.dialogueTitleVi,
    dialogueTitleEn: conversation.dialogueTitleEn,
  };
}

@Injectable()
export class DailySessionService {
  constructor(
    private prisma: PrismaService,
    private readonly spacedRepetition: SpacedRepetitionService
  ) {}

  /**
   * Compose the one-button daily plan: due dialogue reviews, next lesson
   * material, due vocabulary, streak, and today's completion signal
   */
  async getDailySession(userId: string, courseId?: string): Promise<DailySessionResponseDto> {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const activeCourseId = courseId ?? (await this.resolveActiveCourseId());

    const [dueDialogues, nextLesson, dueVocabularies, streak, reviewedToday] = await Promise.all([
      this.prisma.userDialogueProgress.findMany({
        where: { userId, nextReviewAt: { lte: now } },
        orderBy: { nextReviewAt: 'asc' },
        include: {
          lesson: { include: { conversations: { orderBy: [{ dialogueOrder: 'asc' }, { order: 'asc' }] } } },
        },
      }),
      activeCourseId
        ? this.findNextLesson(userId, activeCourseId)
        : Promise.resolve(null),
      this.spacedRepetition.getDueVocabularies(userId, DUE_VOCABULARY_LIMIT),
      this.spacedRepetition.getStreak(userId),
      // Pinned completedToday rule: ∃ dialogue review recorded today
      this.prisma.userDialogueProgress.findFirst({
        where: { userId, lastReviewedAt: { gte: todayStart } },
        select: { id: true },
      }),
    ]);

    const nextLessonDto = nextLesson ? await this.toNextLessonDto(nextLesson) : null;

    return {
      dueDialogues: dueDialogues.map((progress) => ({
        lessonId: progress.lessonId,
        lessonTitle: progress.lesson.title,
        stage: progress.stage,
        nextReviewAt: progress.nextReviewAt?.toISOString() ?? null,
        lines: progress.lesson.conversations.map(toLineDto),
      })),
      nextLesson: nextLessonDto,
      dueVocabulary: dueVocabularies.vocabularies,
      dueVocabularyTotal: dueVocabularies.total,
      streak,
      completedToday: reviewedToday !== null,
    };
  }

  /**
   * Lightweight current-lesson lookup (no conversation payloads): the first
   * uncompleted lesson of the active course — powers study-page pre-selection
   */
  async getCurrentLesson(userId: string): Promise<CurrentLessonDto> {
    const empty: CurrentLessonDto = {
      lessonId: null,
      lessonTitle: null,
      order: null,
      courseId: null,
    };

    const courseId = await this.resolveActiveCourseId();
    if (!courseId) {
      return empty;
    }

    const lesson = await this.prisma.lesson.findFirst({
      where: this.firstOpenLessonWhere(userId, courseId),
      orderBy: { order: 'asc' },
      select: { id: true, title: true, order: true, courseId: true },
    });
    if (!lesson) {
      return empty;
    }

    return {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      order: lesson.order,
      courseId: lesson.courseId,
    };
  }

  /**
   * Record a dialogue shadowing review: passed advances the stage on the
   * 1/3/7/14 ladder, failed repeats tomorrow at the same stage
   */
  async recordDialogueReview(
    userId: string,
    dto: RecordDialogueReviewDto
  ): Promise<DialogueReviewResultDto> {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: dto.lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const now = new Date();
    const existing = await this.prisma.userDialogueProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
    });

    const currentStage = existing?.stage ?? 0;
    let stage = currentStage;
    let nextReviewAt: Date | null;

    if (dto.passed) {
      stage = Math.min(currentStage + 1, GRADUATED_STAGE);
      nextReviewAt =
        stage >= GRADUATED_STAGE
          ? null
          : this.addDays(now, DIALOGUE_INTERVALS_DAYS[stage]);
    } else {
      nextReviewAt = this.addDays(now, DIALOGUE_INTERVALS_DAYS[0]);
    }

    await this.prisma.userDialogueProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
      create: {
        userId,
        lessonId: lesson.id,
        stage,
        lastReviewedAt: now,
        nextReviewAt,
      },
      update: {
        stage,
        lastReviewedAt: now,
        nextReviewAt,
      },
    });

    return {
      lessonId: lesson.id,
      stage,
      graduated: stage >= GRADUATED_STAGE,
      nextReviewAt: nextReviewAt?.toISOString() ?? null,
    };
  }

  /**
   * Mark the lesson completed and report the (day-scoped) streak
   */
  async completeSession(userId: string, dto: CompleteSessionDto): Promise<CompleteSessionResultDto> {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: dto.lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const now = new Date();
    const progress = await this.prisma.userProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
      create: { userId, lessonId: lesson.id, isCompleted: true, completedAt: now },
      update: { isCompleted: true, completedAt: now },
    });

    const streak = await this.spacedRepetition.getStreak(userId);

    return {
      lessonId: lesson.id,
      isCompleted: progress.isCompleted,
      completedAt: (progress.completedAt ?? now).toISOString(),
      streak,
    };
  }

  /**
   * Mark one of the three wizard activities complete for a lesson. Sticky and
   * idempotent: setting a flag never clears it. When all three flags are set,
   * isCompleted is derived true (which drives sequential lesson unlocking).
   */
  async completeActivity(userId: string, dto: CompleteActivityDto): Promise<LessonProgressDto> {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: dto.lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const now = new Date();
    const field = ACTIVITY_FIELD[dto.activity];

    await this.prisma.userProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
      create: { userId, lessonId: lesson.id, [field]: now },
      update: { [field]: now },
    });

    const progress = await this.prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
    });

    const allDone =
      progress?.vocabCompletedAt != null &&
      progress?.dialogueCompletedAt != null &&
      progress?.exercisesCompletedAt != null;

    if (allDone && progress && !progress.isCompleted) {
      await this.prisma.userProgress.update({
        where: { userId_lessonId: { userId, lessonId: lesson.id } },
        data: { isCompleted: true, completedAt: now },
      });
    }

    return {
      lessonId: lesson.id,
      vocabCompletedAt: progress?.vocabCompletedAt?.toISOString() ?? null,
      dialogueCompletedAt: progress?.dialogueCompletedAt?.toISOString() ?? null,
      exercisesCompletedAt: progress?.exercisesCompletedAt?.toISOString() ?? null,
      // Legacy rows completed via completeSession keep isCompleted=true with null flags
      isCompleted: allDone || (progress?.isCompleted ?? false),
    };
  }

  /**
   * Read the 3 per-activity flags for a lesson (used by the wizard to restore
   * stage checkmarks on reload). Unknown/no-progress lesson returns all-null.
   */
  async getLessonStatus(userId: string, lessonId: string): Promise<LessonProgressDto> {
    const progress = await this.prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    return {
      lessonId,
      vocabCompletedAt: progress?.vocabCompletedAt?.toISOString() ?? null,
      dialogueCompletedAt: progress?.dialogueCompletedAt?.toISOString() ?? null,
      exercisesCompletedAt: progress?.exercisesCompletedAt?.toISOString() ?? null,
      isCompleted: progress?.isCompleted ?? false,
    };
  }


  /**
   * Guest entry point: the first uncompleted lesson of the guest course
   * (HSK 1) per server-side GuestProgress — same sequential unlock rule as
   * users, with every spaced-repetition queue empty.
   */
  async getGuestDailySession(guestId: string, courseId?: string): Promise<DailySessionResponseDto> {
    const activeCourseId = courseId ?? (await this.resolveGuestCourseId());
    const nextLesson = activeCourseId
      ? await this.findGuestNextLesson(guestId, activeCourseId)
      : null;

    return {
      dueDialogues: [],
      nextLesson: nextLesson ? await this.toNextLessonDto(nextLesson) : null,
      dueVocabulary: [],
      dueVocabularyTotal: 0,
      streak: 0,
      completedToday: false,
    };
  }

  /**
   * Guest current-lesson lookup: the first lesson of the guest course
   * lacking a completed GuestProgress row (sequential unlock boundary).
   */
  async getGuestCurrentLesson(guestId: string, courseId?: string): Promise<CurrentLessonDto> {
    const empty: CurrentLessonDto = {
      lessonId: null,
      lessonTitle: null,
      order: null,
      courseId: null,
    };

    const activeCourseId = courseId ?? (await this.resolveGuestCourseId());
    if (!activeCourseId) {
      return empty;
    }

    const lesson = await this.prisma.lesson.findFirst({
      where: await this.firstOpenGuestLessonWhere(guestId, activeCourseId),
      orderBy: { order: 'asc' },
      select: { id: true, title: true, order: true, courseId: true },
    });
    if (!lesson) {
      return empty;
    }

    return {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      order: lesson.order,
      courseId: lesson.courseId,
    };
  }

  /**
   * Guest dialogue review: validates the lesson and its sequential-unlock
   * boundary, then returns the shape the client expects — guests have no
   * spaced-repetition schedule (stage is echoed, never persisted).
   */
  async recordGuestDialogueReview(
    guestId: string,
    dto: RecordDialogueReviewDto
  ): Promise<DialogueReviewResultDto> {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: dto.lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    await this.assertGuestLessonUnlocked(guestId, lesson);

    const stage = dto.passed ? 1 : 0;
    return {
      lessonId: lesson.id,
      stage,
      graduated: false,
      nextReviewAt: null,
    };
  }

  /**
   * Guest session completion: persists isCompleted on GuestProgress so the
   * next lesson unlocks (and survives browser resets for this guestId).
   */
  async completeGuestSession(guestId: string, dto: CompleteSessionDto): Promise<CompleteSessionResultDto> {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: dto.lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    await this.assertGuestLessonUnlocked(guestId, lesson);

    const now = new Date();
    await this.prisma.guestProgress.upsert({
      where: { guestId_lessonId: { guestId, lessonId: lesson.id } },
      create: { guestId, lessonId: lesson.id, isCompleted: true, completedAt: now },
      update: { isCompleted: true, completedAt: now },
    });

    return {
      lessonId: lesson.id,
      isCompleted: true,
      completedAt: now.toISOString(),
      streak: 0,
    };
  }

  /**
   * Guest activity completion: sticky flag on GuestProgress — mirrors the
   * user flow; isCompleted derives true once all three flags are set.
   */
  async completeGuestActivity(guestId: string, dto: CompleteActivityDto): Promise<LessonProgressDto> {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: dto.lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    await this.assertGuestLessonUnlocked(guestId, lesson);

    const now = new Date();
    const field = ACTIVITY_FIELD[dto.activity];

    await this.prisma.guestProgress.upsert({
      where: { guestId_lessonId: { guestId, lessonId: lesson.id } },
      create: { guestId, lessonId: lesson.id, [field]: now },
      update: { [field]: now },
    });

    const progress = await this.prisma.guestProgress.findUnique({
      where: { guestId_lessonId: { guestId, lessonId: lesson.id } },
    });

    const allDone =
      progress?.vocabCompletedAt != null &&
      progress?.dialogueCompletedAt != null &&
      progress?.exercisesCompletedAt != null;

    if (allDone && progress && !progress.isCompleted) {
      await this.prisma.guestProgress.update({
        where: { guestId_lessonId: { guestId, lessonId: lesson.id } },
        data: { isCompleted: true, completedAt: now },
      });
    }

    return {
      lessonId: lesson.id,
      vocabCompletedAt: progress?.vocabCompletedAt?.toISOString() ?? null,
      dialogueCompletedAt: progress?.dialogueCompletedAt?.toISOString() ?? null,
      exercisesCompletedAt: progress?.exercisesCompletedAt?.toISOString() ?? null,
      // Sessions completed via completeGuestSession keep isCompleted=true with null flags
      isCompleted: allDone || (progress?.isCompleted ?? false),
    };
  }

  /**
   * Read the 3 per-activity flags for a guest's lesson (wizard restores
   * stage checkmarks from GuestProgress after refresh).
   */
  async getGuestLessonStatus(guestId: string, lessonId: string): Promise<LessonProgressDto> {
    const progress = await this.prisma.guestProgress.findUnique({
      where: { guestId_lessonId: { guestId, lessonId } },
    });

    return {
      lessonId,
      vocabCompletedAt: progress?.vocabCompletedAt?.toISOString() ?? null,
      dialogueCompletedAt: progress?.dialogueCompletedAt?.toISOString() ?? null,
      exercisesCompletedAt: progress?.exercisesCompletedAt?.toISOString() ?? null,
      isCompleted: progress?.isCompleted ?? false,
    };
  }

  /**
   * Sequential access rule for guests: a lesson is reachable when its order
   * is at or below the first uncompleted lesson's order in its course
   * (i.e. it is done, or it is the current frontier lesson).
   */
  private async assertGuestLessonUnlocked(
    guestId: string,
    lesson: { order: number; courseId: string }
  ): Promise<void> {
    const cap = await this.firstOpenGuestOrder(guestId, lesson.courseId);
    if (cap !== null && lesson.order > cap) {
      throw new ForbiddenException('Lesson is locked — complete previous lessons first');
    }
  }

  /** Order of the guest's first uncompleted lesson in the course; null = all done */
  private async firstOpenGuestOrder(guestId: string, courseId: string): Promise<number | null> {
    const firstOpen = await this.prisma.lesson.findFirst({
      where: await this.firstOpenGuestLessonWhere(guestId, courseId),
      orderBy: { order: 'asc' },
      select: { order: true },
    });
    return firstOpen?.order ?? null;
  }

  private async findGuestNextLesson(
    guestId: string,
    courseId: string
  ): Promise<(Lesson & { conversations: Conversation[] }) | null> {
    return this.prisma.lesson.findFirst({
      where: await this.firstOpenGuestLessonWhere(guestId, courseId),
      orderBy: { order: 'asc' },
      include: { conversations: { orderBy: [{ dialogueOrder: 'asc' }, { order: 'asc' }] } },
    });
  }

  /**
   * Shared where-clause: lessons of the course lacking a completed
   * GuestProgress row for this guestId (GuestProgress carries no FK — the
   * exclusion runs on the opaque lessonId list).
   */
  private async firstOpenGuestLessonWhere(guestId: string, courseId: string) {
    const completed = await this.prisma.guestProgress.findMany({
      where: { guestId, isCompleted: true },
      select: { lessonId: true },
    });
    return {
      courseId,
      id: { notIn: completed.map((row) => row.lessonId) },
    };
  }

  /**
   * Guest course resolution (pinned to the entry level): the HSK 1 course,
   * else the lowest-level course available.
   */
  private async resolveGuestCourseId(): Promise<string | null> {
    const hsk1 = await this.prisma.course.findFirst({
      where: { type: 'HSK', level: 1 },
      select: { id: true },
    });
    if (hsk1) {
      return hsk1.id;
    }

    const fallback = await this.prisma.course.findFirst({
      orderBy: { level: 'asc' },
      select: { id: true },
    });
    return fallback?.id ?? null;
  }

  /** Shared nextLesson payload: shadowing lines + keywords + full vocabulary */
  private async toNextLessonDto(lesson: Lesson & { conversations: Conversation[] }): Promise<NextLessonDto> {
    const [keywords, vocabulary] = await Promise.all([
      this.prisma.vocabulary.findMany({
        where: { lessonId: lesson.id, isKeyword: true },
        take: KEYWORDS_PER_LESSON,
        orderBy: { id: 'asc' },
      }),
      this.prisma.vocabulary.findMany({
        where: { lessonId: lesson.id },
        orderBy: { id: 'asc' },
      }),
    ]);
    return {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      order: lesson.order,
      lines: lesson.conversations.map(toLineDto),
      keywords,
      vocabulary,
    };
  }

  /**
   * Active course resolution (pinned): explicit courseId, else the course
   * owning the most recently created lesson lacking completed progress,
   * falling back to the most recently created course when all are done
   */
  private async resolveActiveCourseId(): Promise<string | null> {
    const latestOpen = await this.prisma.lesson.findFirst({
      where: { userProgress: { none: { isCompleted: true } } },
      orderBy: { createdAt: 'desc' },
      select: { courseId: true },
    });
    if (latestOpen) {
      return latestOpen.courseId;
    }

    const latestCourse = await this.prisma.course.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    });
    return latestCourse?.id ?? null;
  }

  private async findNextLesson(userId: string, courseId: string): Promise<Lesson | null> {
    return this.prisma.lesson.findFirst({
      where: this.firstOpenLessonWhere(userId, courseId),
      orderBy: { order: 'asc' },
      include: { conversations: { orderBy: [{ dialogueOrder: 'asc' }, { order: 'asc' }] } },
    });
  }

  /** Shared where-clause: lessons of the course the user has not completed yet */
  private firstOpenLessonWhere(userId: string, courseId: string) {
    return {
      courseId,
      userProgress: { none: { userId, isCompleted: true } },
    };
  }

  private addDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
  }
}
