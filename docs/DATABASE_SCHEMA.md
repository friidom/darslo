# Database schema — Darslo

> v0.1 · 2026-12-02 · источник истины: `server/prisma/schema.prisma`, миграции — `server/prisma/migrations/`.

## 1. Подтверждено (принципы)

- В БД хранятся **только данные пользователей**. Учебный контент живёт в Git и bundle (D2).
- Связь с контентом — через строковые неизменяемые ID (`courseId`, `topicId`, `questionId`). Внешних ключей на контент нет: контент не в БД.
- Каждая попытка хранит `contentVersion` и план (`plan`) — список вопросов в момент старта. Поэтому старые попытки читаются после обновления контента (требование 7).
- Вопрос, снятый с публикации, в итогах старой попытки помечается `missing`, но баллы по нему сохраняются.

## 2. Модели

| Модель | Назначение | Ключевые поля |
| --- | --- | --- |
| `User` | Анонимный пользователь (cookie) | `id` (cuid), `telegramId?` (unique, для будущего входа), `displayName?`, `createdAt`, `lastSeenAt` |
| `TopicProgress` | Открытие урока и отметка «изучено» | PK (`userId`, `courseId`, `topicId`), `readAt?`, `updatedAt` (для «Продолжить») |
| `Attempt` | Попытка: практика, чекпоинты, экзамен, диагностика | `mode` (`practice / checkpoint / exam / diagnostic`), `plan` (JSON: `questionIds`, `sections`), `contentVersion`, `startedAt`, `finishedAt?`, `score?`, `maxScore?` |
| `Answer` | Ответ на вопрос в попытке | `attemptId`, `userId`, `courseId`, `questionId`, `topicId`, `response` (JSON), `score?` (0 / 0.5 / 1; `null` — развёрнутый ответ без самооценки), `timeMs?`; unique (`attemptId`, `questionId`) |
| `Note` | Заметка или выделение в уроке | `userId`, `courseId`, `topicId`, `quote` (выделенный фрагмент, ≤ 1000; пусто — заметка ко всему уроку), `occurrence` (какое по счёту вхождение `quote` в тексте урока), `text` (≤ 5000; пусто — просто выделение), `createdAt`, `updatedAt` |
| `Report` | «Сообщить об ошибке» | `userId?`, `courseId`, `targetType` (`topic / question / term`), `targetId`, `message`, `contentVersion`, `status` (`open / resolved / dismissed`) |

Индексы: `TopicProgress(userId, updatedAt)`, `Attempt(userId, courseId, startedAt)`, `Answer(userId, courseId, topicId, createdAt)` (освоение), `Answer(courseId, questionId)` (статистика), `Report(status, createdAt)`, `Report(courseId, targetType, targetId)`, `Note(userId, courseId, createdAt)`.
При удалении `User` удаляются его прогресс, попытки, ответы и заметки (cascade). У его сообщений об ошибках обнуляется автор (`SetNull`).

## 3. Как считается освоение

Освоение не хранится, а вычисляется на лету из `Answer.score` (`shared/src/mastery.ts`). Изменить правило можно без миграции.

## 4. Миграции

```bash
npm run db:migrate                          # dev: prisma migrate dev (создаёт и применяет)
npm run migrate:deploy -w server            # prod: только применяет готовые миграции
```

- `20261202132756_init` — начальная схема (проверена на `prisma dev`/PGlite 2026-12-02 и на PostgreSQL 17 в Docker 2026-12-04).
- `20261204094144_notes` — таблица `Note` (заметки и выделения в уроках); применена к dev-базе 2026-12-04.
- Правило: миграции в `main` не редактируются. Исправление — новой миграцией.

## 5. Допущения

- [Допущение] Анонимные данные хранятся без срока. Политику хранения определим до публичного запуска.
- [Допущение] Ответы хранятся целиком (`response` JSON, развёрнутый ответ — до 10 000 символов).

## 6. Открытые вопросы

1. Как объединять прогресс, если студент зашёл анонимно с двух устройств, а потом вошёл через Telegram?
2. Срок хранения анонимных пользователей без активности (например, 180 дней)?
3. Проверить миграции на настоящем PostgreSQL 17 (Docker) — на машине разработки Docker не был запущен.
