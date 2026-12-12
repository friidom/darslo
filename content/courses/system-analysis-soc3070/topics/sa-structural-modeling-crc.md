---
id: sa-structural-modeling-crc
title: 'Structural modeling: classes, object identification and CRC cards'
examStatus: likely
estMinutes: 25
summary:
  en: 'A structural model describes the vocabulary of the domain: classes, attributes, operations and the relationships between them. Objects are identified by textual analysis, brainstorming, common object lists and patterns. A CRC card records a class, its responsibilities and its collaborators. Responsibilities are of two kinds: knowing (what the class knows) and doing (what it does). Collaborations show how classes work together, and role-playing the CRC cards walks through use cases to test them.'
  ru: 'Структурная модель описывает словарь предметной области: классы, атрибуты, операции и связи между ними. Объекты выявляют с помощью текстового анализа, мозгового штурма, списков типичных объектов и паттернов. CRC-карточка фиксирует класс, его обязанности и партнёров по взаимодействию (collaborators). Обязанности бывают двух видов: знание (что класс знает) и действие (что он делает). Взаимодействия показывают, как классы работают вместе, а ролевая игра с CRC-карточками проходит по вариантам использования, чтобы их проверить.'
  uz: 'Tuzilmaviy model predmet sohasining lugʻatini tavsiflaydi: sinflar, atributlar, amallar va ular orasidagi munosabatlar. Obyektlar matn tahlili, aqliy hujum, umumiy obyektlar roʻyxatlari va patternlar yordamida aniqlanadi. CRC kartochkasi sinfni, uning masʼuliyatlarini va hamkorlarini (collaborators) qayd etadi. Masʼuliyatlar ikki xil: bilish (sinf nimani biladi) va bajarish (u nima qiladi). Hamkorliklar sinflar qanday birga ishlashini koʻrsatadi, CRC kartochkalari bilan rolli oʻyin esa ularni tekshirish uchun foydalanish holatlari boʻylab yuradi.'
terms: [structural-model, textual-analysis, crc-card, design-pattern]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:1ff92634a027494b9f96c810b0f44a04c44065195ebfc459af2ba0bc8131dcb4'
    pages: '1-38'
    note: 'Lecture 10_1 — Structural modeling (structural models, relationships, object identification, patterns, CRC cards)'
resources:
  - { title: "CRC Card Analysis Example", url: "https://www.youtube.com/watch?v=otKUer13HnA", kind: "video", author: "Paul Gestwicki" }
  - { title: "Class-responsibility-collaboration card", url: "https://en.wikipedia.org/wiki/Class-responsibility-collaboration_card", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Week 10 moves from *what the system does* to *what it is made of*. Expect to pick classes out of a use-case text (textual analysis), classify relationships, and fill a CRC card.

## Structural models

A [structural model](term:structural-model) (data model) formally represents the people, places and things a business system captures information about — and how they relate. It creates a shared **vocabulary** for analysts and users.

- A **class** is a template for objects; all objects of a class have the same structure and behaviour but different values. Classes are *concrete* (used to create objects) or *abstract* (useful abstractions only); by kind: domain, user-interface, data structure, file structure, operating environment, document and multimedia classes — analysis cares only about **domain** classes.
- An **attribute** is a piece of information relevant to the class; an **operation** is a behaviour the class can perform.

### Three kinds of relationships

| Relationship | Reads as | Example |
|---|---|---|
| Generalization | "is a kind of" | Employee is a kind of Person (inherits attributes and operations) |
| Aggregation | "is a part of" | Door is a part of a Car |
| Association | catch-all | Patient and Appointment are associated |

```mermaid Three kinds of relationships with lecture examples
classDiagram
  direction LR
  Person <|-- Employee : is a kind of
  Car o-- Door : is a part of
  Patient -- Appointment : associated
```

```question q-sa-structural-modeling-crc-003
```

## Object identification

Four approaches, usually combined: **textual analysis**, **brainstorming**, **common object lists** and **patterns**.

[Textual analysis](term:textual-analysis) of use-case descriptions:

| In the text | Implies |
|---|---|
| common / improper noun | class |
| proper noun, direct reference | instance (object) |
| collective noun | class made of groups of another class |
| adjective | attribute |
| doing verb, transitive verb, predicate phrase | operation |
| being verb | classification (object → class) |
| having verb | aggregation or association |
| intransitive verb | exception |
| adverb | attribute of a relationship or operation |

```mermaid-steps Textual analysis step by step on an illustrative sentence: nouns → classes, verbs → operations, adjectives → attributes
flowchart TB
  subgraph sent["Conditional use-case sentence: A patient schedules a new appointment"]
    w1["patient<br/>common noun"]
    w2["schedules<br/>doing verb"]
    w3["new<br/>adjective"]
    w4["appointment<br/>common noun"]
  end
  m1(["class Patient"])
  m2(["operation schedule()"])
  m3(["attribute of Appointment"])
  m4(["class Appointment"])
  w1 e0@--> m1
  w2 e1@--> m2
  w3 e2@--> m3
  w4 e3@--> m4
%% step: Textual analysis reads use-case descriptions and turns parts of speech into model elements. Take a conditional sentence.
  class m1,m2,m3,m4,e0,e1,e2,e3 ghost
%% step: "patient" is a common noun → a **class** Patient.
  class m2,m3,m4,e1,e2,e3 ghost
  class m1 done
  class w1,m1 now
  class e0 hot
%% step: "schedules" is a doing (transitive) verb → an **operation**.
  class m3,m4,e2,e3 ghost
  class m1,m2 done
  class w2,m2 now
  class e1 hot
%% step: "new" is an adjective → an **attribute**.
  class m4,e3 ghost
  class m1,m2,m3 done
  class w3,m3 now
  class e2 hot
%% step: "appointment" is a common noun → a **class** Appointment. A proper noun would give an instance, a having verb an aggregation or association.
  class m1,m2,m3,m4 done
  class w4,m4 now
  class e3 hot
```

```question q-sa-structural-modeling-crc-001
```

**Brainstorming** has four principles: take every suggestion seriously (better to delete later than miss something critical); think fast first and ponder later; the facilitator manages the process so a few people do not dominate (e.g. round-robin); humour breaks the ice. **Common object lists:** physical or tangible things (easiest to find), incidents (meetings, flights), roles and interactions. **[Patterns](term:design-pattern):** reusable groups of collaborating classes. The lecture's examples: Factory and Singleton (creational), Decorator (structural), Visitor (behavioural), and MVC (Model–View–Controller).

## CRC cards

A [CRC card](term:crc-card) (Class–Responsibility–Collaboration) documents one class: its name, its **responsibilities** and its **collaborators**. It is a low-tech complement to CASE tools; the lecture uses an extended form that captures all relevant information about the class (the set of cards holds everything needed for the logical structural model).

- **Knowing** responsibilities: what an instance knows — its attribute values and relationships.
- **Doing** responsibilities: what an instance can do — run its operations or ask a collaborator to.
- **Collaborations:** classes working together on a use case as client, server and contract.

**Role-playing CRC cards:** team members act as the classes and walk through each use case (activity diagram) to find missing responsibilities and collaborators.

```question q-sa-structural-modeling-crc-002
```
