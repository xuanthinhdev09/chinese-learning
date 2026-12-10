import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hskApi } from '../../api/hsk-api';
import { useCurrentLesson } from '../../hooks/use-daily-session';
import HskCard from '../../components/hsk/hsk-card';
import { BookshelfEmblem } from '../../components/common/study-room-scene';

export default function HskListPage() {
  const { t } = useTranslation();
  const { data: hskLevels, isLoading, error } = useQuery({
    queryKey: ['hsk-levels'],
    queryFn: () => hskApi.getLevels(),
  });
  const { data: currentLesson } = useCurrentLesson();

  const availableLevels = (hskLevels ?? []).filter((h) => h.lessonCount > 0);
  const comingSoonLevels = (hskLevels ?? []).filter((h) => h.lessonCount === 0);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center gap-3.5">
        <BookshelfEmblem />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
            {t('hsk.title')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-muted">{t('hsk.subtitle')}</p>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl h-48 animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-destructive-light/60 border border-destructive/20 rounded-2xl p-8 text-center">
          <p className="text-destructive font-medium">{t('hsk.loadError')}</p>
        </div>
      )}

      {hskLevels && availableLevels.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            {t('hsk.availableSection')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {availableLevels.map((hsk) => {
              const isCurrent = currentLesson?.courseId === hsk.id;
              const doneLessons =
                isCurrent && currentLesson?.order != null
                  ? Math.max(0, Math.min(hsk.lessonCount, currentLesson.order - 1))
                  : undefined;
              const progress =
                doneLessons !== undefined && hsk.lessonCount > 0
                  ? Math.round((doneLessons / hsk.lessonCount) * 100)
                  : 0;
              return (
                <HskCard
                  key={hsk.id}
                  hsk={hsk}
                  isCurrent={isCurrent}
                  doneLessons={doneLessons}
                  progress={progress}
                />
              );
            })}
          </div>
        </section>
      )}

      {hskLevels && comingSoonLevels.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            {t('hsk.comingSoonSection')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {comingSoonLevels.map((hsk) => (
              <HskCard key={hsk.id} hsk={hsk} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
