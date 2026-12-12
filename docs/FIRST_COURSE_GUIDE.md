# Как добавить первый реальный курс (завтра, 2026-12-03)

> Пошагово: от документов до опубликованного урока. Главное правило — **ничего не выдумывать**. Всё, чего нет в документах, остаётся `null` / `unverified`.

## 0. Подготовка (один раз)

```bash
npm install
cp .env.example .env                  # SESSION_SECRET — любая случайная строка ≥ 16 символов
docker compose up -d postgres         # только БД (127.0.0.1:54329); весь стек — docker compose up --build
npm run db:migrate
brew install tesseract tesseract-lang poppler   # по желанию: OCR для сканов
```

## 1. Создать курс

```bash
npm run course:new -- <course-id>     # например: database-systems (kebab-case, навсегда)
```

Появится `content/courses/<course-id>/`. В `course.yaml` заполните только то, что видно в силлабусе: `title`, `language` (язык экзамена). Остальное — после ingestion.

## 2. Загрузить документы

Создайте папку `mkdir -p storage/inbox` и положите туда файлы (силлабус, требования к экзамену, лекции, слайды, прошлые билеты — если есть разрешение). Папка не попадает в Git.

```bash
npm run ingest -- add storage/inbox --course <course-id>
npm run ingest -- list --course <course-id>
```

Проверьте `content/courses/<course-id>/sources/manifest.yaml`:
- `title` — понятное название документа;
- `kind` — тип; поставьте `kindConfirmed: true`, если он верный;
- `publishable` — оставьте `false`, пока нет разрешения преподавателя (D6);
- `extraction: needs-ocr / partial-ocr` — нужен OCR: установите его и выполните `add … --force`.

## 3. Подготовить материал для Shepard

```bash
npm run ingest -- export <course-id>  # → storage/exports/<course-id>.md (не в Git)
```

В файле весь текст с `sourceId` и номерами страниц. Его получает Shepard.

## 4. Shepard: анализ и roadmap

Попросите Shepard:
1. классифицировать документы (что силлабус, что требования к экзамену);
2. выписать официальные факты: дата, формат, длительность экзамена — **каждый с `sourceId` и страницей**;
3. предложить разделы и темы в порядке силлабуса, для каждой темы — `examStatus` и обоснование со ссылкой:
   - `confirmed` — тема прямо названа в требованиях к экзамену или силлабусе;
   - `likely` — есть в лекциях, но в требованиях не названа;
   - `unverified` — подтверждения нет.

## 5. Команда утверждает roadmap

Перенесите утверждённое в `course.yaml` (`units`, `exam.*` с `sources`). Если дата не подтверждена документом: `date: null`, `dateStatus: unverified`. Если есть официальная структура экзамена — заполните `exam-blueprint.yaml` с `sources`. Если нет — оставьте `sections: []`, и симулятор честно скажет, что формат не задан.

## 6. Shepard: черновики

Для каждой темы Shepard создаёт по шаблонам (`topics/_topic.template.md`, `questions/_questions.template.yaml`):
- `topics/<topic-id>.md` — урок, `origin: ai-assisted`, `review.status: draft`, `sources` со страницами;
- `questions/<topic-id>.yaml` — 5+ вопросов, у каждого `sources`;
- термины в `glossary.yaml` с переводами ru/uz/en.

```bash
npm run content:check                 # должно быть 0 ошибок; предупреждения прочитать
npm run dev                           # http://localhost:5173 — черновики видны в dev-сборке
```

## 7. Ревью человеком

Ревьюер открывает урок рядом с оригиналом (`npm run ingest -- show <sha-префикс> --part <страница>`) и проверяет:
- каждое утверждение есть в источнике на указанной странице;
- правильные ответы действительно правильные, разбор не противоречит лекции;
- нет выдуманных требований, дат и формулировок «будет на экзамене» без `confirmed`;
- текст понятен с телефона.

После проверки: `review: { status: approved, reviewer: '<имя>', reviewedAt: 'YYYY-MM-DD' }`. Ревьюер не одобряет свои собственные черновики.

## 8. Публикация

```bash
npm run content:prod                  # только approved; обновит content/id-lock.json — его коммитим
```

Когда в курсе есть одобренные темы: `status: published` в `course.yaml`. Коммит через pull request. Деплой в production — только по отдельному решению команды ([DEPLOYMENT.md](DEPLOYMENT.md)).

## Чего не делать

- Не коммитить оригиналы документов, `storage/`, `.env`.
- Не менять и не удалять ID после публикации. Для снятия с публикации есть `retired`.
- Не ставить `confirmed` без `sources`. Сборка всё равно не пропустит.
- Не публиковать материалы преподавателя без разрешения (D6).
