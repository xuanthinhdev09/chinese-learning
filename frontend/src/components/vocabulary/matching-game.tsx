import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getDisplayMeaning, useContentPreference } from '../../stores/language-preference-store';
import { shuffle } from '../../utils/shuffle';
import { cn } from '../../utils/cn';
import { EmptyStates } from '../common';
import { Button } from '../ui';

type Phase = 'study' | 'playing' | 'done';

/** Thẻ tối thiểu cho game ghép — trùng shape với `PracticeItem` (id/hanzi/pinyin/meaning/english). */
export interface MatchingItem {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  english?: string;
}

interface MatchingGameProps {
  items: MatchingItem[];
  /** Gọi khi ghép xong toàn bộ từ — dùng để chuyển sang bước tiếp theo (quiz). */
  onDone?: () => void;
}

/**
 * Game ghép nghĩa ↔ chữ Hán (nằm trong flow "Bắt đầu học" của wizard bài học):
 * 1. study   — toàn bộ thẻ hiện chữ Hán + pinyin + nghĩa, xếp vị trí ngẫu nhiên để xem qua.
 * 2. playing — mọi thẻ lật thành "?", hiện nghĩa + pinyin của 1 từ để chọn thẻ khớp.
 *    Chọn đúng: xoá thẻ; chọn sai: giữ thẻ, đẩy từ xuống cuối hàng đợi hỏi lại.
 * 3. done    — khớp đúng toàn bộ từ, hiện nút tiếp tục (onDone) / chơi lại.
 */
export function MatchingGame({ items, onDone }: MatchingGameProps) {
  const { t } = useTranslation();
  const preference = useContentPreference();

  // grid: vị trí thẻ (shuffle 1 lần, cố định); queue: thứ tự hỏi (shuffle 1 lần)
  const grid = useMemo(() => shuffle(items), [items]);
  const [queue, setQueue] = useState<MatchingItem[]>(() => shuffle(items));
  const [phase, setPhase] = useState<Phase>('study');
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<{ id: string; ts: number } | null>(null);

  // Reset game khi đổi danh sách từ
  useEffect(() => {
    setQueue(shuffle(items));
    setMatchedIds(new Set());
    setWrong(null);
    setPhase('study');
  }, [items]);

  // Sai: mở thẻ 2s cho người dùng thấy rồi tự đóng lại
  useEffect(() => {
    if (!wrong) return;
    const id = setTimeout(() => setWrong(null), 2000);
    return () => clearTimeout(id);
  }, [wrong]);

  if (items.length === 0) {
    return <EmptyStates.NoVocabulary />;
  }

  const current = queue[0];
  const remaining = queue.length;
  const prompt = current ? buildPrompt(current, preference) : '';

  const handleClickCard = (card: MatchingItem) => {
    // Lock trong lúc đang hiển thị thẻ sai (2s) để không click lộn thẻ khác
    if (phase !== 'playing' || !current || wrong || matchedIds.has(card.id)) return;

    if (card.id === current.id) {
      // Đúng: đánh dấu đã khớp, bỏ từ khỏi hàng đợi
      const nextMatched = new Set(matchedIds);
      nextMatched.add(card.id);
      setMatchedIds(nextMatched);
      setWrong(null);
      const rest = queue.slice(1);
      setQueue(rest);
      if (rest.length === 0) setPhase('done');
    } else {
      // Sai: mở thẻ (đỏ, tự đóng sau 2s), đẩy từ hiện tại xuống cuối hàng đợi
      setWrong({ id: card.id, ts: Date.now() });
      setQueue((q) => [...q.slice(1), q[0]]);
    }
  };

  const handlePlayAgain = () => {
    setQueue(shuffle(items));
    setMatchedIds(new Set());
    setWrong(null);
    setPhase('study');
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      {/* Header theo phase */}
      {phase === 'study' && (
        <div className="mb-6 text-center">
          <p className="text-sm text-muted mb-4">{t('vocabulary.matching.studyHint')}</p>
          <Button onClick={() => setPhase('playing')}>{t('vocabulary.matching.start')}</Button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="mb-6 text-center">
          <p className="text-xs text-muted uppercase tracking-wide mb-1">
            {t('vocabulary.matching.promptLabel')}
          </p>
          <p className="text-2xl font-semibold text-foreground">{prompt}</p>
          <p className="text-sm text-muted mt-2">
            {t('vocabulary.matching.remaining', { count: remaining })}
          </p>
        </div>
      )}

      {phase === 'done' && (
        <div className="mb-6 text-center">
          <p className="text-4xl mb-3">🎉</p>
          <h2 className="text-xl font-bold text-foreground mb-1">
            {t('vocabulary.matching.doneTitle')}
          </h2>
          <p className="text-sm text-muted mb-4">
            {t('vocabulary.matching.doneSubtitle', { count: items.length })}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            {onDone && <Button onClick={onDone}>{t('vocabulary.matching.continue')}</Button>}
            <Button variant="ghost" onClick={handlePlayAgain}>
              {t('vocabulary.matching.playAgain')}
            </Button>
          </div>
        </div>
      )}

      {/* Lưới thẻ */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {grid.map((card) => {
          const matched = matchedIds.has(card.id);
          const isWrong = wrong?.id === card.id;
          // Lật mở khi: đang học, đã ghép đúng, hoặc vừa chọn sai (đóng lại sau 2s)
          const flipped = phase === 'study' || matched || isWrong;

          const ring = matched
            ? 'ring-2 ring-accent bg-accent/5'
            : isWrong
              ? 'ring-2 ring-destructive bg-destructive/5'
              : '';

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleClickCard(card)}
              className={cn(
                'card relative aspect-[3/4]',
                ring,
                !flipped && 'cursor-pointer hover:shadow-lg'
              )}
              style={{ perspective: '1000px' }}
            >
              {/* Lớp lật 3D */}
              <div
                className="absolute inset-0"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  transition: 'transform 300ms ease',
                }}
              >
                {/* Mặt trước — úp "?" */}
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                >
                  <span className="text-3xl font-bold text-muted">?</span>
                </div>
                {/* Mặt sau — chữ Hán + pinyin (+ nghĩa khi đang xem trước) */}
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <div className="flex flex-col items-center justify-center gap-1 px-1">
                    <span className="text-2xl sm:text-3xl font-bold text-foreground chinese-text break-words">
                      {card.hanzi}
                    </span>
                    <span className="text-xs sm:text-sm text-primary font-light break-words">
                      {card.pinyin}
                    </span>
                    {/* Nghĩa chỉ hiện ở phase study — lúc chơi mà hiện thì lộ đáp án của prompt */}
                    {phase === 'study' && (
                      <span className="text-[11px] sm:text-xs text-muted text-center leading-tight line-clamp-3 break-words">
                        {getDisplayMeaning(card.meaning, card.english || '', preference)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Prompt câu hỏi: "nghĩa (pinyin)" — pinyin để phân biệt khi trùng nghĩa. */
function buildPrompt(card: MatchingItem, preference: 'vietnamese' | 'english' | 'both'): string {
  const meaning = getDisplayMeaning(card.meaning, card.english || '', preference);
  return card.pinyin ? `${meaning} (${card.pinyin})` : meaning;
}
