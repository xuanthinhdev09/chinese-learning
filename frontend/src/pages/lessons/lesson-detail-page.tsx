import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { lessonsApi } from '../../api/lessons-api';
import { vocabularyApi } from '../../api/vocabulary-api';
import { useResolveLessonId } from '../../hooks/use-resolve-lesson-id';
import VocabularyList from '../../components/vocabulary/vocabulary-list';

export default function LessonDetailPage() {
  const { t } = useTranslation();
  const { lessonId: lessonIdParam } = useParams<{ lessonId: string }>();
  // Route param may be a lesson order (pretty URL /lessons/2) or the raw id
  const { lessonId, isResolving } = useResolveLessonId(lessonIdParam);

  const { data: lesson, isLoading: lessonLoading, error: lessonError } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => lessonsApi.getLesson(lessonId!),
    enabled: !!lessonId,
  });

  const { data: vocabularies, isLoading: vocabLoading } = useQuery({
    queryKey: ['vocabulary', lessonId],
    queryFn: () => vocabularyApi.getByLesson(lessonId!),
    enabled: !!lessonId,
  });

  if (isResolving || lessonLoading || vocabLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="h-8 bg-background-alt rounded w-1/2 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-background-alt rounded-xl h-48 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (lessonError || !lesson) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-destructive-light border border-destructive/40 rounded-xl p-8 text-center">
          <p className="text-destructive">{t('lesson.loadError')}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center">
              <span className="text-primary-dark font-semibold">{lesson.order}</span>
            </div>
            <span className="text-sm text-muted">{t('lesson.breadcrumb')}</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground chinese-text">{lesson.title}</h1>
          {lesson.description && (
            <p className="mt-2 text-muted">{lesson.description}</p>
          )}
          <div className="mt-4 flex items-center gap-4">
            <span className="text-sm text-muted">
              {t('lesson.wordCount', { count: vocabularies?.length || 0 })}
            </span>
            <Link
              to={`/lessons/${lesson.order}/exercises`}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {t('lesson.practiceExercises')}
            </Link>
          </div>
        </div>

        {/* Vocabulary List */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4">{t('lesson.vocabulary')}</h2>
          <VocabularyList vocabularies={vocabularies || []} loading={vocabLoading} />
        </div>
      </div>
    </>
  );
}
