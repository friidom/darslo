# Content schema — Darslo

> v0.1 · 2026-12-02 · схемы: `shared/src/content.ts` (Zod) · сборка и проверки: `scripts/lib/content.ts`

## 1. Подтверждено

- Контент — файлы в Git (D2). Изменения проходят review в Git, история и откат — тоже через Git.
- Пишется на языке экзамена курса (D4). Переводы терминов — в глоссарии.
- ID неизменяемы (требование 2). Снять с публикации — `review.status: retired`, удалять нельзя.
- У каждого одобренного элемента есть источник с номерами страниц (требование 3).
- `approved` ставит только человек и указывает себя в `reviewer` (требование 4).
- Неизвестное не выдумывается: дата — `null`, статус темы — `unverified` (требование 5).

## 2. Структура курса

```
content/courses/<course-id>/
├─ course.yaml            курс, экзамен, разделы (units) и порядок тем
├─ exam-blueprint.yaml    структура симулятора (D5)
├─ glossary.yaml          термины
├─ sources/manifest.yaml  реестр оригинальных документов (заполняет ingestion)
├─ topics/<topic-id>.md   уроки: YAML frontmatter + Markdown
└─ questions/<topic-id>.yaml   вопросы темы
```

Новый курс: `npm run course:new -- <course-id>`. Команда копирует `content/_template/`. Файлы, начинающиеся с `_`, и `README.md` сборка пропускает.
`content/_demo/` — демо-курс (`demo: true`). Попадает только в dev-сборку и помечен в интерфейсе.

## 3. Поля

**ID** (`Slug`): `^[a-z0-9]+(-[a-z0-9]+)*$`, например `sql-joins`.
**Review**: `{ status: draft | in_review | approved | retired, reviewer, reviewedAt }`.
**Origin**: `human | ai-assisted`.
**SourceRef**: `{ sourceId: "sha256:<64 hex>", pages?: "3" | "3-5" | "3, 7-9", note? }`. `pages` — номера страниц PDF, слайдов PPTX или разделов DOCX, как их выдал ingestion.

### course.yaml

| Поле | Тип | Правило |
| --- | --- | --- |
| `id`, `title`, `shortTitle?`, `description` | строки | `title` из силлабуса. Сборка не пропустит `TODO…` в prod |
| `language` | `ru / uz / en` | язык экзамена |
| `demo` | bool | `true` только для `_demo` |
| `status` | `draft / published` | в prod попадают только `published` |
| `instructors` | строки | только из официальных документов |
| `exam` | `{ date: YYYY-MM-DD\|null, dateStatus, formats[], durationMinutes\|null, notes, sources[] }` | `dateStatus: confirmed` требует `sources` |
| `units` | `[{ id, title, topics: [topic-id…] }]` | порядок тем в roadmap |

### topics/&lt;id&gt;.md — frontmatter

`id` (= имя файла), `title`, `examStatus` (`confirmed / likely / unverified`), `estMinutes?`, `terms[]` (slug из глоссария), `origin`, `review`, `sources[]`.

Расширения Markdown:

| Синтаксис | Результат |
| --- | --- |
| `[текст](term:slug)` | термин: по нажатию — определение и переводы |
| ` ```question q-id``` ` (пустой блок кода) | чекпоинт — вопрос внутри урока |
| `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]` | подсказка-callout (`CAUTION` — «Частая ошибка») |
| `$…$`, `$$…$$` | формулы (KaTeX) |
| таблицы, списки, код | GFM |

### questions/&lt;topic-id&gt;.yaml

Общие поля: `id`, `topic`, `type`, `prompt` (Markdown), `explanation`, `difficulty` (1–3), `origin`, `review`, `sources`.

| `type` | Дополнительно | Оценка |
| --- | --- | --- |
| `single` | `options[{id,text}]` (≥ 2), `answer: id` | 1 / 0 |
| `multi` | `options`, `answer: [id…]` | 1 / 0.5 / 0 |
| `fill` | `answer: [допустимые ответы]`, `tolerance?` | 1 / 0 (без регистра, ё=е, числа с допуском) |
| `open` | `rubric: [критерии]`, `sampleAnswer` | самооценка 0 / 0.5 / 1 |

### glossary.yaml

`[{ slug, term, definition, translations: { ru?, uz?, en? }, origin, review, sources }]`

### exam-blueprint.yaml

`{ status, durationMinutes|null, sections: [{ id, title, types: [single|multi|fill|open], count, points?, units: [unit-id…] }], notes, sources }`.
Пустой `units` — вопросы берутся из всех разделов. `status: confirmed` требует `sources`. Пустой `sections` — симулятор показывает «Формат экзамена ещё не задан».

### sources/manifest.yaml

Заполняет `npm run ingest`. Человек правит только `title`, `kind`, `kindConfirmed`, `publishable`, `permissionNote`, `notes` — повторный ingest эти поля не перезапишет.
Поля: `id` (sha256 файла), `fileName`, `mime`, `bytes`, `parts`, `locator` (`page / slide / section / file / image`), `kind`, `kindConfidence`, `kindConfirmed`, `extraction` (`text / partial-ocr / ocr / needs-ocr / failed`), `partsNeedingOcr`, `origin`, `addedAt`, `publishable` (по умолчанию `false`, D6).

## 4. Сборка и проверки

```bash
npm run content:check    # только проверить (dev-режим: черновики и демо включены)
npm run content:build    # проверить и записать content/.build/bundle.json (не в Git)
npm run content:prod     # prod: только approved + published, без демо; обновляет content/id-lock.json
```

Ошибки (сборка падает):

- нарушение схемы; дубли ID; ссылки на несуществующие темы, юниты, термины, вопросы-чекпоинты
- правильный ответ отсутствует среди вариантов
- `sourceId` нет в манифесте или страница больше числа страниц документа
- `approved` без `reviewer`
- одобренный элемент реального курса без `sources`
- `confirmed` дата или blueprint без `sources`
- prod: `TODO` в названии
- prod: опубликованный элемент ссылается на неодобренный
- prod: ID из `id-lock.json` пропал (нужно `retired`, а не удаление)

Предупреждения: тема не входит ни в один раздел; черновик реального курса без источников.

**Версия контента** — `contentVersion` = первые 12 символов sha256 от bundle. Попытки хранят версию. Интерфейс сообщает, если контент изменился после попытки.

## 5. Допущения

- [Допущение] Одна тема — один файл урока и один файл вопросов. Пул вопросов на тему — от 5.
- [Допущение] Номера страниц в `pages` — физические номера страниц PDF (как в просмотрщике), а не напечатанные в документе.

## 6. Открытые вопросы

1. Нужен ли статус `in_review` с отдельным ревьюером для каждого курса, или хватает `draft → approved`?
2. Где хранить разрешения преподавателей (D6): в `permissionNote` или отдельным документом вне Git?
