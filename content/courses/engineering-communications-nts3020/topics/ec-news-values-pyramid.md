---
id: ec-news-values-pyramid
title: 'What makes news, and the inverted pyramid'
examStatus: unverified
estMinutes: 20
summary:
  en: 'Reporters and editors decide what news is by three criteria: relevance, usefulness and interest. The Missouri Group adds eight elements of a good story: impact, conflict, novelty, prominence, proximity, timeliness, engagement and solutions. An inverted-pyramid story presents information in descending order of importance. Its lead is one sentence of at most 30–35 words with the most important, specific facts; the second paragraph develops an idea from the lead rather than starting a chronological narrative. The checklist also asks for attribution of major information, short quotations, AP style, the past tense, short paragraphs and no comma splices.'
  ru: 'Репортёры и редакторы решают, что является новостью, по трём критериям: актуальность (relevance), польза (usefulness) и интерес. Missouri Group добавляет восемь элементов хорошей истории: влияние, конфликт, новизна, известность, близость, своевременность, вовлечённость и решения. Материал «перевёрнутой пирамидой» подаёт информацию по убыванию важности. Его лид — одно предложение не длиннее 30–35 слов с самыми важными конкретными фактами; второй абзац развивает мысль из лида, а не начинает хронологический рассказ. Чек-лист также требует атрибуции главных сведений, коротких цитат, стиля AP, прошедшего времени, коротких абзацев и отсутствия comma splice.'
  uz: 'Muxbirlar va muharrirlar nima yangilik ekanini uch mezon bilan aniqlaydi: dolzarblik (relevance), foydalilik (usefulness) va qiziqarlilik. Missouri Group yaxshi hikoyaning sakkiz unsurini qoʻshadi: taʼsir, ziddiyat, yangilik, mashhurlik, yaqinlik, oʻz vaqtidalik, jalb etish va yechimlar. «Teskari piramida» shaklidagi material maʼlumotni muhimlik kamayib borishi tartibida beradi. Uning lidi — eng muhim aniq faktlarni oʻz ichiga olgan, 30–35 soʻzdan oshmaydigan bitta gap; ikkinchi abzas xronologik hikoyani boshlamay, liddagi fikrni rivojlantiradi. Nazorat roʻyxati asosiy maʼlumotlarga manba koʻrsatishni, qisqa iqtiboslarni, AP uslubini, oʻtgan zamonni, qisqa abzaslarni va comma splice boʻlmasligini ham talab qiladi.'
terms: [newsworthiness, inverted-pyramid, news-lead, attribution, ap-style, comma-splice]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:4aaa72a866db0d08f33cd233540d2a39707f52fd8b93805ed69b0b7a9a8a64bc'
    pages: '2-9'
    note: '5.1 Nature of news (after the Missouri Group textbook on news reporting and writing)'
  - sourceId: 'sha256:435d35e28dc85f4dc886c26a4314a7952c6e20937645b231764d8b15bfd995c7'
    pages: '1'
    note: '5.2 Inverted pyramid checklist (jprof.com)'
resources: []
---

## Why it matters for the exam

Part 2 of the course moves from academic writing to **news writing**. The week-5 materials give the criteria for news and a checklist for writing an inverted-pyramid story; later weeks build on them with leads and angles. The final exam's date, format and scope are **not announced**. Expect to judge what makes a story newsworthy and to write or correct a short news story.

## What news is

The slides open with a question for the class: what do a geologist and a journalist have in common? Professional reporters and editors decide what counts as news ([newsworthiness](term:newsworthiness)) by three words:

1. **relevance**,
2. **usefulness**,
3. **interest**.

Then they look for more specific **elements** in each possible story. The slides take this list from the Missouri Group's textbook on news reporting and writing:

| element | what the slides say |
| --- | --- |
| **impact** | another way to measure relevance and usefulness: how many people are affected, and how seriously? The wider and heavier the impact, the better the story. Important stories can be dull; good journalism makes them lively. |
| **conflict** | struggles between people, among nations or with natural forces run through all storytelling; journalists must not overdramatize or oversimplify them |
| **novelty** | people or events can be newsworthy simply because they are unusual or bizarre |
| **prominence** | names make news: the bigger the name, the bigger the news. Prominence and novelty are often exaggerated into "news" with no real relevance. |
| **proximity** | people care most about what happens close to home and want to know how national or world news affects their community. Communities of interest (a sport, a hobby, an issue) matter as much as geographic ones. |
| **timeliness**, **engagement**, **solutions** | named in the list; the slides do not explain them further |

```mermaid What makes a story newsworthy
flowchart LR
  C["Three criteria: relevance, usefulness, interest"] --> E1["Impact"]
  C --> E2["Conflict"]
  C --> E3["Novelty"]
  C --> E4["Prominence"]
  C --> E5["Proximity"]
  C --> E6["Timeliness · engagement · solutions"]
```

```question q-ec-news-values-pyramid-001
```

```question q-ec-news-values-pyramid-002
```

```question q-ec-news-values-pyramid-003
```

```question q-ec-news-values-pyramid-004
```

## The inverted pyramid

An [inverted-pyramid](term:inverted-pyramid) story presents its information **in descending order of importance**: the most important facts first, the least important last, so a reader can stop at any point and still have the essentials.

```mermaid-steps Building an inverted-pyramid story
flowchart TD
  L["Lead: one sentence, the most important facts"] --> S["Second paragraph: develops an idea from the lead"]
  S --> B["Body: further facts and attributed quotes, in falling importance"]
  B --> T["Least important details last"]
  %% step: Start with the lead: one sentence of 30–35 words at most, with specific facts.
  class L now
  class S,B,T ghost
  %% step: The second paragraph expands an idea from the lead; it does not switch to a chronological story.
  class L done
  class S now
  class B,T ghost
  %% step: The body adds facts and short, attributed quotations, each less important than the last.
  class L,S done
  class B path
  class T ghost
  %% step: The least important details come last, so the story can be cut from the bottom.
  class L,S,B done
  class T hot
```

**The checklist.** The course's inverted-pyramid checklist asks you to check:

| item | rule |
| --- | --- |
| **lead** | one sentence, **30–35 words maximum**, the most important information with specific facts ([news lead](term:news-lead)) |
| **second paragraph** | expand an idea introduced in the lead; do not drop into a chronological narrative |
| **attribution** | attribute all major information ([attribution](term:attribution)) unless it is common knowledge or clearly implies its source; do not dump a string of quotations on the reader; a direct quotation is at most **two sentences** |
| **quote order** | direct quote, speaker, verb, punctuated properly: "The line will reopen on Monday," she said. |
| **AP style** | always: check numbers, dates, locations and titles against [AP style](term:ap-style) |
| **grammar** | pronoun agreement; it / its / it's; avoid vague "it is…", "there is…", "there are…" openings; use the **past tense**; no [comma splices](term:comma-splice) or run-on sentences; no apostrophe in plurals |
| **short paragraphs** | three sentences is probably too long; more than three is definitely too long |
| **wordiness** | cut verbiage, redundancies and repetition |
| **name and title** | title before name, no commas: *Chief engineer Malika Yusupova approved the plan.* Name before title, commas: *Malika Yusupova, the chief engineer, approved the plan.* |
| **transitions** | tie paragraphs together; do not jump to a new subject without warning |
| **originality** | do not copy the wording of the information sheet; check the spelling of every name once more |

> [!TIP]
> A **comma splice** joins two independent clauses with a comma alone: *The bridge closed, traffic moved to the ring road.* Fix it with a period, a semicolon, or a comma plus a conjunction (see the sentence-patterns lesson).

```question q-ec-news-values-pyramid-005
```

```question q-ec-news-values-pyramid-006
```

```question q-ec-news-values-pyramid-007
```

```question q-ec-news-values-pyramid-008
```

```question q-ec-news-values-pyramid-009
```

```question q-ec-news-values-pyramid-010
```

## Key points

- News criteria: relevance, usefulness, interest.
- Elements of a good story: impact, conflict, novelty, prominence, proximity, timeliness, engagement, solutions.
- Impact = how many people, how seriously. Proximity = close to home, including communities of interest. Prominence and novelty are easily exaggerated.
- Inverted pyramid: descending order of importance. Lead: one sentence, 30–35 words at most, specific facts.
- Second paragraph develops the lead; quotes are short (at most two sentences) and attributed: quote, speaker, verb.
- Past tense, AP style, short paragraphs, no comma splices; title before name takes no commas.
