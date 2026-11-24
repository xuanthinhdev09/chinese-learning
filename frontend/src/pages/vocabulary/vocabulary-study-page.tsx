import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useVocabularyStore } from '../../stores/vocabulary-store';
import { useContentPreference } from '../../stores/language-preference-store';
import { useAuthStore } from '../../stores/auth-store';
import { hskApi, LessonSummary } from '../../api/hsk-api';
import { getCurrentLesson, CurrentLesson } from '../../api/daily-session';
import { QuizCard } from '../../components/vocabulary/quiz-card';
import { cn } from '../../utils/cn';

type StudyModeId = 'flashcard' | 'quiz';

export function VocabularyStudyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [expandedLevel, setExpandedLevel] = useState<number | null>(null);
  const [showStart, setShowStart] = useState(true);

  const {
    vocabularies,
    studyMode,
    isLoading,
    error,
    setStudyMode,
    startQuiz,
    startDueQuiz,
    clearError,
  } = useVocabularyStore();

  const preference = useContentPreference();
  const isAdmin = useAuthStore((s) => s.user?.isAdmin);

  const [hskLevels, setHskLevels] = useState<
    Array<{ id: string; level: number; name: string; description: string | null; lessonCount: number }>
  >([]);
  const [lessons, setLessons] = useState<LessonSummary[]>([]);

  useEffect(() => {
    let cancelled = false;
    hskApi
      .getLevels()
      .then((levels) => {
        if (cancelled) return;
        setHskLevels(
          levels.map((hsk) => ({
            id: hsk.id,
            level: hsk.level,
            name: hsk.name,
            description: hsk.description,
            lessonCount: hsk.lessonCount,
          }))
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedLevel == null) {
      setLessons([]);
      return;
    }
    const hsk = hskLevels.find((l) => l.level === selectedLevel);
    if (!hsk) return;
    let cancelled = false;
    hskApi
      .getLevel(hsk.id)
      .then((detail) => {
        if (!cancelled) setLessons(detail.lessons);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedLevel, hskLevels]);

  const hasLessonContent = (hsk: { lessonCount: number }) => hsk.lessonCount > 0;

  const isLessonLocked = (hskId: string, order: number) =>
    !isAdmin &&
    currentLesson?.courseId === hskId &&
    currentLesson.order !== null &&
    order > currentLesson.order;

  const unlockedCapFor = (hskId: string): number | undefined => {
    if (currentLesson?.courseId !== hskId) return undefined;
    return currentLesson.order ?? undefined;
  };

  const userPickedRef = useRef(false);
  const showStartRef = useRef(true);
  const [currentLesson, setCurrentLesson] = useState<CurrentLesson | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCurrentLesson()
      .then((current) => {
        if (!cancelled) setCurrentLesson(current);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (userPickedRef.current || !showStartRef.current || !currentLesson) return;
    if (searchParams.get('level') || searchParams.get('mode')) return;
    if (!currentLesson.courseId || !currentLesson.lessonId) return;
    const course = hskLevels.find((l) => l.id === currentLesson.courseId);
    if (!course) return;
    setSelectedLevel(course.level);
    setSelectedLessonId(currentLesson.lessonId);
  }, [currentLesson, hskLevels, searchParams]);

  const handleStartStudying = (mode: StudyModeId, level: number) => {
    const lessonForLevel = selectedLevel === level ? selectedLessonId : null;

    showStartRef.current = false;
    setSelectedLevel(level);
    setShowStart(false);
    setStudyMode(mode);

    setSearchParams({
      level: level.toString(),
      mode,
      ...(lessonForLevel ? { lesson: lessonForLevel } : {}),
    });
  };

  const handleBackToStart = () => {
    showStartRef.current = true;
    setShowStart(true);
    setSelectedLessonId(null);
    setSearchParams({});
  };

  useEffect(() => {
    const levelParam = searchParams.get('level');
    const modeParam = searchParams.get('mode');
    const lessonParam = searchParams.get('lesson');
    const isDue = searchParams.get('due') === '1';

    if (isDue) {
      setShowStart(false);
      setStudyMode('quiz');
      startDueQuiz(preference);
      return;
    }

    if (levelParam && modeParam) {
      const level = parseInt(levelParam, 10);
      setSelectedLevel(level);
      setSelectedLessonId(lessonParam);
      setShowStart(false);
      setStudyMode('quiz');
      startQuiz(level, preference, lessonParam);
      return;
    }

    setShowStart(true);
    setSelectedLessonId(null);
  }, [searchParams, setStudyMode, startQuiz, startDueQuiz, preference]);

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const selectedHsk = hskLevels.find((l) => l.level === selectedLevel);
  const studiedLesson = lessons.find((l) => l.id === selectedLessonId);
  const isDueReview = searchParams.get('due') === '1';

  const availableHsk = hskLevels.filter(hasLessonContent);
  const emptyHsk = hskLevels.filter((h) => !hasLessonContent(h));

  if (showStart) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
            {t('vocabulary.study.title')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-muted">
            {t('vocabulary.study.subtitle')}
          </p>
        </div>

        {error && (
          <div className="bg-destructive-light/60 border border-destructive/20 rounded-2xl p-4">
            <p className="text-destructive text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Active courses with content */}
        <div className="grid md:grid-cols-2 gap-5">
          {availableHsk.map((hsk) => (
            <div
              key={hsk.level}
              onClick={() => {
                userPickedRef.current = true;
                setSelectedLevel(hsk.level);
                setSelectedLessonId(null);
                setExpandedLevel(hsk.level);
              }}
              className={cn(
                'card p-6 transition-all cursor-pointer hover:shadow-md',
                selectedLevel === hsk.level && 'border-primary ring-2 ring-primary/15'
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl font-extrabold text-foreground chinese-text">
                  {hsk.name}
                </h2>
                <span className="badge-primary">
                  {t('hsk.lessonCount', { count: hsk.lessonCount })}
                </span>
              </div>

              {hsk.description && (
                <p className="text-sm text-muted mb-5">{hsk.description}</p>
              )}

              {/* Lesson picker toggle */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  userPickedRef.current = true;
                  if (selectedLevel !== hsk.level) {
                    setSelectedLevel(hsk.level);
                    setSelectedLessonId(null);
                  }
                  setExpandedLevel(expandedLevel === hsk.level ? null : hsk.level);
                }}
                className="mb-4 w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-dashed border-border text-sm font-medium text-foreground hover:border-primary/60 hover:bg-primary-subtle/50 transition-colors"
              >
                <span>{t('vocabulary.study.pickLessonToggle')}</span>
                <span className={cn('transition-transform text-muted', expandedLevel === hsk.level && 'rotate-180')}>
                  ▾
                </span>
              </button>

              {expandedLevel === hsk.level && (
                <div className="mb-5 pb-5 border-b border-border/80">
                  <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2.5">
                    {t('vocabulary.study.scopeLabel')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLessonId(null);
                      }}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
                        selectedLessonId === null
                          ? 'bg-primary border-primary text-white'
                          : 'border-border bg-surface text-foreground hover:border-primary/50'
                      )}
                    >
                      {t('vocabulary.study.allWords')}
                    </button>
                    {lessons.map((lesson) => {
                      const locked = isLessonLocked(hsk.id, lesson.order);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          disabled={locked}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLessonId(lesson.id);
                          }}
                          title={locked ? t('vocabulary.study.lessonLocked') : lesson.title}
                          className={cn(
                            'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
                            selectedLessonId === lesson.id
                              ? 'bg-primary border-primary text-white'
                              : locked
                                ? 'border-border/60 bg-background-alt/50 text-muted/55 cursor-not-allowed'
                                : 'border-border bg-surface text-foreground hover:border-primary/50'
                          )}
                        >
                          {locked && '🔒 '}
                          {t('vocabulary.study.lessonChip', { order: lesson.order, count: lesson.vocabularyCount })}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs text-muted">
                    {selectedLessonId
                      ? (studiedLesson
                          ? t('vocabulary.study.scopeSelected', { order: studiedLesson.order })
                          : t('vocabulary.study.scopeSelectedUnknown'))
                      : unlockedCapFor(hsk.id) !== undefined
                        ? t('vocabulary.study.scopeUnlockedRange', { order: currentLesson?.order })
                        : t('vocabulary.study.scopeAllSelected')}
                  </p>
                </div>
              )}

              {expandedLevel !== hsk.level && selectedLevel === hsk.level && (
                <p className="mb-5 pb-4 border-b border-border/80 text-xs sm:text-sm font-semibold text-primary-dark">
                  {selectedLessonId
                    ? (studiedLesson
                        ? t('vocabulary.study.summaryLesson', { order: studiedLesson.order, title: studiedLesson.title })
                        : t('vocabulary.study.scopeSelectedUnknown'))
                    : unlockedCapFor(hsk.id) !== undefined
                      ? t('vocabulary.study.summaryAllUnlocked', { order: currentLesson?.order })
                      : t('vocabulary.study.summaryAll')}
                </p>
              )}

              {/* Full-width primary start quiz CTA */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartStudying('quiz', hsk.level);
                }}
                disabled={isLoading}
                className="btn-primary btn-lg w-full"
              >
                <span aria-hidden="true">🎯</span>
                <span>{t('vocabulary.modes.quiz')}</span>
              </button>
            </div>
          ))}
        </div>

        {/* Coming-soon levels shown compactly */}
        {emptyHsk.length > 0 && (
          <div className="pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted mb-3">
              {t('hsk.comingSoonSection')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {emptyHsk.map((hsk) => (
                <div
                  key={hsk.level}
                  className="rounded-xl border border-border/70 bg-background-alt/60 p-3.5 opacity-65"
                >
                  <p className="font-bold text-sm text-foreground chinese-text">{hsk.name}</p>
                  <p className="text-xs text-muted mt-0.5">{t('hsk.noContent')}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active quiz session screen
  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between gap-3 mb-5 max-w-lg mx-auto">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-primary-dark">
            {isDueReview ? t('vocabulary.study.dueScope') : selectedHsk?.name}
          </p>
          <h1 className="text-lg sm:text-xl font-extrabold text-foreground truncate">
            {isDueReview
              ? t('vocabulary.study.dueTitle', { count: vocabularies.length })
              : selectedLessonId
                ? (studiedLesson?.title ?? t('vocabulary.study.lessonFallback'))
                : t('vocabulary.study.allVocabTitle', { count: vocabularies.length })}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleBackToStart}
          className="btn-ghost btn-sm border border-border shrink-0"
        >
          {t('vocabulary.study.changeLesson')}
        </button>
      </div>

      {error && (
        <div className="max-w-lg mx-auto mb-5 bg-destructive-light/60 border border-destructive/20 rounded-2xl p-4">
          <p className="text-destructive text-sm font-medium">{error}</p>
          <button
            type="button"
            onClick={clearError}
            className="mt-2 text-xs font-bold underline text-destructive"
          >
            {t('vocabulary.study.dismiss')}
          </button>
        </div>
      )}

      {isLoading && (
        <div className="text-center py-12">
          <p className="text-muted font-medium">{t('vocabulary.study.loading')}</p>
        </div>
      )}

      {!isLoading && studyMode === 'quiz' && <QuizCard />}
    </div>
  );
}
