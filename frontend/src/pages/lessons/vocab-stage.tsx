import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { vocabularyApi } from '../../api/vocabulary-api';
import { PracticeItem, PracticeRunner } from '../../components/today/practice-runner';
import { MatchingGame } from '../../components/vocabulary/matching-game';

/**
 * Stage 1 của wizard: từ vựng. Ép tuần tự game ghép nghĩa → quiz (quiz chỉ mở
 * sau khi ghép xong toàn bộ từ). Ghép không ghi SM-2; quiz ghi quality qua
 * vocabularyApi (đúng = Good, sai = Again).
 */
export function VocabStage({
  items,
  lessonId,
  onComplete,
}: {
  items: PracticeItem[];
  /** Quiz lấy thêm đáp án nhiễu từ level của bài khi bài quá ít từ */
  lessonId: string;
  onComplete: () => void;
}) {
  const { t } = useTranslation();
  const [step, setStep] = useState<'matching' | 'quiz'>('matching');

  const record = async (item: PracticeItem, quality: number) => {
    await vocabularyApi.recordProgress({ vocabularyId: item.id, quality });
  };

  if (step === 'matching' && items.length > 0) {
    return <MatchingGame key="matching" items={items} onDone={() => setStep('quiz')} />;
  }

  return (
    <PracticeRunner
      key="quiz"
      title={t('learn.vocabQuizTitle')}
      items={items}
      mode="quiz"
      lessonId={lessonId}
      onRate={record}
      onDone={onComplete}
    />
  );
}
