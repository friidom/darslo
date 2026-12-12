---
id: sa-use-cases
title: 'Use cases: descriptions, diagrams and relationships'
examStatus: likely
estMinutes: 35
summary:
  en: 'A use case describes how an actor uses the system to reach a goal; it is named with a verb–noun phrase. A use-case description lists the primary actor, the importance level and the flows, and can be casual or fully dressed. A use-case diagram shows actors (roles, not people), use cases, associations and the subject boundary. «include» marks behaviour that is always performed; «extend» marks optional behaviour; a business rule stays a rule, not a use case. The model supports traceability to requirements.'
  ru: 'Вариант использования (use case) описывает, как актор использует систему для достижения цели; его называют фразой «глагол — существительное». Описание варианта использования указывает основного актора, уровень важности и потоки событий и бывает кратким (casual) или полным (fully dressed). Диаграмма вариантов использования показывает акторов (роли, а не людей), варианты использования, ассоциации и границу системы. «include» обозначает поведение, которое выполняется всегда; «extend» — необязательное; бизнес-правило остаётся правилом, а не вариантом использования. Модель обеспечивает трассируемость к требованиям.'
  uz: 'Foydalanish holati (use case) aktor maqsadga erishish uchun tizimdan qanday foydalanishini tavsiflaydi; u «feʼl — ot» iborasi bilan nomlanadi. Foydalanish holati tavsifi asosiy aktorni, muhimlik darajasini va hodisalar oqimini koʻrsatadi va qisqa (casual) yoki toʻliq (fully dressed) boʻladi. Foydalanish holatlari diagrammasi aktorlarni (odamlarni emas, rollarni), foydalanish holatlarini, assotsiatsiyalarni va tizim chegarasini koʻrsatadi. «include» doimo bajariladigan xatti-harakatni, «extend» esa ixtiyoriy xatti-harakatni bildiradi; biznes qoidasi foydalanish holati emas, qoida boʻlib qoladi. Model talablarga kuzatiluvchanlikni taʼminlaydi.'
terms: [use-case, actor, subject-boundary, include-relationship, extend-relationship, business-rule]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:82381229e41d42bef2d3877076b5822502e210eebb5df77ee2bde05c7e155d01'
    pages: '13-76'
    note: 'Lecture 8_1 — use-case analysis, use-case descriptions and diagrams, AI-assisted modeling'
  - sourceId: 'sha256:19b126cdc5510e49420c2a4ed7c62589d8647ac2b13407c55b9e14b59ae046ab'
    pages: '8'
    note: 'Practice 1 — modeling task: use-case diagram with 5–7 use cases'
resources:
  - { title: "UML Use Case Diagram Tutorial", url: "https://www.youtube.com/watch?v=zid-MVo7M-E", kind: "video", author: "Lucid Software" }
  - { title: "Use case diagram", url: "https://en.wikipedia.org/wiki/Use_case_diagram", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Drawing a use-case diagram from a text and deciding between «include», «extend» and a plain business rule is the central skill of week 9 and of Practice 1.

## What is a use case?

A [use case](term:use-case) describes a piece of system functionality — a sequence of actions — that gives an observable result of value to an actor. It shows how an event triggers actions by the system and the user. Use cases are written from the user's point of view.

## Use-case description

| Part | Content |
|---|---|
| Overview | name (**verb–noun**, e.g. "Request a chemical"), ID, **primary actor** (usually the trigger), brief description, **importance level**, stakeholders and their interests |
| Relationships | association, include, extend, generalization |
| Preconditions | what must be true before it runs |
| Normal course | main steps, inputs and outputs |
| Alternative courses | other paths that still end in success |
| Exceptions | error conditions |
| Postconditions | final products of the use case |
| Summary inputs and outputs | the major inputs and outputs |

There are **casual** and **fully dressed** formats; the fully dressed one adds alternative courses and summary inputs/outputs.

## Use-case diagram elements

- **[Actor](term:actor)** (stick figure): a **role**, not a specific person; it can also be another system (rectangle with «actor»). A specialized actor inherits from a general one (hollow-triangle line).
- **Use case** (oval): a major process that benefits an actor; verb–noun label.
- **Association** (line): which actors take part in which use cases. It shows participation, not data flow.
- **[Subject boundary](term:subject-boundary)** (box): the scope of the system — use cases inside, actors outside.

```mermaid All elements in one diagram: actors outside the boundary, use cases inside, lines — participation (names are illustrative)
usecase-beta
direction LR
actor Patient
actor NewPatient("New patient")
systemBoundary clinic["Appointment system (subject boundary)"]
  Schedule("Schedule appointment")
  Reschedule("Reschedule appointment")
end
NewPatient --|> Patient
Patient -- Schedule
Patient -- Reschedule
note for Patient "Actor = a role, not a person"
note for NewPatient "Specialized actor inherits from Patient"
note for Schedule "Use case = verb-noun goal"
```

## Relationships: include, extend or a rule?

- **[«include»](term:include-relationship):** the base use case **always** executes the included one — shared, reusable behaviour. Example: *Schedule* and *Reschedule appointment* both include *Check availability*.
- **[«extend»](term:extend-relationship):** **optional** behaviour inserted at an extension point when a condition holds; the base use case is complete without it. Example: *Join waiting list* extends *Schedule appointment* when no slot is free.
- **[Business rule](term:business-rule):** neither. "At most two appointments per day" is a rule inside *Schedule appointment* (with an alternative flow), not a use case.

Mandatory ≠ automatically include; conditional ≠ automatically extend.

```mermaid How to choose: «include», «extend» or a business rule
flowchart TD
  Q{"Is it a separate piece of behaviour<br/>with its own steps?"}
  Q -- "No: a limit, a condition, a check of data" --> R["Business rule<br/>inside the use case + alternative flow"]
  Q -- Yes --> S{"Does the base use case<br/>ALWAYS run it?"}
  S -- "Always (shared, reusable)" --> I["«include»<br/>base → included"]
  S -- "Only if a condition holds;<br/>base is complete without it" --> X["«extend»<br/>extension → base"]
  classDef rule fill:#fef3e7,stroke:#b54708,color:#202d3d
  classDef inc fill:#eaf6f2,stroke:#237b69,color:#173b70
  class R rule
  class I,X inc
```

```question q-sa-use-cases-001
```

```question q-sa-use-cases-002
```

## Building the diagram

Identify use cases: review the requirements definition → identify the subject boundary → identify primary actors and their goals → identify business processes and major use cases → review (split or merge).

```mermaid The order of work on a diagram
flowchart LR
  A["1 · Review the<br/>requirements"] --> B["2 · Subject<br/>boundary"] --> C["3 · Primary actors<br/>and goals"] --> D["4 · Major<br/>use cases"] --> E{"5 · Review:<br/>split or merge?"}
  E -. revise .-> D
  E -- ok --> F(["Draw: use cases → actors → associations → boundary"])
```

Then draw the use cases, place the actors, draw associations, and add the boundary. Quality audit: every actor is an external role, every use case is a recognizable actor goal, no rules or system messages promoted to use cases.

```mermaid-steps Step by step: drawing the doctor-appointment diagram — use cases, actor, associations, boundary, «include», «extend», actor specialization
usecase-beta
direction LR
actor Patient
actor NewPatient("New patient")
systemBoundary clinic["Appointment system"]
  Schedule("Schedule appointment")
  Reschedule("Reschedule appointment")
  Check("Check availability")
  Waiting("Join waiting list")
end
NewPatient --|> Patient
Patient -- Schedule
Patient -- Reschedule
Schedule ..> : include Check
Reschedule ..> : include Check
Waiting ..> : extend Schedule
%% step: Draw the use cases first: each oval is a major process that gives an actor a result of value, labelled verb–noun.
class Patient,NewPatient,Check,Waiting,clinic ghost
%% ghost-edges: 0 1 2 3 4 5
%% step: Place the actor. Patient is a role, not a specific person, and it stays outside the system.
class NewPatient,Check,Waiting,clinic ghost
%% ghost-edges: 0 1 2 3 4 5
%% step: Draw associations: a plain line shows that the actor takes part in the use case. It shows participation, not data flow.
class NewPatient,Check,Waiting,clinic ghost
%% ghost-edges: 0 3 4 5
%% step: Add the subject boundary: the scope of the system — use cases inside, actors outside.
class NewPatient,Check,Waiting ghost
%% ghost-edges: 0 3 4 5
%% step: «include»: Schedule and Reschedule ALWAYS execute Check availability — shared, reusable behaviour. The arrow goes from the base use case to the included one.
class NewPatient,Waiting ghost
%% ghost-edges: 0 5
%% step: «extend»: Join waiting list is OPTIONAL and is inserted only when no slot is free; Schedule is complete without it. The arrow goes from the extension to the base. "At most two appointments per day" stays a business rule inside Schedule, not a use case.
class NewPatient ghost
%% ghost-edges: 0
%% step: A specialized actor: New patient inherits everything Patient can do (hollow-triangle line).
```

> [!TIP]
> Practice 1 (Campus Study Room Reservation): actors Student and Library Coordinator; about 5–7 use cases such as browse rooms, request reservation, change/cancel reservation, join waiting list, maintain room schedule. Rules BR-01…BR-06 (active profile, max two reservations, 60/120 min, 7 days, 60 min notice, one waiting request) stay rules.

## AI-assisted use-case modeling

LLMs can draft PlantUML/Mermaid diagrams from text in seconds, but they invent actors, promote business rules to use cases, miss «include»/«extend» and creep in scope. Use a constrained prompt, audit every element against a justifying sentence (syntactic, semantic, traceability checks), and send targeted corrections instead of regenerating. Link requirements → use cases → acceptance criteria in a **traceability** table.

```question q-sa-use-cases-004
```
