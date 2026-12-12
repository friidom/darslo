---
id: sa-sdlc-methodologies
title: 'Review: SDLC, the systems analyst and development methodologies'
examStatus: likely
estMinutes: 25
summary:
  en: 'A review of the SDLC: planning, analysis, design and implementation. A methodology is a formalized way to go through these phases, either plan-driven or agile. The systems analyst needs hard and soft skills; the course also describes the AI-augmented analyst. Structured design includes waterfall (strict sequence; fits only stable requirements) and parallel development. RAD includes phased development (a series of versions; users work with an incomplete system), prototyping and throwaway prototyping, whose prototypes are discarded. Agile includes XP and Scrum.'
  ru: 'Повторение SDLC: планирование, анализ, проектирование и внедрение. Методология — формализованный способ пройти эти фазы, плановый (plan-driven) или гибкий (agile). Системному аналитику нужны hard и soft skills; курс также описывает аналитика, усиленного ИИ. Структурное проектирование включает каскадную модель (строгая последовательность; подходит только для стабильных требований) и параллельную разработку. RAD включает поэтапную разработку (серия версий; пользователи работают с неполной системой), прототипирование и одноразовое прототипирование, прототипы которого выбрасываются. Agile включает XP и Scrum.'
  uz: 'SDLC ni takrorlash: rejalashtirish, tahlil, loyihalash va joriy etish. Metodologiya — bu bosqichlardan oʻtishning rasmiylashtirilgan usuli, rejaga asoslangan (plan-driven) yoki moslashuvchan (agile). Tizim tahlilchisiga hard va soft skills kerak; kurs sunʼiy intellekt bilan kuchaytirilgan tahlilchini ham tavsiflaydi. Tuzilmaviy loyihalash sharshara modelini (qatʼiy ketma-ketlik; faqat barqaror talablarga mos) va parallel ishlab chiqishni oʻz ichiga oladi. RAD bosqichma-bosqich ishlab chiqish (versiyalar seriyasi; foydalanuvchilar toʻliq boʻlmagan tizim bilan ishlaydi), prototiplash va bir martalik prototiplashni oʻz ichiga oladi, ularning prototiplari tashlab yuboriladi. Agile XP va Scrum ni oʻz ichiga oladi.'
terms: [sdlc, waterfall-model, prototyping, plan-driven-process]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:d4adf506cc1e929936934535dd4a4b3bba7d5a60ba42285c8d8d8999c09cb4b1'
    pages: '1-17'
    note: 'Lecture 1_1 — Introduction'
  - sourceId: 'sha256:c6670b0423f65f01c65a9a691635652373dca39951562d937bff7915653f0864'
    pages: '1-57'
    note: 'Lecture 1_2 — System development methodologies'
resources:
  - { title: "Understanding SDLC in 5 minutes | Software Development Life Cycle", url: "https://www.youtube.com/watch?v=jwzePkKhIJc", kind: "video", author: "Thinknyx Technologies" }
  - { title: "Systems development life cycle", url: "https://en.wikipedia.org/wiki/Systems_development_life_cycle", kind: "article", author: "Wikipedia" }
---

> [!NOTE]
> Midterm material (weeks 1–2). The syllabus calls the final "comprehensive", so this review may matter, but the scope is not confirmed.

## SDLC and methodologies

The [SDLC](term:sdlc) (systems development life cycle) runs through **planning, analysis, design and implementation**. A **methodology** is a formalized approach to implementing the SDLC — a list of steps and deliverables. Methodologies differ in how they sequence the phases and how much time each phase gets.

**[Plan-driven](term:plan-driven-process)** processes plan all activities in advance and measure progress against the plan; **agile** processes plan incrementally and adapt to changing requirements. Most real processes mix both (plan-driven for high-level planning, agile for low-level).

Analyst skills: **hard skills** are professional, measurable and verifiable; **soft skills** are not tied to one profession (communication, teamwork). The 2026 lectures add the **AI-augmented analyst**: a human who uses AI tools as partners, not a replacement.

## Classes of methodologies

| Class | Methodology | Key idea |
|---|---|---|
| Structured design | [Waterfall](term:waterfall-model) | phases in strict sequence (Royce, 1970); V-model pairs each phase with a test level |
| | Parallel development | general design, then subprojects designed and built in parallel, then integrated |
| RAD | Phased (iterative / incremental) | the system is delivered as a series of versions |
| | [Prototyping](term:prototyping) | analysis, design and implementation repeated in cycles on a working prototype |
| | Throwaway prototyping | prototypes explore unclear parts and are then **discarded** |
| Agile | XP, Scrum | programming-centric, short iterations, little documentation overhead |

- **Waterfall problems:** inflexible partitioning makes changing requirements hard, so it fits only well-understood, stable requirements (and large multi-site engineering projects).
- **Phased drawback:** users work with an intentionally incomplete system — put the most important features in version 1 and manage expectations.
- **Throwaway prototypes** must be discarded: they cannot be tuned for non-functional requirements, are undocumented, degrade through rapid change and miss quality standards.

```mermaid-steps Three ways through the same SDLC phases — step by step
flowchart LR
  subgraph W["Waterfall · strict sequence"]
    direction TB
    w1[Planning]
    w2[Analysis]
    w3[Design]
    w4[Implementation]
    w5([System])
    w1 a0@--> w2
    w2 a1@--> w3
    w3 a2@--> w4
    w4 a3@--> w5
  end
  subgraph P["Prototyping · cycles on a working prototype"]
    direction TB
    p1[Planning]
    p2["Analysis + Design + Implementation"]
    p3([Prototype])
    p4([System])
    p1 b0@--> p2
    p2 b1@--> p3
    p3 b2@-->|"not yet"| p2
    p3 b3@-->|accepted| p4
  end
  subgraph V["Phased · a series of versions"]
    direction TB
    v1(["Version 1 · most important features"])
    v2([Version 2])
    v3([Version 3])
    v1 c0@--> v2
    v2 c1@--> v3
  end
%% step: Every methodology runs through the same SDLC phases — planning, analysis, design, implementation. They differ in how they sequence the phases and how much time each phase gets.
%% step: Waterfall (structured design): the phases follow in strict sequence. Inflexible partitioning makes changing requirements hard, so it fits only well-understood, stable requirements.
  class w1,w2,w3,w4,w5 now
  class a0,a1,a2,a3 hot
  class p1,p2,p3,p4,v1,v2,v3,b0,b1,b2,b3,c0,c1 dim
%% step: Prototyping (RAD): analysis, design and implementation are repeated in cycles on a working prototype until it is accepted.
  class p1,p2,p3,p4 now
  class b0,b1,b2,b3 hot
  class w1,w2,w3,w4,w5,v1,v2,v3,a0,a1,a2,a3,c0,c1 dim
%% step: Phased (RAD): the system is delivered as a series of versions. Users work with an intentionally incomplete system, so version 1 gets the most important features.
  class v1,v2,v3 now
  class c0,c1 hot
  class w1,w2,w3,w4,w5,p1,p2,p3,p4,a0,a1,a2,a3,b0,b1,b2,b3 dim
```

```question q-sa-sdlc-methodologies-001
```

Choosing a methodology depends on: clarity of user requirements, familiarity with the technology, system complexity, reliability needs, short time schedule and schedule visibility.

```question q-sa-sdlc-methodologies-002
```
