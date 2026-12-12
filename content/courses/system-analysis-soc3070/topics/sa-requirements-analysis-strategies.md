---
id: sa-requirements-analysis-strategies
title: 'Requirements determination: requirement types and analysis strategies (BPA, BPI, BPR)'
examStatus: likely
estMinutes: 25
summary:
  en: 'Business requirements describe what the system must do (analysis); system requirements describe how it will do it (design). Nonfunctional requirements are operational, performance, security, and cultural and political. Analysis moves from the as-is system through improvements to the to-be system. Three strategies differ in how much they change: BPA (small change; problem analysis and root cause analysis), BPI (moderate; duration analysis, activity-based costing, benchmarking) and BPR (significant; outcome analysis, technology analysis, activity elimination).'
  ru: 'Бизнес-требования описывают, что система должна делать (анализ); системные требования — как она это будет делать (проектирование). Нефункциональные требования бывают операционными, требованиями к производительности, к безопасности, а также культурными и политическими. Анализ идёт от системы as-is через улучшения к системе to-be. Три стратегии различаются масштабом изменений: BPA (небольшие изменения; анализ проблем и анализ первопричин), BPI (умеренные; анализ длительности, функционально-стоимостной учёт, бенчмаркинг) и BPR (значительные; анализ результатов, анализ технологий, устранение действий).'
  uz: 'Biznes talablari tizim nima qilishi kerakligini (tahlil), tizim talablari esa buni qanday qilishini (loyihalash) tavsiflaydi. Funksional boʻlmagan talablar operatsion, unumdorlik, xavfsizlik hamda madaniy va siyosiy boʻladi. Tahlil as-is tizimdan yaxshilanishlar orqali to-be tizimga oʻtadi. Uchta strategiya oʻzgarish koʻlami bilan farqlanadi: BPA (kichik oʻzgarish; muammolar tahlili va asosiy sabab tahlili), BPI (oʻrtacha; davomiylik tahlili, faoliyatga asoslangan xarajatlar hisobi, benchmarking) va BPR (sezilarli; natijalar tahlili, texnologiyalar tahlili, harakatlarni bartaraf etish).'
terms: [requirements-definition, functional-requirement, nonfunctional-requirement, as-is-system, to-be-system, business-process-automation, business-process-improvement, business-process-reengineering, root-cause-analysis, duration-analysis, activity-based-costing, informal-benchmarking]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:c61613341311be5cf84c1df235dc3f03a46733ca9bc2f88c8b6921b0ea4eecd0'
    note: 'Lecture 6_1 Requirements Determination (viewer notes), slides 2–33'
  - sourceId: 'sha256:c15bf9eb7b6cdc7ce000484dc2292ab067f5552c763d833ec53aafb9bb6942c4'
    note: 'Lecture 6_2 (viewer notes), review questions on slides 2–3'
  - sourceId: 'sha256:d970840ae125ac750d47fd5a4e7f4a3ec68ee306640c4e99af3886c836471988'
    note: 'Syllabus weekly plan: week 5 = requirements definition, BPA, BPI, BPR'
resources:
  - { title: "Business Process Re-engineering explained - Simplest Explanation Ever", url: "https://www.youtube.com/watch?v=v-jAf7L2Uak", kind: "video", author: "Mister Simplify" }
  - { title: "Business process reengineering", url: "https://en.wikipedia.org/wiki/Business_process_reengineering", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Week 5 of the syllabus is Requirements Determination: "the requirements definition … analyzing requirements using business process automation, business process improvement and business process reengineering". Classifying requirements and matching techniques to BPA/BPI/BPR are typical exam tasks.

> [!NOTE]
> Built from notes taken while reading the view-only lecture in the E-class viewer. Slide numbers refer to that deck. The lesson "Requirements determination: types, elicitation and quality" covers the same ideas from the 8_1 slides.

## Where requirements fit

The analysis phase starts from the system request. It produces the requirements definition, the feasibility analysis, the models and the workplan, which together form the **system proposal** for the approval committee.

**Requirements determination** turns the high-level business requirements in the system request into detailed requirements that can be used as inputs for modeling. A requirement is a statement of **what the system must do** or **a characteristic it must have**.

| | Written from the perspective of | Focus | Called |
|---|---|---|---|
| Analysis | the business person | **what** the system does | business (user) requirements |
| Design | the developer | **how** it will be implemented | system requirements |

The slides also distinguish:

- **Project requirements**: objectives, constraints and conditions for the *project* to succeed (scope, timeline, budget, resources), set by stakeholders. Examples include workspace and equipment, staff training, user manuals, infrastructure changes, installation and migration procedures, certification and legal protection, internal policies, and SLAs with customers (such as warranty service).
- **Product requirements**: features, functionality and characteristics the *product* must have for its users (functionality, performance, usability), set by the product owner. They are documented in a PRD or requirements definition.

## Functional vs nonfunctional

- [Functional](term:functional-requirement): a process the system performs or information it contains.
- [Nonfunctional](term:nonfunctional-requirement): behavioral properties such as performance and usability. They influence analysis only indirectly and are used mainly in design (user interface, hardware and software, physical architecture). Access through a web browser counts as nonfunctional.

Nonfunctional requirement types (slide 14):

| Type | About | Example |
|---|---|---|
| Operational | physical and technical environment | must work in any web browser; integrate with the inventory system |
| Performance | speed, capacity, reliability | any interaction ≤ 2 s; available 24/365 |
| Security | who may access what, under what circumstances | only direct managers see personnel records |
| Cultural and political | cultural, political, legal factors | distinguish US and European currency; comply with industry standards |

Confusing the two kinds is one of the most common mistakes new analysts make. The [requirements definition](term:requirements-definition) report simply lists the functional and nonfunctional requirements in outline form.

```question q-sa-requirements-analysis-strategies-001
```

```question q-sa-requirements-analysis-strategies-002
```

## The analysis process

Users often don't know exactly what they want, so analysts guide them through three steps:

1. understand the [as-is system](term:as-is-system);
2. identify improvements;
3. develop requirements for the [to-be system](term:to-be-system).

```mermaid-steps The analysis process step by step: from as-is to to-be, and how much time BPA, BPI and BPR spend on as-is
flowchart LR
  A(["As-is system<br/>how it works now"])
  I["Improvements<br/>what to change"]
  T(["To-be system<br/>requirements"])
  bpa["BPA · automation<br/>small change<br/>problem analysis · root cause analysis"]
  bpi["BPI · improvement<br/>moderate change<br/>duration analysis · activity-based costing<br/>informal benchmarking"]
  bpr["BPR · reengineering<br/>significant change<br/>outcome analysis · technology analysis<br/>activity elimination"]
  A e0@--> I
  I e1@--> T
  A e2@-.->|"a lot of time on as-is"| bpa
  A e3@-.->|"less time"| bpi
  A e4@-.->|"little time"| bpr
%% step: Users often don't know exactly what they want, so analysts guide them: understand the as-is system → identify improvements → develop requirements for the to-be system.
  class bpa,bpi,bpr,e2,e3,e4 ghost
  class e0,e1 hot
%% step: BPA (automation): small change — the same way of working, technology does part of the work. A lot of time goes into the as-is system. Techniques: problem analysis, root cause analysis.
  class bpi,bpr,e3,e4 ghost
  class bpa now
  class e2 hot
%% step: BPI (improvement): moderate change, less time on as-is. Duration analysis, for example: a mortgage takes 30 days, but its steps add up to about 8 hours of real work.
  class bpr,e4 ghost
  class bpa,e2 dim
  class bpi now
  class e3 hot
%% step: BPR (reengineering): significant change — obliterate the current way of doing business, so little time is spent on as-is. Activity elimination asks, for **every** activity, how the process could run without it.
  class bpa,bpi,e2,e3 dim
  class bpr now
  class e4 hot
%% step: The more change a strategy creates, the less time it spends on the as-is system. No technique is inherently best; most projects combine them.
  class bpa,bpi,bpr open
```

Three strategies differ mainly in **how much change** they create and **how much time** is spent on the as-is system:

| Strategy | Change | Time on as-is | Techniques |
|---|---|---|---|
| [BPA](term:business-process-automation) — automation | small: same way of working, technology does part of the work; least impact | a lot | problem analysis, root cause analysis |
| [BPI](term:business-process-improvement) — improvement | moderate: use new technology or copy competitors | less | duration analysis, activity-based costing, informal benchmarking |
| [BPR](term:business-process-reengineering) — reengineering | significant: obliterate the current way of doing business; affects much of the organization | little | outcome analysis, technology analysis, activity elimination |

```mermaid BPA, BPI and BPR: the more change, the less time goes into studying the as-is system
quadrantChart
  x-axis Small change --> Significant change
  y-axis Little time on as-is --> A lot of time on as-is
  BPA automation: [0.18, 0.82]
  BPI improvement: [0.58, 0.42]
  BPR reengineering: [0.82, 0.18]
```

```question q-sa-requirements-analysis-strategies-003
```

### BPA techniques

- **Problem analysis** is the most common technique. Users and managers list the problems with the as-is system and say how the to-be system should solve them.
- [Root cause analysis](term:root-cause-analysis): people jump to solutions that often address a **symptom**, not the real problem. This technique digs for the root cause first.

### BPI techniques

BPI improves **efficiency** (doing things right) and **effectiveness** (doing the right things).

- [Duration analysis](term:duration-analysis): compare the total time a process takes with the sum of its steps. Example: a mortgage takes **30 days** to approve, but the steps add up to about **8 hours** of real work. The process is badly broken.
- [Activity-based costing](term:activity-based-costing): find the cost of each step (direct labor and materials, possibly indirect costs such as rent and depreciation) and focus on the most expensive ones.
- [Informal benchmarking](term:informal-benchmarking): study how other organizations perform the process, often by visiting them as a customer. It is common for customer-facing processes; for a car dealer's website, the team studies competitors' and award-winning sites.

```question q-sa-requirements-analysis-strategies-004
```

### BPR techniques

- **Outcome analysis**: identify the fundamental outcomes that give value to customers.
- **Technology analysis**: list important and interesting technologies, then work out how each could be applied to the process.
- **Activity elimination**: a force-fit exercise. For **every** activity, ask how the process could run without it and what would happen, even when the answer looks silly.

No technique is inherently best, and most projects combine them.

```question q-sa-requirements-analysis-strategies-005
```

## Real-world problems

Requirements determination is hard because (slide 20):
- the analyst may not reach the right users;
- the specification may be inadequate, especially with lightweight agile techniques;
- some requirements are unknowable at the start;
- requirements are hard to verify and validate.

## Key points

- Business requirements = *what* (analysis); system requirements = *how* (design).
- Nonfunctional types: operational, performance, security, cultural and political.
- Analysis: as-is → improvements → to-be.
- BPA (small change; problem and root cause analysis), BPI (moderate; duration analysis, activity-based costing, benchmarking), BPR (significant; outcome and technology analysis, activity elimination).
