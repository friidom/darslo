# API specification — Darslo

> v0.1 · 2026-12-02 · базовый путь `/api` · JSON · код: `server/src/modules/*.ts`

## Общее

- **Сессия:** httpOnly cookie `darslo_uid` (HMAC). Ставится при первом изменяющем запросе. Отдельного логина нет (D3).
- **Ошибки:** `{"error": "текст"}` с кодом 400 (неверный ввод), 401 (админка), 404, 409 (конфликт состояния), 429 (лимит), 500.
- **Ответы на вопросы не раскрываются** до ответа: вопросы приходят как `PublicQuestion` (`id, topic, type, prompt, options? | rubric?`).
- Тело ответа на вопрос (`response`) зависит от типа:
  - `single` — `{ "choice": "a" }`
  - `multi` — `{ "choices": ["a","c"] }`
  - `fill` — `{ "text": "10" }`
  - `open` — `{ "text": "…", "selfScore": 0 | 0.5 | 1 }` (поле `selfScore` необязательно)

## Контент (только чтение)

| Метод и путь | Ответ |
| --- | --- |
| `GET /health` | `{ ok, db: "up"/"down", contentVersion, mode }`; 503, если БД недоступна |
| `GET /meta` | `{ contentVersion, mode: "dev"/"prod", builtAt }` |
| `GET /courses` | `CourseSummary[]`: `id, title, shortTitle, description, language, demo, status, exam{date, dateStatus, formats, durationMinutes, notes}, topicsCount, questionsCount, termsCount, firstTopicId` |
| `GET /courses/:courseId` | `CourseSummary` + `instructors, units[{id,title,topics}], topics[{id,title,unitId,examStatus,estMinutes,reviewStatus,origin,questionsCount}], blueprint, sourcesCount` |
| `GET /courses/:courseId/topics/:topicId` | `{ course, topic{…, body}, unit, terms[], checkpoints: PublicQuestion[], sources[{sourceId,pages,title,locator}], prev, next }` |
| `GET /courses/:courseId/glossary` | `Term[]`: `slug, term, definition, translations{ru,uz,en}, reviewStatus` |
| `GET /courses/:courseId/materials` | `[{ id, title, kind, kindConfirmed, locator, parts, extraction, publishable, addedAt }]` — только метаданные, файлов нет |

## Прогресс

| Метод и путь | Тело → ответ |
| --- | --- |
| `GET /courses/:courseId/progress` | → `{ readiness: number\|null, confirmedTopics, topics: {[id]: {read, mastery, answered, recentAvg}}, weakTopics[] }` |
| `POST /courses/:courseId/topics/:topicId/progress` | `{ read?: boolean }` → `{ ok }`. Без `read` — фиксирует визит (для «Продолжить»). |
| `GET /me` | → `{ anonymous: true, known, lastVisited: {courseId, topicId}\|null }` |

## Попытки: практика, экзамен, чекпоинты

| Метод и путь | Тело → ответ |
| --- | --- |
| `POST /attempts` | `{ courseId, mode: "practice"\|"exam", topicIds?, count? (1–50, по умолчанию 10) }` → 201 `{ id, mode, courseId, durationMinutes, sections\|null, questions: PublicQuestion[] }`. Экзамен собирается **строго по blueprint** курса; без blueprint — 409. |
| `POST /attempts/:id/answers` | `{ questionId, response, timeMs? }`. В практике возвращает `{ score, answer?, explanation?, rubric?, sampleAnswer? }`, в экзамене до завершения — `{ saved: true }`. После завершения разрешена только самооценка `open`-вопросов: ответ — обновлённые итоги. |
| `POST /attempts/:id/finish` | → итоги (см. ниже). Повторный вызов безопасен. |
| `GET /attempts/:id` | → итоги завершённой попытки (409, если не завершена) |
| `POST /courses/:courseId/questions/:questionId/check` | `{ response }` → `{ score, …разбор }`. Ответ чекпоинта из урока. |

**Итоги:** `{ id, courseId, mode, startedAt, finishedAt, contentVersion, contentChanged, score, maxScore, unanswered, ungraded, sections[{id,title,points,score,max,scaled}]|null, byTopic[{topicId,title,score,max}], weakTopics[], items[] }`. В `items` — вопрос, ответ студента, балл, правильный ответ и разбор. Если вопрос снят с публикации — `{ questionId, missing: true }`.

Оценивание (`server/src/grading.ts`):
- `single` — 1 или 0.
- `multi` — 1 за все верные без лишних, 0.5 за часть верных без лишних, иначе 0.
- `fill` — сравнение после нормализации (регистр, пробелы, ё→е). Числа сравниваются с учётом `tolerance`.
- `open` — самооценка студента по критериям.

## Заметки

Привязаны к анонимной сессии (cookie), как и прогресс. Фрагмент находится в тексте урока по `quote` + `occurrence`; если текст урока изменился и фрагмент не найден, заметка остаётся в списке с пометкой.

| Метод и путь | Тело → ответ |
| --- | --- |
| `GET /courses/:courseId/notes` | → `[{ id, topicId, quote, occurrence, text, createdAt, updatedAt }]` по возрастанию `createdAt`; без сессии — `[]` |
| `POST /courses/:courseId/notes` | `{ topicId, quote? (≤ 1000), occurrence? (0–10000), text? (≤ 5000) }`, нужен `quote` или `text` → 201 с заметкой. 404 — тема не из этого курса; 409 — больше 2000 заметок |
| `PATCH /notes/:id` | `{ text (≤ 5000) }` → `{ ok }`; 404 — чужая или несуществующая |
| `DELETE /notes/:id` | → `{ ok }`; 404 — чужая или несуществующая |

## Сообщения об ошибках

`POST /reports` `{ courseId, targetType: "topic"|"question"|"term", targetId, message (3–2000) }` → 201 `{ id }`. Лимит — 5 сообщений за 10 минут с одного IP.

## Админка (Basic auth: `admin` / `ADMIN_PASSWORD`; без пароля — 404)

| Метод и путь | Назначение |
| --- | --- |
| `GET /admin/reports?status=open` | список сообщений |
| `PATCH /admin/reports/:id` | `{ status: "resolved"\|"dismissed"\|"open" }` |
| `GET /admin/courses/:courseId/question-stats` | по каждому вопросу: число ответов, средний балл, открытые сообщения |

## Допущения

- [Допущение] Версионирование API (`/api/v1`) не нужно, пока клиент один и деплоится вместе с сервером.

## Открытые вопросы

1. Нужен ли экспорт статистики для преподавателей (CSV)? Сейчас её видит только команда.
