---
# Файлы, начинающиеся с «_», content:build пропускает. Скопируйте в <topic-id>.md.
id: topic-id # неизменяемый ID темы
title: 'Название темы'
examStatus: unverified # confirmed — тема прямо названа в требованиях к экзамену
estMinutes: 15
terms: [] # slug-и из glossary.yaml
origin: ai-assisted # human | ai-assisted
review:
  status: draft # draft | in_review | approved | retired
  reviewer: null # обязателен для approved
  reviewedAt: null
sources: # обязательно для approved: откуда взят материал
  - sourceId: 'sha256:<64 hex из sources/manifest.yaml>'
    pages: '1-3'
---

## Зачем это на экзамене

Одно-два предложения: где эта тема встречается в требованиях к экзамену.

## Объяснение

Текст урока. Термин из глоссария: [термин](term:example-term).
Формула: $a^2 + b^2 = c^2$.

> [!NOTE]
> Подсказка или частая ошибка.

```question q-topic-id-001
```

## Коротко

- Главная мысль 1
- Главная мысль 2
