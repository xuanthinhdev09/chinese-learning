import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hskApi } from '../../api/hsk-api';
import { useResolveHskLevelId } from '../../hooks/use-resolve-hsk-level-id';
import { useCurrentLesson } from '../../hooks/use-daily-session';
import { useAuthStore } from '../../stores/auth-store';
import { useGuestStore } from '../../stores/guest-store';
import LessonCard, { LessonVisualState } from '../../components/lessons/lesson-card';
import { Progress } from '../../components/ui';

export default function HskDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { levelId, isResolving } = useResolveHskLevelId(id);

  const isAdmin = useAuthStore((s) => s.user?.isAdmin);
  // Guests have no server-side progress, so the roadmap never locks them out.
  const isGuest = useGuestStore((s) => s.isGuest);
  const { data: currentLesson } = useCurrentLesson();

  const { data: hskLevel, isLoading, error } = useQuery({
    queryKey: ['hsk-level', levelId],
    queryFn: () => hskApi.getLevel(levelId!),
    enabled: !!levelId,
  });

  if (isResolving || isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-36 bg-surface border border-border rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl h-40 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !hskLevel) {
    return (
      <div className="bg-destructive-light/60 border border-destructive/20 rounded-2xl p-8 text-center">
        <p className="text-destructive font-medium">{t('hsk.levelLoadError')}</p>
      </div>
    );
  }

  const isSameCourse = currentLesson?.courseId === hskLevel.id;
  const currentOrder = isSameCourse ? currentLesson?.order ?? null : null;
  const totalLessons = hskLevel.lessons.length;
  const completedCount =
    currentOrder !== null
      ? Math.max(0, Math.min(totalLessons, currentOrder - 1))
      : isSameCourse && currentLesson?.lessonId === null
        ? totalLessons
        : 0;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const getLessonState = (order: number): LessonVisualState => {
    if (isSameCourse && currentOrder !== null) {
      if (order < currentOrder) return 'completed';
      if (order === currentOrder) return 'current';
      return isAdmin || isGuest ? 'unlocked' : 'locked';
    }
    if (isSameCourse && currentLesson?.lessonId === null) {
      return 'completed';
    }
    return 'unlocked';
  };

  const targetLesson =
    (isSameCourse && currentLesson?.lessonId
      ? hskLevel.lessons.find((l) => l.id === currentLesson.lessonId)
      : hskLevel.lessons[0]) ?? null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Course Overview Banner */}
      <section className="card p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="badge-primary">HSK {hskLevel.level}</span>
              <span className="text-xs font-semibold text-muted">
                {t('hsk.lessonsDone', { done: completedCount, total: totalLessons })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground chinese-text">
              {hskLevel.name}
            </h1>
            {hskLevel.description && (
              <p className="text-sm sm:text-base text-muted max-w-2xl">{hskLevel.description}</p>
            )}
          </div>

          {targetLesson && (
            <button
              type="button"
              onClick={() => navigate(`/learn/${targetLesson.id}`)}
              className="btn-energy btn-lg shrink-0"
            >
              <span>
                {completedCount > 0
                  ? t('hsk.continueLesson', { order: targetLesson.order })
                  : t('hsk.startLesson', { order: targetLesson.order })}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>

        {totalLessons > 0 && (
          <div className="mt-5 pt-4 border-t border-border/70">
            <div className="flex items-center justify-between text-xs font-semibold text-muted mb-2">
              <span>{t('hsk.courseProgress')}</span>
              <span className="text-primary-dark">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} color="primary" size="md" />
          </div>
        )}
      </section>

      {/* Lessons Roadmap */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">
          {t('hsk.lessons', { count: totalLessons })}
        </h2>

        {totalLessons === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-muted">{t('hsk.noLessons')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {hskLevel.lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                state={getLessonState(lesson.order)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
