import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  LessonExercise,
  LessonExerciseImage,
  SECTION_ORDER,
  exercisesApi,
} from '../../api/exercises-api';
import { ExerciseCard, GRADABLE_TYPES } from '../../components/exercises/exercise-card';
import { AudioPlayerProvider } from '../../components/exercises/audio-player-context';
import {
  ExerciseAudioPlayer,
  StickyAudioBar,
} from '../../components/exercises/exercise-audio-player';
import { AnswersMap, CheckedMap } from '../../components/exercises/exercise-types';
import { isExercisesStageComplete } from './completion-detection';
import {
  ImageSlotSelectionContext,
  ImageSlotSelection,
} from '../../components/exercises/image-slot-selection-context';
import { cn } from '../../utils/cn';

interface AudioGroup {
  audio: string | null;
  exercises: LessonExercise[];
}

type UploadRegistry = Map<string, (file: File) => void>;

const SECTION_I18N_KEYS: Record<string, string> = {
  听力: 'exercises.section.listen',
  阅读: 'exercises.section.read',
  语音: 'exercises.section.phonetics',
  汉字: 'exercises.section.hanzi',
};

function groupAdjacentByAudio(exercises: LessonExercise[]): AudioGroup[] {
  const groups: AudioGroup[] = [];
  for (const ex of exercises) {
    const audio = ex.payload.audioFile ?? null;
    const last = groups[groups.length - 1];
    if (last && last.audio === audio) {
      last.exercises.push(ex);
    } else {
      groups.push({ audio, exercises: [ex] });
    }
  }
  return groups;
}

/**
 * Stage 3 of the lesson wizard: exercises with overall completion progress bar
 * and skill filter tabs to avoid cognitive overload.
 */
export function ExercisesStage({
  lessonId,
  onComplete,
}: {
  lessonId: string;
  onComplete: () => void;
}) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [checkedMap, setCheckedMap] = useState<CheckedMap>({});
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('all');
  const uploadRegistry = useRef<UploadRegistry>(new Map());

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (!selectedImageId) return;
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith('image/'),
      );
      const file = item?.getAsFile();
      if (!file) return;
      uploadRegistry.current.get(selectedImageId)?.(file);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [selectedImageId]);

  const registerUpload = useCallback(
    (id: string, upload: ((file: File) => void) | null) => {
      if (upload) uploadRegistry.current.set(id, upload);
      else uploadRegistry.current.delete(id);
    },
    [],
  );

  const selection = useMemo<ImageSlotSelection>(
    () => ({
      selectedId: selectedImageId,
      onSelect: (id) => setSelectedImageId((prev) => (prev === id ? null : id)),
      registerUpload,
    }),
    [selectedImageId, registerUpload],
  );

  const { data, isLoading, error } = useQuery({
    queryKey: ['lesson-exercises', lessonId],
    queryFn: () => exercisesApi.getLessonExercises(lessonId),
    enabled: !!lessonId,
  });

  const images = useMemo(() => {
    const map: Record<string, LessonExerciseImage> = {};
    (data?.images ?? []).forEach((im) => {
      map[im.ref] = im;
    });
    return map;
  }, [data]);

  const grouped = useMemo(() => {
    const bySection = new Map<string, LessonExercise[]>();
    (data?.exercises ?? []).forEach((ex) => {
      const list = bySection.get(ex.section) ?? [];
      list.push(ex);
      bySection.set(ex.section, list);
    });
    return SECTION_ORDER.filter((s) => bySection.has(s)).map((s) => ({
      section: s,
      groups: groupAdjacentByAudio(bySection.get(s)!),
    }));
  }, [data]);

  const checkable = useMemo(
    () => (data?.exercises ?? []).filter((e) => GRADABLE_TYPES.has(e.typeCode)),
    [data],
  );
  const viewOnly = useMemo(
    () => (data?.exercises ?? []).filter((e) => !GRADABLE_TYPES.has(e.typeCode)),
    [data],
  );

  const checkedCount = checkable.filter((e) => checkedMap[e.id]).length;
  const checkableTotal = checkable.length;

  const complete = useMemo(
    () =>
      isExercisesStageComplete({
        checkableCheckedCount: checkedCount,
        checkableTotal,
        viewOnlySeenCount: viewOnly.length,
        viewOnlyTotal: viewOnly.length,
      }),
    [checkedCount, checkableTotal, viewOnly.length],
  );

  const firedRef = useRef(false);
  useEffect(() => {
    if (complete && data && !firedRef.current) {
      firedRef.current = true;
      onComplete();
    }
  }, [complete, data, onComplete]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-surface border border-border" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-destructive/20 bg-destructive-light/60 p-8 text-center">
          <p className="text-destructive font-medium">{t('exercises.loadError')}</p>
        </div>
      </div>
    );
  }

  const onAnswer = (exerciseId: string, itemKey: string, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [exerciseId]: { ...(prev[exerciseId] ?? {}), [itemKey]: value },
    }));
  };

  const renderCard = (ex: LessonExercise, hideAudio = false, nested = false) => (
    <ExerciseCard
      key={ex.id}
      exercise={ex}
      images={images}
      answers={answers}
      checkedMap={checkedMap}
      onAnswer={onAnswer}
      onCheck={(id) => setCheckedMap((prev) => ({ ...prev, [id]: true }))}
      onReset={(id) => {
        setCheckedMap((prev) => ({ ...prev, [id]: false }));
        setAnswers((prev) => ({ ...prev, [id]: {} }));
      }}
      hideAudio={hideAudio}
      nested={nested}
    />
  );

  const visibleSections =
    activeSection === 'all'
      ? grouped
      : grouped.filter((g) => g.section === activeSection);

  const progressPct =
    checkableTotal > 0 ? Math.round((checkedCount / checkableTotal) * 100) : 100;

  return (
    <AudioPlayerProvider>
      <ImageSlotSelectionContext.Provider value={selection}>
        <div className="mx-auto max-w-3xl space-y-6 pb-28">
          {/* Progress + Skill Filter Bar */}
          <div className="card p-4 sm:p-5 space-y-4">
            {checkableTotal > 0 && (
              <div>
                <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                  <span className="font-semibold text-foreground">
                    {t('exercises.checkedProgress', { done: checkedCount, total: checkableTotal })}
                  </span>
                  <span className="font-bold text-primary-dark">{progressPct}%</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-value bg-primary"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {grouped.length > 1 && (
              <div className="flex flex-wrap gap-1.5" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'all'}
                  onClick={() => setActiveSection('all')}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-bold transition-all',
                    activeSection === 'all'
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-background-alt text-muted hover:text-foreground'
                  )}
                >
                  {t('exercises.allSections')}
                </button>
                {grouped.map(({ section }) => {
                  const key = SECTION_I18N_KEYS[section];
                  const isSelected = activeSection === section;
                  return (
                    <button
                      key={section}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveSection(section)}
                      className={cn(
                        'rounded-full px-3.5 py-1.5 text-xs font-bold transition-all',
                        isSelected
                          ? 'bg-primary text-white shadow-sm'
                          : 'bg-background-alt text-muted hover:text-foreground'
                      )}
                    >
                      {key ? t(key) : section}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {visibleSections.map(({ section, groups }) => {
            const labelKey = SECTION_I18N_KEYS[section];
            return (
              <section key={section} className="space-y-3">
                <div className="flex items-center gap-2">
                  <h2 className="chinese-text text-lg font-bold text-foreground">{section}</h2>
                  {labelKey && (
                    <span className="badge-primary">{t(labelKey)}</span>
                  )}
                </div>
                {groups.map((group) =>
                  group.audio && group.exercises.length > 1 ? (
                    <div
                      key={group.exercises[0].id}
                      className="space-y-3 rounded-2xl border-2 border-primary/25 bg-primary-subtle/70 p-3.5"
                    >
                      <ExerciseAudioPlayer filename={group.audio} />
                      {group.exercises.map((ex) => renderCard(ex, true, true))}
                    </div>
                  ) : (
                    group.exercises.map((ex) => renderCard(ex))
                  ),
                )}
              </section>
            );
          })}
        </div>
        <StickyAudioBar />
      </ImageSlotSelectionContext.Provider>
    </AudioPlayerProvider>
  );
}
