---
id: sa-project-management-tools
title: 'Project management: selection, WBS, Gantt charts, PERT and CPM'
examStatus: likely
estMinutes: 25
summary:
  en: 'Project management is planning and controlling a project so that it meets its time, cost and outcome targets. A work breakdown structure (WBS) lists tasks with duration, status and dependencies and feeds a Gantt chart (bars over time) and a network diagram (nodes and arcs). PERT uses three time estimates per task. The critical path is the longest path through the network, and a delay on it delays the whole project. A traditional WBS decomposes the design too early, has the wrong level of detail and is hard to compare across projects.'
  ru: 'Управление проектом — это планирование и контроль проекта, чтобы он уложился в цели по срокам, стоимости и результату. Иерархическая структура работ (WBS) перечисляет задачи с длительностью, статусом и зависимостями и служит основой для диаграммы Ганта (полосы на шкале времени) и сетевого графика (узлы и дуги). PERT использует три оценки времени для каждой задачи. Критический путь — самый длинный путь в сети, и задержка на нём задерживает весь проект. Традиционная WBS слишком рано декомпозирует проект, имеет неверный уровень детализации и плохо сравнивается между проектами.'
  uz: 'Loyihani boshqarish — loyihani vaqt, xarajat va natija boʻyicha maqsadlarga erishishi uchun rejalashtirish va nazorat qilish. Ishlarning ierarxik tuzilmasi (WBS) vazifalarni davomiylik, holat va bogʻliqliklar bilan sanaydi va Gant diagrammasi (vaqt shkalasidagi chiziqlar) hamda tarmoq diagrammasi (tugunlar va yoylar) uchun asos boʻladi. PERT har bir vazifa uchun uchta vaqt bahosidan foydalanadi. Kritik yoʻl — tarmoqdagi eng uzun yoʻl, undagi kechikish butun loyihani kechiktiradi. Anʼanaviy WBS loyihani juda erta boʻlaklaydi, batafsillik darajasi notoʻgʻri boʻladi va loyihalar oʻrtasida solishtirish qiyin.'
terms: [work-breakdown-structure, workplan, gantt-chart, pert, critical-path-method]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:5b260a5f15fb74cf98aabf6e39df3659d9cbe654d2450ac0210198b951591090'
    note: 'Lecture 4_1 Project Management (viewer notes), slides 6–32 and 46–47'
  - sourceId: 'sha256:d970840ae125ac750d47fd5a4e7f4a3ec68ee306640c4e99af3886c836471988'
    note: 'Syllabus weekly plan: week 4 = Project Management'
resources:
  - { title: "What is a Work Breakdown Structure - WBS? PM in Under 5", url: "https://www.youtube.com/watch?v=akO2Lf1fHmM", kind: "video", author: "Online PM Courses - Mike Clayton" }
  - { title: "Critical Path Method Explained: 5-Minute Guide to CPM", url: "https://www.youtube.com/watch?v=t8FxeZgi2V0", kind: "video", author: "TeamGantt" }
  - { title: "Gantt chart", url: "https://en.wikipedia.org/wiki/Gantt_chart", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Week 4 of the syllabus is Project Management, and the syllabus calls the final "comprehensive". Expect definition questions (WBS, Gantt, PERT, critical path) and "which tool shows what" comparisons.

> [!NOTE]
> This lecture was view-only on E-class. The lesson is built from notes taken while reading it in the E-class viewer; slide numbers refer to that deck.

## Choosing projects

IT departments get far more project requests than they can deliver, so projects must be classified and selected carefully. The slides classify projects by **size, cost, purpose, length, risk, scope and return on investment** (slide 8) and show a four-step selection process: identify potential projects → compare them → analyze the findings → select a project (slide 9).

**Project management** is planning and controlling a project so it finishes within a set time frame, at minimum cost, with the desired outcomes. The project manager is responsible for it; the profession has its own certification (PMP, from the Project Management Institute).

The process runs through five stages (slide 10):

| Stage | Typical work |
|---|---|
| Initiation | define purpose, scope and objectives; identify key stakeholders; create the project charter |
| Planning | create the plan and the work breakdown structure; plan for risks |
| Execution | do the work, build workflows, assign tasks |
| Monitoring & controlling | regular reviews, track progress against KPIs, apply changes |
| Closure | finish deliverables, discuss failures and successes, record lessons learned |

```mermaid Five stages of project management; monitoring runs in parallel with execution
flowchart LR
  I([Initiation]) --> P([Planning]) --> E([Execution]) --> C([Closure])
  E <-.-> M([Monitoring & controlling])
  M -. changes .-> P
```

## Tasks and the workplan

A **task** is a unit of work done by one or more team members (for example, the feasibility analysis). It is described by its name, start and completion dates, assigned person, deliverables, status, priority, resources, and estimated and actual time.

The project manager first identifies the tasks and how long each will take, then organizes them in a [work breakdown structure](term:work-breakdown-structure). The WBS drives the Gantt chart and the network diagram. The [workplan](term:workplan) is a dynamic, sequential list of all tasks needed to finish the project. You can build it by modifying an earlier project's plan or by deriving tasks from the methodology. In agile and object-oriented projects the workplan itself is iterative and incremental.

## Work breakdown structure (WBS)

Top-down: high-level tasks are defined first and broken into subtasks, and the list is numbered hierarchically (1, 1.1, 1.2, …). At a minimum a WBS records for each task:

- its **duration**,
- its **current status** (open, complete),
- its **dependencies** — a task that cannot start until another one is finished.

```mermaid Illustrative WBS: tasks top-down, hierarchical numbering, durations and dependencies
flowchart TD
  P[Project] --> A[1 Planning] & B[2 Analysis] & C[3 Design]
  A --> A1["1.1 Feasibility analysis<br/>3 d"] & A2["1.2 Workplan<br/>2 d · after 1.1"]
  B --> B1["2.1 Interviews<br/>4 d · after 1.2"] & B2["2.2 Use-case model<br/>3 d · after 2.1"] & B3["2.3 UI prototype<br/>2 d · after 1.2"]
  C --> C1["3.1 Design review<br/>1 d · after 2.2, 2.3"]
```

```question q-sa-project-management-tools-001
```

## Gantt chart

A [Gantt chart](term:gantt-chart) is a horizontal bar chart that shows the same information as the WBS, graphically.

- Tasks are rows; time runs across the top in hours, days, weeks or months, depending on project size.
- Each bar's start and end mark when the task begins and ends; bars are filled in as work is completed.
- Keep it to about 20–30 tasks; for more, split into subtasks with their own charts.
- **Milestones** are upside-down triangles or diamonds, **arrows** between bars show dependencies, and names next to bars show who is assigned.

```mermaid The same illustrative WBS as a Gantt chart: rows — tasks, bars — time, diamond — milestone, red — critical path
gantt
  dateFormat YYYY-MM-DD
  axisFormat %d.%m
  tickInterval 2day
  todayMarker off
  section 1 Planning
  1.1 Feasibility analysis :crit, a, 2027-02-01, 3d
  1.2 Workplan             :crit, b, after a, 2d
  section 2 Analysis
  2.1 Interviews           :crit, c, after b, 4d
  2.2 Use-case model       :crit, d, after c, 3d
  2.3 UI prototype         :e, after b, 2d
  section 3 Design
  3.1 Design review        :crit, f, after d e, 1d
  Design approved          :milestone, m, after f, 0d
```

```question q-sa-project-management-tools-002
```

## Network diagram, PERT and CPM

A network diagram lays the tasks out as a flowchart of nodes and arcs. **Nodes** are tasks with their time estimates, and **arcs** are dependencies. A partially completed task gets one diagonal line through its node; a completed task gets crossed lines.

- [PERT](term:pert) (Program Evaluation and Review Technique) is used when task times are uncertain. Instead of one estimate it uses three: **optimistic, most likely and pessimistic**.
- [CPM](term:critical-path-method) (critical path method) finds the **critical path**: the **longest** path from project start to completion. Every task on it is critical. If any of them slips, the whole project slips. Critical tasks are drawn with double borders. CPM can be used with or without PERT.

```mermaid-steps Critical path step by step: compare the paths; the longest (13 days) is critical; the UI prototype has 5 days of slack
flowchart LR
  S([Start]) e0@--> A["1.1 Feasibility<br/>3 d"]
  A e1@--> B["1.2 Workplan<br/>2 d"]
  B e2@--> C["2.1 Interviews<br/>4 d"]
  C e3@--> D["2.2 Use-case model<br/>3 d"]
  D e4@--> F["3.1 Design review<br/>1 d"]
  F e5@--> Z([Finish])
  B e6@--> E["2.3 UI prototype<br/>2 d"]
  E e7@--> F
  classDef crit fill:#fdeceb,stroke:#b42318,stroke-width:3px,color:#202d3d
  classDef critE stroke:#b42318,stroke-width:3px
%% step: A network diagram: nodes are tasks with their time estimates, arcs are dependencies.
%% step: Path through the UI prototype: 1.1 → 1.2 → 2.3 → 3.1 takes 3 + 2 + 2 + 1 = 8 days.
  class A,B,E,F open
  class e0,e1,e6,e7,e5 hot
  class C,D dim
%% step: Path through the interviews: 1.1 → 1.2 → 2.1 → 2.2 → 3.1 takes 3 + 2 + 4 + 3 + 1 = 13 days.
  class A,B,C,D,F open
  class e0,e1,e2,e3,e4,e5 hot
  class E dim
%% step: The critical path is the LONGEST path: 13 days. Every task on it is critical — if any of them slips, the whole project slips.
  class A,B,C,D,F crit
  class e0,e1,e2,e3,e4,e5 critE
  class E dim
%% step: 2.3 UI prototype is not critical: its path takes 8 days, so it has 13 − 8 = 5 days of slack.
  class A,B,C,D,F crit
  class e0,e1,e2,e3,e4,e5 critE
  class E now
```

```question q-sa-project-management-tools-003
```

| Tool | Shows | Best for |
|---|---|---|
| WBS | hierarchy of tasks with duration, status, dependencies | listing and numbering the work |
| Gantt chart | tasks as bars on a time line | communicating status quickly |
| Network diagram (PERT/CPM) | tasks and dependencies as a graph | uncertain estimates; finding the critical path |

## Estimating effort

Project management is about **trade-offs between functionality, time and cost**. Estimation assigns projected values for time and effort. The best estimates come from experience: data from similar projects or from experienced developers. Estimates should be conservative. Recording actual time and effort lets you refine numbers during the project and in the next one.

## Three problems with a traditional WBS

Object-oriented, iterative development needs an evolutionary WBS, because a conventional WBS has three problems (slides 30–32):

1. **It is design-focused.** It forces the system design to be decomposed too early, so you commit to an architecture before the requirements are understood. That is acceptable only when the problem domain is well understood.
2. **Wrong level of detail.** It forces too many levels of detail early on large projects, or allows too few on small ones. Because cost and schedule estimates rest on it, they are often wildly inaccurate.
3. **It is project-specific.** It is hard to compare across projects, so the organization learns little and managers repeat earlier mistakes.

```question q-sa-project-management-tools-004
```

## JIRA (slides 46–47)

JIRA supports Scrum and Kanban boards (a snapshot of progress, with customizable workflow) and business project templates. Issue types:

- **epic** — a big user story that must be broken down;
- **story** — a user story;
- **task** — work needed to reach the team's goal;
- **sub-task** — part of an issue;
- **bug** — a problem that impairs or prevents a product function.

```question q-sa-project-management-tools-005
```

## Key points

- Project management = planning and controlling a project within time, cost and outcome targets.
- WBS (duration, status, dependencies) → Gantt chart (bars over time) and network diagram (nodes and arcs).
- PERT uses three time estimates; the critical path is the longest path, and a delay on it delays the project.
- A traditional WBS decomposes the design too early, has the wrong level of detail, and is hard to compare across projects.
