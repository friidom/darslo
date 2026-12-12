---
id: sa-staffing-environment
title: 'Staffing the project; environment and infrastructure management (CASE, standards)'
examStatus: likely
estMinutes: 20
summary:
  en: 'Average staff equals person-months divided by schedule months; keep teams under 8 to 10 people and use sub-teams beyond that. A jelled team has low turnover, a strong identity, a sense of eliteness, shared ownership and enjoyment. Prefer intrinsic motivation, use money last, and never give everyone the same reward. Team cohesiveness matters more than individual ability; the project charter sets the norms. Upper CASE supports analysis, lower CASE supports design and code generation, I-CASE does both, and the central repository is its core.'
  ru: 'Средний размер команды = человеко-месяцы ÷ срок в месяцах; держите команды меньше 8–10 человек, а сверх этого делите на подкоманды. Сплочённая (jelled) команда отличается низкой текучестью, сильной идентичностью, чувством элитарности, общей ответственностью и удовольствием от работы. Предпочитайте внутреннюю мотивацию, деньги используйте в последнюю очередь и никогда не давайте всем одинаковую награду. Сплочённость команды важнее индивидуальных способностей; устав проекта задаёт нормы. Upper CASE поддерживает анализ, lower CASE — проектирование и генерацию кода, I-CASE — и то и другое, а центральное хранилище (repository) — его ядро.'
  uz: 'Oʻrtacha xodimlar soni = kishi-oylar ÷ muddat (oylarda); jamoalarni 8–10 kishidan kam saqlang, undan oshsa quyi jamoalarga boʻling. Jipslashgan (jelled) jamoa past kadrlar almashinuvi, kuchli oʻziga xoslik, elitalik hissi, umumiy masʼuliyat va ishdan zavq olish bilan ajralib turadi. Ichki motivatsiyani afzal koʻring, pulni oxirgi navbatda ishlating va hech qachon hammaga bir xil mukofot bermang. Jamoaning jipsligi individual qobiliyatdan muhimroq; loyiha nizomi meʼyorlarni belgilaydi. Upper CASE tahlilni, lower CASE loyihalash va kod generatsiyasini, I-CASE ikkalasini qoʻllab-quvvatlaydi, markaziy ombor (repository) esa uning yadrosi.'
terms: [staffing-plan, project-charter, jelled-team, ringelmann-effect, case-tool, case-repository]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:e92b33471255051a2593c7853442eb94864764f5b0ae0e7d2b53393d2bce229e'
    note: 'Lecture 5_1 Staffing the Project and Environment & Infrastructure Management (viewer notes), slides 4–33'
resources:
  - { title: "The Mythical Man-Month Explained: Why Adding People Makes It Later | Big Ideas in 7 Minutes #2", url: "https://www.youtube.com/watch?v=1zQk4Xr2Ba8", kind: "video", author: "Futurelab Studios" }
  - { title: "Brooks's law", url: "https://en.wikipedia.org/wiki/Brooks's_law", kind: "article", author: "Wikipedia" }
  - { title: "Computer-aided software engineering", url: "https://en.wikipedia.org/wiki/Computer-aided_software_engineering", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

This lecture sits in the week 5 section of E-class, before the midterm. Since the final is described as comprehensive, expect short questions on team size, jelled teams, motivation, conflict and CASE tools.

> [!NOTE]
> Built from notes taken while reading the view-only lecture in the E-class viewer. Slide numbers refer to that deck.

## What staffing involves

Staffing the project means:

- deciding how many people to assign;
- matching people's skills to the project's needs;
- motivating them to meet the project's objectives;
- minimizing the conflict that will arise over time.

Deliverables: a [staffing plan](term:staffing-plan) (how many and what kinds of people, and the reporting structure) and a [project charter](term:project-charter) (the project's objectives and rules).

## How many people?

**Average staff = total person-months of effort ÷ optimal schedule.** A 40-person-month project to be finished in 10 months needs on average **4 full-time** staff. The number changes over time as specialists join and leave.

More people does **not** mean proportionally more output: coordination gets harder as the team grows. The slide figure shows communication lines multiplying with team size: 1 line in a two-person team, and a dense web in an eight-person team. Counting every pair gives $n(n-1)/2$, so 8 people have 28 lines.

```mermaid Communication lines n(n−1)/2 grow faster than the team: 8 people already means 28 lines
xychart-beta
  x-axis "Team size n" [2, 3, 4, 5, 6, 7, 8, 9, 10]
  y-axis "Communication lines" 0 --> 50
  bar [1, 3, 6, 10, 15, 21, 28, 36, 45]
```

```mermaid-steps Communication lines step by step: each new person adds a line to every team member
flowchart LR
  p1(("1"))
  p2(("2"))
  p3(("3"))
  p4(("4"))
  p5(("5"))
  p1 l0@--- p2
  p1 l1@--- p3
  p1 l2@--- p4
  p1 l3@--- p5
  p2 l4@--- p3
  p2 l5@--- p4
  p2 l6@--- p5
  p3 l7@--- p4
  p3 l8@--- p5
  p4 l9@--- p5
%% step: 2 people: 2(2 − 1)/2 = **1** communication line.
  class p3,p4,p5 ghost
  class l1,l2,l3,l4,l5,l6,l7,l8,l9 ghost
  class p2 now
  class l0 hot
%% step: 3 people: 3(3 − 1)/2 = **3** communication lines. Every newcomer adds a line to **each** existing member.
  class p4,p5 ghost
  class l2,l3,l5,l6,l7,l8,l9 ghost
  class p3 now
  class l1,l4 hot
%% step: 4 people: 4(4 − 1)/2 = **6** communication lines.
  class p5 ghost
  class l3,l6,l8,l9 ghost
  class p4 now
  class l2,l5,l7 hot
%% step: 5 people: 5(5 − 1)/2 = **10** communication lines.
  class p5 now
  class l3,l6,l8,l9 hot
%% step: The team grows linearly, the lines quadratically: 8 people already have 28. Keep teams under 8–10 people; a bigger project gets sub-teams that talk through a contact at a higher level.
  class p1,p2,p3,p4,p5 open
```

> [!TIP]
> Rule of thumb from the slides: keep teams **under 8–10 people**. If you need more, create sub-teams that each communicate through a contact at a higher level.

```question q-sa-staffing-environment-001
```

The [Ringelmann effect](term:ringelmann-effect) is the tendency for each member's productivity to drop as the group grows. In a tug of war, every participant feels their own effort is not critical.

The staffing plan lists the roles and the reporting structure:
- usually **one project manager**, with a core of analysts;
- a **functional lead** manages a group of analysts;
- a **technical lead** manages programmers and technical staff.

```mermaid A typical reporting structure from a staffing plan
flowchart TD
  PM["Project manager"] --> FL["Functional lead"] & TL["Technical lead"]
  FL --> AN["Analysts"]
  TL --> PR["Programmers and technical staff"]
```

When making assignments, remember that both technical and interpersonal skills matter.

## Jelled teams

According to DeMarco and Lister (*Peopleware*), a [jelled team](term:jelled-team) is so strongly knit that the whole is greater than the sum of its parts. Its five characteristics:

1. **Very low turnover.** Leaving would feel like letting the team down and breaking a bond of trust.
2. **A strong sense of identity**, such as its own name.
3. **A sense of eliteness.**
4. **The team, not any individual, owns the system.** A member who does not produce breaks the bond of trust.
5. **They enjoy their work.** Challenge and learning keep it fun.

The slides also list ten steps toward more productive teams:
- give the team its own shared space, not isolated cubicles;
- try agile methods;
- maximize communication and minimize bureaucracy (daily stand-ups, pair programming, whiteboard design sessions);
- no more lone-ranger heroes;
- let people grow;
- give play and rest time;
- trust the team;
- work iteratively and incrementally;
- use test-first design (write tests before code);
- get a team coach.

```question q-sa-staffing-environment-002
```

## Motivation

Motivation is the number one influence on people's performance.

- **Extrinsic** motivation comes from outside: pay raises, time off, bonuses, the threat of job loss.
- **Intrinsic** motivation comes from inside: wanting to overcome a challenge, do high-quality work, or work with people you trust.

Money should be the **last** resort, because the more often you reward with money, the more people expect it. The slides suggest:
- **20% time** for an idea the employee believes in (Gmail and Google News came from this; start with 10% if 20% seems too much);
- small peer-to-peer **"Now That" awards** of about \$50, given by a colleague rather than a manager;
- an occasional day to work on anything, with a deliverable;
- a high-end development environment;
- work that makes a difference.

Motivational **don'ts** (McConnell):

| Don't | Why |
|---|---|
| assign unrealistic deadlines | few people work hard for an impossible deadline |
| ignore good efforts | people work harder when their work is appreciated |
| create a low-quality product | few people are proud of low quality |
| give everyone the same raise | high performers conclude mediocrity is rewarded |
| make important decisions without the team's input | buy-in matters |
| maintain poor working conditions | lighting, desk space, technology, privacy, resources |

```question q-sa-staffing-environment-003
```

## Handling conflict

**Group cohesiveness** (the attraction members feel to the group and to each other) contributes more to productivity than individual ability or experience.

Start mitigating conflict by defining roles clearly and holding people accountable. A project charter records the team's norms and ground rules: working hours, staff meetings, how members communicate, and how to update the workplan.

Conflict-avoidance strategies (Thamhain & Wilemon):
- define clear plans;
- make sure the team understands why the project matters to the organization;
- develop detailed operating procedures and communicate them;
- develop a project charter;
- make schedule commitments ahead of time;
- forecast other priorities and their possible impact.

## Environment and infrastructure management

- **Environment workflow**: choose the right tools and the standards to follow.
- **Infrastructure management workflow**: choose the appropriate level and type of documentation.

[CASE](term:case-tool) (computer-aided software engineering) is software that automates all or part of the development process:

| Kind | Supports |
|---|---|
| Upper CASE | the analysis workflow: integrated diagrams, information about system components |
| Lower CASE | the design workflow: can generate code for database tables and system functionality |
| Integrated CASE (I-CASE) | both, across the whole development process |

Benefits of CASE:
- tasks are done and changed faster;
- information is centralized and shown in diagrams;
- it can reduce maintenance costs, improve quality and enforce discipline;
- teams can use it to judge the size of changes;
- object-oriented CASE tools support round-trip engineering.

The core of any CASE tool is the [CASE repository](term:case-repository), also called the information repository or data dictionary. It stores diagrams, screen and report designs, and how they fit together. For example, it warns you if a screen shows a field that is missing from the structural model.

```mermaid Kinds of CASE tools with the repository in the centre
flowchart LR
  subgraph I["Integrated CASE (I-CASE) · the whole process"]
    U["Upper CASE<br/>analysis: integrated diagrams"] --> L["Lower CASE<br/>design: generates code"]
  end
  R[("CASE repository<br/>diagrams · screens · reports")]
  U <--> R
  L <--> R
```

```question q-sa-staffing-environment-004
```

**Standards** keep shared work consistent and stop knowledge leaving with people who are reassigned. The slide lists five types:

| Type | Example |
|---|---|
| Documentation | date and project name in every header; deliverables recorded in the project binder |
| Coding | module header with programmer, last update and purpose; indentation; about one comment per five lines |
| Procedural | record task progress every Monday; requirement changes approved by the project manager |
| Specification requirement | program name, purpose, special calculations, business rules, pseudocode, due date |
| User interface design | bold left-justified labels with a colon; tab order top-left to bottom-right; accelerator keys |

```question q-sa-staffing-environment-005
```

## Key points

- Average staff = person-months ÷ schedule; keep teams under 8–10 and use sub-teams beyond that.
- Jelled teams: low turnover, identity, eliteness, shared ownership, enjoyment.
- Prefer intrinsic motivation; money last; never the same reward for everyone.
- Cohesiveness beats individual ability; the project charter sets norms.
- Upper CASE = analysis, lower CASE = design and code generation, I-CASE = both; the repository is the core.
