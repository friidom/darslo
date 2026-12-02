# Frontend architecture — Darslo

> v0.1 · 2026-12-02 · код: `web/src/`

## 1. Подтверждено

- SPA на React 19 + Vite. Mobile-first (требование 6).
- Гибридный стиль (D7): прогресс и уровни освоения как у Khan Academy, чтение как в GitBook, вопросы внутри урока как в Brilliant. Своя графика, без чужих ассетов.
- Один компонент вопроса для урока, практики и экзамена (D9 — Step Player).
- Демо-данные помечены везде, где видны: карточка курса, шапка курса, урок.

## 2. Маршруты

| Путь | Страница | Загрузка |
| --- | --- | --- |
| `/` | Главная: «Продолжить», курсы, готовность | сразу |
| `/courses/:courseId` | Roadmap: разделы, темы, освоение, готовность | сразу |
| `/courses/:courseId/practice` | Практика | lazy |
| `/courses/:courseId/exam` | Симулятор экзамена | lazy |
| `/courses/:courseId/glossary` | Глоссарий (`#slug` — переход к термину) | lazy |
| `/courses/:courseId/materials` | Материалы (реестр источников) | сразу |
| `/courses/:courseId/learn/:topicId` | Урок | lazy |
| `*` | 404 | сразу |

Страницы с Markdown и KaTeX грузятся отдельными чанками: первый экран на телефоне получает ~120 KB gzip JS вместо ~285 KB.

## 3. Структура

```
web/src/
├─ main.tsx              роутер (createBrowserRouter), QueryClient, шрифты, стили
├─ api.ts                fetch-обёртка, типы ответов API, хуки TanStack Query
├─ styles.css            токены Tailwind (@theme), типографика урока (.lesson)
├─ components/
│  ├─ AppShell.tsx       шапка, футер (версия контента), ScrollRestoration
│  ├─ CourseLayout.tsx   шапка курса, вкладки (desktop) / нижняя панель (mobile)
│  ├─ ui.tsx             Button, Card, Chip, ExamStatusChip, ReviewChip, MasteryIcon, ProgressBar, состояния
│  ├─ Markdown.tsx       урок: термины (Popover), чекпоинты, callouts — remark-плагин
│  ├─ Md.tsx             короткий Markdown + KaTeX (вопросы, разборы, определения)
│  ├─ QuestionView.tsx   Step Player: single / multi / fill / open + панель разбора
│  ├─ Checkpoint.tsx     вопрос в уроке → POST /check
│  ├─ Results.tsx        итоги: балл, части экзамена, темы
│  └─ ReportDialog.tsx   «Сообщить об ошибке» (Radix Dialog)
└─ pages/                Dashboard, CourseOverview, Lesson, Practice, Exam, Glossary, Materials, NotFound
```

## 4. Данные

- Серверное состояние — TanStack Query. Ключи: `['courses']`, `['course', id]`, `['topic', c, t]`, `['glossary', id]`, `['materials', id]`, `['progress', id]`, `['me']`, `['meta']`. `staleTime` — 30 с.
- После ответа или отметки «изучено» сбрасывается кэш `['progress', courseId]`.
- Ход практики и экзамена хранится в состоянии страницы. Ответы экзамена сохраняются на сервер при переходе между вопросами и перед завершением.
- Типы ответов API описаны в `api.ts`. Схемы контента и `PublicQuestion` берутся из `@darslo/shared`.
- В dev Vite проксирует `/api` → `http://localhost:4000`. В prod это делает nginx.

## 5. Доступность

Семантические заголовки, `aria-label` у иконок, `role="progressbar"` и `role="timer"`, нативные radio и checkbox в вопросах, видимый `:focus-visible`, ссылка «К содержанию», зоны нажатия от 44 px, `prefers-reduced-motion`. Цвета — по контрасту WCAG AA (см. [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)).

## 6. Допущения

- [Допущение] Ход незавершённого экзамена после перезагрузки страницы теряется (попытка остаётся на сервере незавершённой). Восстановление — после MVP.
- [Допущение] Интерфейс только на русском. Строки пока не вынесены в i18n.

## 7. Открытые вопросы

1. Нужен ли PWA / офлайн-режим для подготовки без интернета?
2. Нужен ли узбекский интерфейс к 9 декабря?
3. Предупреждать ли при уходе со страницы во время экзамена (`useBlocker`)?
