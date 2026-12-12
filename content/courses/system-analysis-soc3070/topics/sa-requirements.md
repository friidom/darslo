---
id: sa-requirements
title: 'Requirements determination: types, elicitation and quality'
examStatus: likely
estMinutes: 20
summary:
  en: 'In the analysis phase, requirements determination has three subphases: analysis (establishing functionality with stakeholders, where elicitation happens), modeling (organizing requirements, often with UML) and definition or specification (recording precise, verifiable requirements). The work is iterative: elicit, analyze and model, specify, validate, and back again. Fact-finding techniques include interviews and JAD (Joint Application Design). Requirements are functional (what the system should do), non-functional (qualities such as performance, usability and security) or constraints. A business rule constrains a function and is not a separate use case.'
  ru: 'В фазе анализа определение требований делится на три подфазы: анализ (с заинтересованными сторонами устанавливают функциональность; здесь проходит выявление требований), моделирование (требования упорядочивают, часто с помощью UML) и определение, или спецификация (фиксируют точные, проверяемые требования). Работа итеративна: выявить, проанализировать и смоделировать, специфицировать, проверить и вернуться назад. Методы сбора фактов включают интервью и JAD (Joint Application Design). Требования бывают функциональными (что система должна делать), нефункциональными (качества: производительность, удобство, безопасность) и ограничениями. Бизнес-правило ограничивает функцию и не является отдельным вариантом использования.'
  uz: 'Tahlil bosqichida talablarni aniqlash uch quyi bosqichga boʻlinadi: tahlil (manfaatdor tomonlar bilan funksionallik belgilanadi; talablarni aniqlash shu yerda boʻladi), modellashtirish (talablar koʻpincha UML yordamida tartibga solinadi) va taʼriflash yoki spetsifikatsiya (aniq, tekshiriladigan talablar qayd etiladi). Ish iterativ: aniqlash, tahlil qilish va modellashtirish, spetsifikatsiyalash, tekshirish va yana orqaga qaytish. Faktlarni toʻplash usullariga intervyu va JAD (Joint Application Design) kiradi. Talablar funksional (tizim nima qilishi kerak), funksional boʻlmagan (unumdorlik, qulaylik, xavfsizlik kabi sifatlar) va cheklovlar boʻladi. Biznes qoidasi funksiyani cheklaydi va alohida foydalanish holati emas.'
terms: [functional-requirement, nonfunctional-requirement, joint-application-design, business-rule]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:82381229e41d42bef2d3877076b5822502e210eebb5df77ee2bde05c7e155d01'
    pages: '2-12'
    note: 'Lecture 8_1 — Business Process and Functional Modeling (requirements part)'
  - sourceId: 'sha256:19b126cdc5510e49420c2a4ed7c62589d8647ac2b13407c55b9e14b59ae046ab'
    pages: '1-8'
    note: 'Practice 1 — Campus Study Room Reservation System requirements definition'
resources:
  - { title: "Business Analyst Training - Requirements Elicitation Techniques (Part 1)", url: "https://www.youtube.com/watch?v=kCJFBmAAvV4", kind: "video", author: "Mohamed Elgendy" }
  - { title: "Requirements elicitation", url: "https://en.wikipedia.org/wiki/Requirements_elicitation", kind: "article", author: "Wikipedia" }
  - { title: "Non-functional requirement", url: "https://en.wikipedia.org/wiki/Non-functional_requirement", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

The week 9 lecture opens with requirements because every model is built from them. Practice 1 asks you to turn a requirements definition into a use-case diagram, so know how to tell functional requirements, quality requirements and business rules apart.

> [!NOTE]
> This page uses the requirements slides at the start of the 8_1 lecture. The full week 5–6 requirements-determination lectures (view-only on E-class) are covered in the lessons on analysis strategies (BPA/BPI/BPR) and requirements gathering.

## Requirements determination

In the analysis phase the requirements definition is produced together with models, the feasibility analysis, the work plan and the system proposal. Requirements determination has three subphases:

1. **Analysis** — establish functionality with stakeholders (elicitation happens here).
2. **Modeling** — organize the requirements, often with UML (use cases, activity diagrams).
3. **Definition / specification** — record precise, verifiable requirements.

The work is **iterative**: elicit → analyze and model → specify → validate, and back again.

```mermaid-steps Requirements determination step by step — a cycle, not a straight line
flowchart LR
  e([Elicit])
  a([Analyze and model])
  s([Specify])
  v([Validate])
  e e0@--> a
  a e1@--> s
  s e2@--> v
  v e3@-. back again .-> e
%% step: Analysis: establish the functionality with stakeholders — elicitation happens here.
  class e now
  class a,s,v dim
%% step: Modeling: organize the requirements, often with UML (use cases, activity diagrams).
  class a now
  class e0 hot
  class e,s,v dim
%% step: Definition / specification: record precise, verifiable requirements.
  class s now
  class e1 hot
  class e,a,v dim
%% step: Validate what was specified with the stakeholders.
  class v now
  class e2 hot
  class e,a,s dim
%% step: The work is **iterative**: what validation finds goes back into elicitation, and the cycle repeats.
  class e now
  class e3 hot
  class a,s,v dim
```

## Fact-finding techniques

Interviews (structured or unstructured), questionnaires, observation, document analysis and workshops. **[JAD](term:joint-application-design) (Joint Application Design)** is a facilitated group session where stakeholders and analysts define requirements together.

## Types of requirements

| Type | What it says | Example |
|---|---|---|
| [Functional](term:functional-requirement) | what the system should (and should not) do; locally verifiable | "A student shall be able to request a reservation" |
| [Non-functional](term:nonfunctional-requirement) (quality) | properties of the system as a whole: performance, usability, security, reliability | "95% of requests answered within 2 s" |
| Constraint | limits on how it can be built: technology, budget, regulation (often counted as non-functional) | "Must use the university login" |

A good requirement is **verifiable**: "Visual feedback from tapping a control shall be displayed within 100 ms of the tap."

A [business rule](term:business-rule) constrains how a function may run (e.g. "a student may have at most two active future reservations"). It is part of the specification, **not** a separate use case.

```question q-sa-requirements-001
```

A functional model (use cases) is not a complete specification: quality requirements, rules and data must be recorded too. The lecture shows three interlinked views of a system — **functional** (what functions? use case, activity), **structural** (what entities? class diagram, CRC) and **behavioral** (how do objects interact? sequence, state machine).

```mermaid Three interrelated views of a system and the diagrams for each
mindmap
  root((System))
    Functional: what functions?
      use case diagram
      activity diagram
    Structural: what entities?
      class diagram
      CRC cards
    Behavioral: how do objects interact?
      sequence diagram
      state machine
```

```question q-sa-requirements-002
```
