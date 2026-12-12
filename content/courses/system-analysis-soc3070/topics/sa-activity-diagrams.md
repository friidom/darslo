---
id: sa-activity-diagrams
title: 'Business process modeling: activity diagrams and BPMN'
examStatus: likely
estMinutes: 30
summary:
  en: 'Business process models show how a business process runs. A UML activity diagram uses actions, control and object flows, decision and merge nodes with guard conditions, fork and join for parallel flows, and two kinds of final node: an activity final ends all flows, a flow final ends only its own flow. Swimlanes show who performs each action. BPMN 2.0 models processes with events, tasks, gateways and pools or lanes. Analysis moves from the as-is process to the to-be process; process mining rebuilds the real process from event logs.'
  ru: 'Модели бизнес-процессов показывают, как выполняется бизнес-процесс. Диаграмма деятельности UML использует действия, потоки управления и объектов, узлы решения и слияния со сторожевыми условиями, разветвление (fork) и соединение (join) для параллельных потоков и два вида конечных узлов: activity final завершает все потоки, flow final — только свой поток. Дорожки (swimlanes) показывают, кто выполняет каждое действие. BPMN 2.0 моделирует процессы событиями, задачами, шлюзами и пулами или дорожками. Анализ идёт от процесса as-is к процессу to-be; process mining восстанавливает реальный процесс по журналам событий.'
  uz: 'Biznes-jarayon modellari biznes-jarayon qanday bajarilishini koʻrsatadi. UML faoliyat diagrammasi harakatlar, boshqaruv va obyekt oqimlari, qoʻriqchi shartli qaror va birlashish tugunlari, parallel oqimlar uchun fork va join hamda ikki xil yakuniy tugundan foydalanadi: activity final barcha oqimlarni, flow final esa faqat oʻz oqimini tugatadi. Yoʻlaklar (swimlanes) har bir harakatni kim bajarishini koʻrsatadi. BPMN 2.0 jarayonlarni hodisalar, vazifalar, shlyuzlar va pul yoki yoʻlaklar bilan modellashtiradi. Tahlil as-is jarayondan to-be jarayonga oʻtadi; process mining haqiqiy jarayonni hodisalar jurnallari asosida tiklaydi.'
terms: [activity-diagram, swimlane, fork-join, bpmn, process-mining]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:82381229e41d42bef2d3877076b5822502e210eebb5df77ee2bde05c7e155d01'
    pages: '77-121'
    note: 'Lecture 8_1 — business process modeling with activity diagrams, BPMN, as-is/to-be, process mining'
resources:
  - { title: "UML 2.0 Activity Diagrams", url: "https://www.youtube.com/watch?v=XFTAIj2N2Lc", kind: "video", author: "Derek Banas" }
  - { title: "Activity diagram", url: "https://en.wikipedia.org/wiki/Activity_diagram", kind: "article", author: "Wikipedia" }
  - { title: "Business Process Model and Notation", url: "https://en.wikipedia.org/wiki/Business_Process_Model_and_Notation", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

The lecture ends with exercises to draw activity diagrams from a narrative (login, certification, insurance system). Know every node symbol and when to use decision/merge versus fork/join.

## Business process models

An [activity diagram](term:activity-diagram) shows how activities combine into a business process, which often cuts across departments. It can model any process, independent of objects. Best practices: model collaboratively first (whiteboards), then document in a modeling tool; a model is an abstraction — leave out minor tasks.

## Elements

| Element | Symbol | Meaning |
|---|---|---|
| Action / activity | rounded rectangle | manual or computerized behaviour (an activity can be decomposed) |
| Object node | rectangle | an object that activities create or change |
| Control flow | solid arrow | path of execution |
| Object flow | solid arrow (through object nodes / pins) | objects passing between activities |
| Initial node | filled circle | start |
| **Activity final** | bull's-eye | ends **all** flows in the activity |
| **Flow final** | circle with an X | ends **only the flow** that reaches it; other parallel flows continue |
| Decision | diamond | one of several paths, each labelled with a **guard condition** |
| Merge | diamond | joins mutually exclusive paths |
| [Fork](term:fork-join) | bar | splits into **parallel** flows (all executed) |
| [Join](term:fork-join) | bar | waits for the parallel flows and continues as one |

> [!CAUTION]
> The lecture corrects its own reference table: per UML 2.5.1 the activity final (bull's-eye) stops everything, the flow final (circle with X) stops one path.

```mermaid-steps The same illustrative process step by step: where the control flow is now — decision with a guard, fork/join, flow final and activity final
flowchart TD
  start(( )):::initial
  receive(Receive request)
  validate(Validate request)
  d{ }
  clarify(Clarify with requester)
  fork[" "]:::bar
  prepare(Prepare document)
  check(Check budget)
  notify(Send notification)
  ff((✕)):::flowfinal
  join[" "]:::bar
  archive(Archive case)
  stop(((" "))):::final
  start e0@--> receive
  receive e1@--> validate
  validate e2@--> d
  d e3@-->|"[incomplete]"| clarify
  clarify e4@--> validate
  d e5@-->|"[complete]"| fork
  fork e6@--> prepare
  fork e7@--> check
  fork e8@--> notify
  notify e9@--> ff
  prepare e10@--> join
  check e11@--> join
  join e12@--> archive
  archive e13@--> stop
  classDef initial fill:#202d3d,stroke:#202d3d
  classDef bar fill:#202d3d,stroke:#202d3d,color:#202d3d
  classDef final fill:#202d3d,stroke:#202d3d,color:#ffffff
  classDef flowfinal fill:#ffffff,stroke:#202d3d,color:#202d3d
%% step: The initial node (filled circle) starts the activity; control flows along the solid arrows.
  class start now
  class e0 hot
  class receive,validate,d,clarify,fork,prepare,check,notify,ff,join,archive,stop dim
%% step: Actions (rounded rectangles) run one after another: Receive request, then Validate request.
  class start done
  class receive,validate now
  class e1,e2 hot
  class d,clarify,fork,prepare,check,notify,ff,join,archive,stop dim
%% step: A decision (diamond): exactly one path is taken, chosen by its guard condition. [incomplete] → Clarify with requester and validate again.
  class start,receive,validate done
  class d,clarify now
  class e3,e4 hot
  class fork,prepare,check,notify,ff,join,archive,stop dim
%% step: [complete] → the fork bar splits the flow into three **parallel** flows — all of them are executed.
  class start,receive,validate,d done
  class fork,prepare,check,notify now
  class e5,e6,e7,e8 hot
  class clarify,ff,join,archive,stop dim
%% step: Send notification reaches a **flow final** (circle with X): only this flow ends; the other parallel flows continue.
  class start,receive,validate,d,fork,notify done
  class ff,prepare,check now
  class e9 hot
  class clarify,join,archive,stop dim
%% step: The join bar waits for the incoming parallel flows — Prepare document and Check budget — and continues as one: Archive case.
  class start,receive,validate,d,fork,notify,ff,prepare,check done
  class join,archive now
  class e10,e11,e12 hot
  class clarify,stop dim
%% step: The **activity final** (bull's-eye) ends all flows in the activity.
  class start,receive,validate,d,fork,prepare,check,notify,ff,join,archive done
  class stop now
  class e13 hot
  class clarify dim
```

Read it like this: the **flow final** ✕ ends only the *notification* path — *Prepare* and *Check* continue, and the **join** waits for both of them. The **activity final** (bull's-eye) at the bottom ends everything.

```question q-sa-activity-diagrams-001
```

**[Swimlanes](term:swimlane)** split the diagram into columns (or rows) to show **who** performs each activity — a role, department or the system.

Five steps to create an activity diagram: choose a business process (e.g. the *Borrow Books* use case) → identify the activities → identify control flows and nodes → identify object flows and nodes → lay out and draw (minimize crossing lines).

```question q-sa-activity-diagrams-002
```

## UML activity diagram vs BPMN

UML activity diagrams suit workflows and use-case logic; **[BPMN](term:bpmn) 2.0** suits end-to-end business processes for business audiences. BPMN's four basic elements: **event** (start, wait, end), **task**, **gateway** (branch, merge, parallel) and **pool / lane** (responsibility). Complex rules fit a **decision table** better than a tangle of branches.

## As-is, to-be and process mining

- **As-is** documents the current process; **to-be** the proposed one. Compare cycle time, error rate, effort, exceptions and quality goals — document the change, not only the drawing.
- **[Process mining](term:process-mining)** uses event logs (case ID, activity, timestamp) to discover how work really happens and check conformance with the intended model — e.g. rework loops like *Validate → Clarify → Validate*.

```question q-sa-activity-diagrams-004
```
