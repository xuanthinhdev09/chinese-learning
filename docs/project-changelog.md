# Changelog

Ghi nhận các thay đổi đáng kể của dự án. Mục mới nhất ở trên cùng.

## 2026-10-29 — Flashcard → game ghép nghĩa trong flow "Bắt đầu học"

Bỏ flashcard lật thẻ (lật + chấm Again/Hard/Good/Easy), thay bằng game ghép nghĩa ↔ chữ Hán trong wizard bài học (stage từ vựng):

- **Game mới** `components/vocabulary/matching-game.tsx` 3 phase: `study` (lưới thẻ chữ Hán + pinyin + nghĩa theo ngôn ngữ nội dung, xếp ngẫu nhiên để xem qua; nghĩa ẩn khi sang `playing` để không lộ đáp án) → `playing` (mọi thẻ lật thành `?`, hiện `nghĩa (pinyin)` để chọn thẻ khớp) → `done`.
- **Nằm trong flow học**: `vocab-stage.tsx` chạy ghép → quiz. Ghép không ghi SM-2; quiz ghi SM-2 như cũ.
- **Luật chơi**: chọn đúng → xoá thẻ; chọn sai → không lộ đáp án, thẻ giữ `?` + nháy đỏ, từ đó đẩy xuống cuối hàng đợi hỏi lại cho tới khi hết từ.
- **Trang Học từ vựng** (`/vocabulary/study`) giờ chỉ còn mode quiz. **Ôn từ đến hạn** chạy quiz trên từ due (quiz ghi SM-2 → từ due được cập nhật lịch ôn thật, thay cho flashcard cũ).
- `utils/shuffle.ts` (Fisher–Yates) — xáo vị trí thẻ + thứ tự hỏi ngẫu nhiên.
- Xoá `flashcard-card.tsx` + dọn action chết trong `vocabulary-store.ts` (`flipCard`, `rateCard`, `nextCard`, `previousCard`, `loadByHSKLevel`, `loadDueVocabularies`, `isFlipped`, `isSavingProgress`, `clearProgressError`).
- i18n vi/en: nhóm `vocabulary.matching.*` (+ `continue`).

**Verify:** `tsc --noEmit` + `npm run build` sạch; i18n JSON valid. Chưa test tay trên UI.

## 2026-10-10 — Sửa giọng TTS hội thoại khớp giới tính nhân vật

Giọng nam/nữ đang bị gán **cơ học xen kẽ A/B theo vị trí dòng**, không theo giới tính thật → dòng người vợ/mẹ đọc bằng giọng nam (vd bài 3 "这是我和我丈夫的…").

- **Voice map** (`tts-voice-map.ts`): C đổi `YunxiaNeural` (trẻ con) → `YunjianNeural` (nam lớn tuổi). A/B/D giữ nguyên = nữ trẻ / nam trẻ / nữ lớn tuổi.
- **Data**: gán lại `speaker` cho **39 dòng / 11 bài** theo giới tính từ xưng hô (`anh/chị/cô/em/ông`, `我丈夫/我妻子`). Các đoạn trung tính (`bạn/mình`) giữ nguyên A/B.
- **Áp dụng**: dev DB + prod DB (qua SSH tunnel 5434), mỗi bên 39 row. Source JSON `extracted/import/hsk2-textbook-v2-fixed.json` + 15 file `lesson-NN.import.json` cũng sửa để re-import không revert.
- SQL lưu tại `backend/prisma/scripts/fix-dialogue-speakers.sql` (idempotent, khóa theo lesson.order + dialogueOrder + order).

**Verify:** chưa chạy test (node_modules bị chặn trong môi trường); thay đổi chỉ là string literal + 1 assertion spec. Chưa test nghe tay.

**⚠️ Cần làm tiếp:** restart backend dev / redeploy prod (`docker compose -f docker/docker-compose.prod.yml up -d --build`) để nhận giọng C mới. Fix giới tính (A/B/D) đã live ngay; riêng vai "ông" (bài 11) + đồng nghiệp 3 người (bài 15) vẫn đọc giọng trẻ con tới khi redeploy.

## 2026-09-30 — Flashcard ẩn pinyin mặt trước + quiz "cho nghĩa → chọn chữ Hán"

- `PracticeRunner` (Today + lesson wizard) flashcard: mặt trước chỉ chữ Hán; pinyin + nghĩa hiện sau "Xem nghĩa".
- Quiz đổi ở cả 3 chỗ (Today `keyword-quiz`, lesson `vocab-stage`, trang Học từ vựng `QuizCard`): đề = nghĩa (vi/en theo content preference), chọn 1 trong 4 chữ Hán. Trước khi chọn ẩn chữ Hán/phồn thể/pinyin/nút loa; sau khi chọn hiện chữ + pinyin, không tự phát âm. Chấm theo id; SM-2 không đổi.
- Util dùng chung `utils/build-hanzi-choice-quiz-options.ts`: loại đáp án nhiễu trùng nghĩa (vd 你/您) và trùng chữ Hán. Xóa code tạo đáp án trùng lặp trong `QuizCard`.
- Luôn đủ 4 đáp án: pool = cả bài (Today truyền `nextLesson.vocabulary`); vẫn thiếu → lấy từ vựng level (hook `use-hanzi-quiz-distractor-pool.ts` / `startQuiz`), lỗi thì degrade.
- i18n vi/en: "chọn nghĩa" → "chọn chữ Hán"; `vocabulary.quiz.wrong` đổi param `answer` → `hanzi`.

**Verify:** `tsc` + `npm run build` sạch; util test ngẫu nhiên 2.200+ lượt pass (script tạm). Chưa test tay trên UI.

## 2026-09-29 — English cho phần hội thoại/listening (课文)

- `Conversation` thêm cột `english` (migration `20260929170500_add_conversation_english`); wire qua DTO import + mapper + `DialogueLineDto`/`toLineDto`.
- Dịch **245 dòng hội thoại** (230 trong JSON nguồn + 16 dòng DB-only) `vi → en` (tự dịch — tránh quota Gemini).
- `lyrics-panel.tsx` hiển thị nghĩa theo ngôn ngữ UI (`getDisplayMeaning`); label toggle đổi "Nghĩa Việt" → "Nghĩa"/"Meaning".

**Verify:** backend 105/105 tests pass; `tsc` frontend + backend sạch; DB 245/245 conversations có `english`.

## 2026-09-29 — Bỏ ngôn ngữ zh + bổ sung English cho nội dung (từ vựng + bài tập)

Giao diện còn `vi` + `en` (bỏ `zh`); nội dung học thêm nghĩa English song song nghĩa Việt.

**Code (đã xong, verify):**
- i18n UI bỏ `zh` (`i18n/index.ts`, xóa `zh.json`, bỏ nhánh `startsWith('zh')` trong `exercise-card.tsx`). Người dùng đang lưu `zh` cũ tự rơi về `vi`.
- `Vocabulary` thêm cột `meaningEn` (migration `20260929093000_add_vocabulary_meaning_en`); mapper import v2 map `english → meaningEn` (update conditional — không null nghĩa khi JSON thiếu `english`).
- Frontend bỏ `parseMeaning` sai (trước đây split `|`); `processVocabulary` dùng `meaningEn` cho english, `meaning` cho vietnamese.
- Bài tập: thêm field `en` song song `vi` trong payload JSON; `SentenceText` render gloss theo `language-preference` (vi/en/both); `DRILL_TYPE_LABELS` hardcode → i18n `exercises.drill.*`.

**Verify:** backend 105/105 tests pass; `tsc` frontend + backend sạch; i18n JSON valid.

**Dữ liệu (đã sync 29/09):**
- Migration `add_vocabulary_meaning_en` đã áp dụng.
- Từ vựng: dịch 156 từ (`vi → en`), sync vào DB (`meaningEn` + nghĩa Việt đã sửa) — 156 updated, 0 missing.
- Bài tập: 867 gloss dịch (138 Gemini + 729 tự dịch — hết quota Gemini), re-import 15 bài (171 exercise, 0 removed). `en` chảy vào DB qua cột payload Json.

## 2026-09-26 — Sync exercise L3-15 + media lên prod

Prod trước chỉ có L1+L2 (24 exercise). Sync toàn bộ bài tập còn lại lên prod bằng importer workbook-v3 chạy local trỏ vào prod DB qua SSH tunnel (port 5434 — 5433 bị Docker Desktop/vlaz chiếm) + scp file media.

- **DB prod**: 171 exercise (đủ 15/15 bài; L1-6 = 12 đề, L7-15 = 11 đề), 361 row `exercise_images` — parity với local (171/361).
- **Media prod**: audio đủ 30 file (`01-1` → `15-2`, trước chỉ 4), ảnh thêm `lesson-03/` (26 ảnh).
- **Ảnh L4-15 chưa có** (chưa upload/crop) — hiển thị slot "pending upload" theo thiết kế, user tự upload qua UI sau.
- **Không clean** 2 row `exercisesCompletedAt` dơ của L3/L4 (user chốt bỏ qua).
- Không thay đổi code — chỉ sync dữ liệu.

## 2026-09-26 — Gamification hành vi: 3 đòn bẩy (soft default, khen chuỗi, streak freeze)

Tăng động lực học theo tâm lý học hành vi (đánh giá flow 7.5 → 8.5–9):

- **Soft default thay khóa cứng** — stepper 3 stage vẫn bấm tự do, nhưng bước chưa xong đầu tiên (thứ tự từ vựng → luyện nghe → bài tập) được gợi ý mờ bằng badge "Nên làm" + ring nhẹ (`StageStepper.recommendedIndex`, `learn.recommended`). Giữ autonomy, lấy lại scaffolding cho người mới.
- **Khen chuỗi đúng (variable reward)** — quiz từ vựng đếm chuỗi trả lời đúng liên tiếp; đạt mốc 3/5/10/20 hiện khen ngắn (`today.practice.praise3/5/10/20`), trả lời sai reset chuỗi. Áp chung cho cả quiz trong wizard lẫn ôn tập.
- **Streak freeze 1 ngày** — `spaced-repetition.calculateStreak`: 1 ngày lỡ giữa 2 ngày hoạt động được "đóng băng" (không reset streak); 2 ngày lỡ liên tiếp mới gãy. Ngày hôm nay luôn là "đang chờ". Giảm what-the-hell effect, giữ loss aversion mà không phạt quá nặng.

**Verify:** backend 105/105 tests pass; `tsc` frontend + backend sạch; i18n en khớp vi.

## 2026-09-25 — Luồng học thống nhất 3 giai đoạn (unified lesson wizard)

Thay luồng cũ `/today` (1 nút hoàn thành bài) bằng wizard 1 route với 3 stage bắt buộc theo thứ tự **vocab → dialogue → exercises**, mỗi stage tự nhận biết hoàn thành.

**Backend:**

- `UserProgress` thêm 3 cột nullable `vocabCompletedAt` / `dialogueCompletedAt` / `exercisesCompletedAt`; `isCompleted` set true khi đủ 3 flag (upsert per-activity, ghi đè timestamp nếu gọi lại). Migration `20260925042159_add_activity_completion` (chỉ `ADD COLUMN`, không backfill — row cũ giữ `isCompleted=true` với 3 flag null, UI coi như đã xong)
- Endpoint mới: `POST /daily-session/activity-complete` (body `{ lessonId, activity }`, `activity ∈ vocab|dialogue|exercises`) và `GET /daily-session/lesson-status?lessonId=` — khôi phục checkmark per-stage khi reload; cả 2 trả `LessonProgressDto`
- Admin check tách ra `backend/src/common/admin.ts` (`isAdminEmail`, env `ADMIN_EMAILS`) — source-of-truth duy nhất, wired through auth/users/vocabulary

**Frontend:**

- Route `/learn/:lessonId` — `lesson-learn-page.tsx`: stepper chọn tự do 3 stage (26/09 — bỏ khóa tuần tự), đủ 3 → banner hoàn thành + nút bài kế (`/daily-session/current-lesson`). Seed checkmark + nhảy tới stage chưa xong từ `GET /lesson-status`
- **Học lại bài cũ (26/09)** — banner hoàn thành thêm nút "Học lại" (`learn.reStudy`): tắt banner, vào lại 3 stage để ôn lại bài đã xong (flag server vẫn sticky, không reset tiến độ)
- Stage vocab (`vocab-stage.tsx`): flashcard bắt buộc chạy hết → quiz
- Stage dialogue: chỉ pass shadowing ("trôi") mới mark complete; chưa trôi vẫn ghi SRS để ôn lại nhưng không mở khóa
- Stage exercises (`exercises-stage.tsx`): câu checkable phải check hết, view-only (drill / stroke order) tính done khi render; rule tách thành pure helper `completion-detection.ts` (`isExercisesStageComplete`)
- Homepage = điểm vào duy nhất: hero "bắt đầu học" → dẫn thẳng `/hsk` (router học tự chọn) + mục ôn tập → `/vocabulary/review` (26/09 — bỏ chooser khuyến nghị/tự chọn vì 2 luồng cùng nội dung)
- **Bỏ 3 nút nav** ở header + mobile menu (Hôm nay / Trình độ HSK / Từ Vựng); header chỉ còn logo, language toggle, avatar dropdown; mobile menu chỉ còn hồ sơ + language toggle
- Legacy: `/lessons/:order` và `/lessons/:order/exercises` → redirect `/learn/:id` (`legacy-lesson-redirect.tsx`); `/today` giữ nhưng ẩn khỏi nav; root `/` → `/dashboard`
- Hook mới `use-resolve-hsk-level-id.ts` — `/hsk/:id` nhận số level hoặc CUID
- `lesson-detail-page.tsx` / `lesson-exercises-page.tsx` thành **orphaned** (không còn route, chưa xóa)

**Verify:** 105/105 backend tests pass; `tsc` + `npm run build` frontend pass.

## 2026-09-22 — Deploy: L2 live, mobile exercise UI, exercise media bền vững

- **Prod có L2**: sync DB (`exercises` + `exercise_images` 24 rows / 52 ảnh, pg_dump từ dev + remap lesson CUID dev→prod vì 2 DB seed riêng biệt) và file (52 ảnh + 4 audio `NN-1/2.mp3` — audio L2 02-1/02-2 mới). Prod: 24 exercises, 56 media files.
- **Exercise media không còn mất khi rebuild**: named volumes `exercise_images` / `exercise_audio` trong `docker-compose.prod.yml` (pattern `tts_cache`), Dockerfile pre-create dir own nodejs. Trước đây storage nằm trong container fs → `--build backend` là mất.
- **Frontend**: lesson URLs dùng order (`/lessons/2/exercises`) — `useResolveLessonId` vẫn nhận CUID cũ; `PicturePoolBody` mobile xếp chồng (câu trên, nút A-F 1 hàng dàn đều dưới), sm+ giữ inline. Fix UI 第16-20题 (看图片,选句子内容一致的图片) màn hình nhỏ.
- Tool: `backend/validate-lesson-json.ts` — validate workbook-json v3 độc lập (`npx tsx validate-lesson-json.ts <file>`).

## 2026-09-21 (tối) — Fix UI bài tập theo feedback L1

- Render block Ví dụ (payload.example) — `TfJudgeBody` (1-5, 26-30) + `PicturePoolBody`/`TextOptionsBody` (6-10, 16-20, 31-35); ảnh/đáp án ví dụ bị gạch đỏ + disable nút tương ứng (không áp cho per-item options 11-15 vì A/B/C lặp theo câu)
- Nội dung câu chỉ còn hán tự + pinyin (bỏ dòng tiếng Việt; `vi` vẫn giữ trong DB/JSON); thêm pinyin còn thiếu (example 11-15/31-35, 26-30 items + judgePinyin)
- Hướng dẫn phần chuyển hybrid i18n: hán tự từ DB, dòng dịch theo `exercises.instr.<typeCode>` (vi/en, zh ẩn); nhãn section i18n (`exercises.section.*`)
- Nút đáp án 11-15: pinyin trên chữ hán (grid 2 cột, A chung hàng chữ hán), flex-1 đều nhau
- 按偏旁归类 (1-2): redesign kho chữ chung + nhóm đang chọn; bấm chữ trong nhóm trả về kho; hint i18n
- Nav: thêm mục "Trình độ HSK" vào header desktop + mobile menu
- Data lesson-01: `example.answer` cho 6-10/16-20 (D, đối chiếu scan p08/p10), re-import qua CLI trong container

## 2026-09-21 — Bài tập Sách bài tập: pipeline v3 + UI làm bài tập

Nạp đề bài tập thật từ sách bài tập HSK2 (169 trang scan) vào DB và xây UI luyện bài tập trong app. Ảnh scan không crop tự động — user upload ảnh qua UI tại chỗ.

**Database (Prisma):**

- Model `Exercise` (lessonId, order, section 听力/阅读/语音/汉字, typeCode, instructionHanzi/Vi, payload Json) + `ExerciseImage` (filePath unique per lesson, exerciseId optional cho pool ảnh, cropBox nullable — bỏ không dùng)
- Migrations: `20260921042527_add_workbook_exercise_tables`, `20260921160000_add_exercise_image_file_path_unique`

**Backend `backend/src/exercises/` (ExercisesModule):**

- Endpoints: `GET /exercises/lesson/:lessonId`, `GET|POST /exercises/images/:imageId/file` (upload 5MB, khớp mime↔ext), `GET /exercises/audio/:filename`
- JWT guard toàn bộ — nội dung sách bản quyền BLCUP, **không serve public**; `@SkipThrottle` class-level (1 bài tải ~27 ảnh) nhưng upload re-enable 30 req/phút
- Storage port `ExerciseMediaStorage` (pattern TtsStorageService): env `EXERCISE_IMAGE_STORAGE_DIR` / `EXERCISE_AUDIO_STORAGE_DIR`; path safety bằng regex whitelist + resolve-in-root

**Import pipeline `backend/src/import/workbook/`:**

- `json-v3.validator.ts` — 12 typeCodes (TS const), 4 section; lỗi trả `errors[]`/`warnings[]`
- `workbook-v3.importer.ts` — idempotent: upsert theo `(lessonId, order)` và `(lessonId, filePath)`, xoá row stale, copy media best-effort (thiếu file → warning, không fail)
- CLI: `npm run import:workbook -- --file <lesson-NN.json>`; data frame v3 per-lesson tại `content-source/extracted-wb/`
- Frontend fetch media dạng blob qua react-query (`use-exercise-media.ts`) — img/audio không gửi được header Authorization

**Frontend:**

- Trang `/lessons/:lessonId/exercises` + nút "Luyện bài tập" ở lesson detail; 7 renderer dispatch 12 typeCodes (`components/exercises/`); upload ảnh inline tại image slot; i18n vi/en/zh

**Sửa theo code review (re-verify sạch):** `apiClient.postForm` thay post cũ (BLOCKER — FormData bị JSON.stringify); importer map `exerciseIdByOrder` thay vì dựa thứ tự mảng (MAJOR); object URL tạo trong `queryFn` tránh leak mỗi render (MAJOR)

**Trạng thái:** L1 đã import dev (12 đề / 27 slot ảnh chờ upload, re-import idempotent đã chứng minh); L2-15 chờ answer key user paste. **Verify:** 96/96 tests pass; plan `plans/260921-1015-workbook-exercise-scan-pipeline` (phase 4 Outcome).

## 2026-09-20 — i18n UI VI/EN/ZH (react-i18next)

Dịch toàn bộ chuỗi UI frontend sang 3 ngôn ngữ (VI/EN/ZH). Nội dung bài học trong DB (từ vựng, hội thoại, lyrics, tiêu đề bài) **không** nằm trong phạm vi i18n — theo thiết kế.

**Cơ chế:**

- `frontend/src/i18n/index.ts` — khởi tạo react-i18next; VI luôn là mặc định (không dò ngôn ngữ trình duyệt), fallback `vi`
- Locale files: `frontend/src/i18n/locales/{vi,en,zh}.json` — 347 keys mỗi file, nested 2 cấp theo domain: common, nav, auth, dashboard, hsk, lesson, today, vocabulary, profile, import, errors
- `vi.json` là nguồn chuẩn; en/zh phải khớp bộ keys — kiểm tra bằng `node scripts/check-i18n-parity.mjs` (chạy từ `frontend/`, exit 1 nếu lệch; en dùng suffix số nhiều `_one`/`_other` của i18next, script tự chuẩn hóa khi so sánh; zh dùng thuật ngữ HSK chuẩn: 生词/复习/对话/拼音)
- Đổi ngôn ngữ: toggle VI/EN/ZH ở Header (`frontend/src/components/layout/language-toggle/`), lưu localStorage key `ui-language`, chuyển tức thì không reload
- Lỗi API: backend giữ tiếng Anh; `frontend/src/utils/translate-api-error.ts` map các message tiếng Anh đã biết (từ backend và các guard throw ở `src/api/daily-session.ts`, `src/api/profile-api.ts`) sang keys `errors.*` lúc hiển thị; message chưa map hiển thị nguyên bản
- Guard chống chuỗi cứng tiếng Việt: `node scripts/scan-hardcoded-vietnamese.mjs` (chạy từ `frontend/`; bỏ qua nội dung tiếng Trung bài học và pinyin có dấu — ngoài phạm vi theo thiết kế)

**Cố tình loại khỏi i18n:** nội dung bài học từ DB, language-preference-store (VN/EN/both — mang nghĩa hiển thị nội dung, không phải ngôn ngữ UI), passphrase gate trang import.

**Verify:** `npm run build` trong `frontend/` pass (bundle 477.83 kB / gzip 144.19 kB). Plan: `plans/260920-0753-frontend-ui-i18n-vi-en-zh` (7 phases, hoàn tất).
