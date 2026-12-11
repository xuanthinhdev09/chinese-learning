import { useTranslation } from 'react-i18next';
import { ExerciseRendererProps, payloadExamples } from './exercise-types';
import { isItemCorrect } from './exercise-types';
import { ExerciseImageSlot } from './exercise-image-slot';
import { AnswerMark, LetterButton, SentenceText } from './exercise-bits';

/**
 * √/X exercises: 听力第一部分 (listen + picture per item) and
 * 阅读第三部分 (sentence + judge sentence). Fields are optional per variant.
 */
export function TfJudgeBody({ payload, images, answers, onAnswer, checked }: ExerciseRendererProps) {
  const { t } = useTranslation();
  const examples = payloadExamples(payload);
  return (
    <div className="space-y-4">
      {examples.length > 0 && (
        <div className="space-y-3 rounded-xl border border-dashed border-border bg-background-alt p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {t('exercises.example')}
          </p>
          {examples.map((ex, i) => (
            <div key={i} className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background-alt text-sm font-semibold text-muted">
                  例
                </span>
                {ex.imageRef && images[ex.imageRef] && (
                  <ExerciseImageSlot image={images[ex.imageRef]} compact />
                )}
                {ex.answer && (
                  <span className="flex min-w-9 items-center justify-center rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm font-medium text-muted">
                    {ex.answer}
                  </span>
                )}
              </div>
              <div className="min-w-0 sm:flex-1">
                <SentenceText hanzi={ex.hanzi} pinyin={ex.pinyin} vi={ex.vi} en={ex.en} />
                {ex.judgeHanzi && (
                  <div className="mt-1">
                    <p className="chinese-text text-base font-medium text-foreground">
                      * {ex.judgeHanzi}
                    </p>
                    {ex.judgePinyin && (
                      <p className="text-[11px] italic text-primary-dark">* {ex.judgePinyin}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {payload.items.map((item) => {
        const chosen = answers[item.label];
        const correct = checked && isItemCorrect(item, chosen);
        return (
          <div
            key={item.label}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background-alt text-sm font-semibold text-muted">
              {item.label}
            </span>
            {item.imageRef && images[item.imageRef] && (
              <ExerciseImageSlot image={images[item.imageRef]} compact />
            )}
            <div className="min-w-0 flex-1">
              <SentenceText hanzi={item.hanzi} pinyin={item.pinyin} vi={item.vi} en={item.en} />
              {item.judgeHanzi && (
                <div className="mt-1">
                  <p className="chinese-text text-base font-medium text-foreground">
                    * {item.judgeHanzi}
                  </p>
                  {item.judgePinyin && (
                    <p className="text-[11px] italic text-primary-dark">* {item.judgePinyin}</p>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              {['√', 'X'].map((value) => (
                <LetterButton
                  key={value}
                  value={value}
                  selected={chosen === value}
                  correct={checked && chosen === value && item.answer === value}
                  wrong={checked && chosen === value && item.answer !== value}
                  onClick={() => onAnswer(item.label, value)}
                />
              ))}
            </div>
            {checked && item.answer !== undefined && (
              <span className="flex items-center">
                <AnswerMark correct={correct} />
                <span className="chinese-text ml-1 text-sm text-muted">= {String(item.answer)}</span>
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
