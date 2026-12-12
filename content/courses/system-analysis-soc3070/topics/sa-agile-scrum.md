---
id: sa-agile-scrum
title: 'Review: Agile manifesto, Scrum, Kanban and DevOps'
examStatus: likely
estMinutes: 25
summary:
  en: 'A review of agile methods. The Agile Manifesto values individuals and interactions, working software, customer collaboration and responding to change. The Scrum team has a Product Owner, the Development Team and a Scrum Master; all events are time-boxed. The artifacts are the Product Backlog, the Sprint Backlog and the Increment, with a shared Definition of Done. Kanban limits work in progress (WIP limits); DevOps rests on collaboration, automation and customer-centric action.'
  ru: 'Повторение гибких методов. Agile-манифест ценит людей и взаимодействие, работающий продукт, сотрудничество с заказчиком и готовность к изменениям. Scrum-команда состоит из Product Owner, команды разработки и Scrum Master; все события ограничены по времени. Артефакты — Product Backlog, Sprint Backlog и инкремент с общим определением готовности (Definition of Done). Kanban ограничивает незавершённую работу (WIP limits); DevOps опирается на сотрудничество, автоматизацию и ориентацию на заказчика.'
  uz: 'Moslashuvchan (agile) usullarni takrorlash. Agile manifesti shaxslar va oʻzaro taʼsirni, ishlaydigan dasturni, buyurtmachi bilan hamkorlikni va oʻzgarishlarga javob berishni qadrlaydi. Scrum jamoasi Product Owner, ishlab chiqish jamoasi va Scrum Master dan iborat; barcha tadbirlar vaqt bilan cheklangan. Artefaktlar — Product Backlog, Sprint Backlog va Increment, umumiy tayyorlik taʼrifi (Definition of Done) bilan. Kanban tugallanmagan ishni cheklaydi (WIP limits); DevOps hamkorlik, avtomatlashtirish va buyurtmachiga yoʻnaltirilgan harakatga tayanadi.'
terms: [agile-manifesto, scrum, sprint, product-backlog, kanban, devops]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:31f27c5e33223d28258a4f3d502eefedd620fdb82f35baa95fa656103082b816'
    pages: '1-63'
    note: 'Lecture 2_1_2 — Agile (manifesto, Scrum team/events/artifacts, Kanban, DevOps)'
resources:
  - { title: "Introduction to Scrum - 7 Minutes", url: "https://www.youtube.com/watch?v=9TycLR0TqFA", kind: "video", author: "Uzility" }
  - { title: "What is Kanban? | Explained for Beginners in 6 Minutes", url: "https://www.youtube.com/watch?v=vU1Qp3dwnQs", kind: "video", author: "Businessmap" }
  - { title: "Manifesto for Agile Software Development", url: "https://agilemanifesto.org/", kind: "article", author: "agilemanifesto.org" }
  - { title: "The Scrum Guide", url: "https://scrumguides.org/scrum-guide.html", kind: "article", author: "Ken Schwaber, Jeff Sutherland" }
---

> [!NOTE]
> Midterm material (week 3). The syllabus calls the final "comprehensive", so this review may matter, but the scope is not confirmed.

## Agile manifesto

The [Agile manifesto](term:agile-manifesto) values:

- **Individuals and interactions** over processes and tools
- **Working software** over comprehensive documentation
- **Customer collaboration** over contract negotiation
- **Responding to change** over following a plan

"While there is value in the items on the right, we value the items on the left more." Working software is the primary measure of progress; iterations are 1–4 weeks. User stories: *As a ⟨role⟩ I want ⟨function⟩ so that ⟨benefit⟩*.

## Scrum

[Scrum](term:scrum) (Jeff Sutherland, Ken Schwaber) is a framework for complex adaptive problems.

**Scrum team** — self-organizing and cross-functional:

- **Product Owner:** maximizes product value, manages the Product Backlog; the **only** one who can cancel a Sprint.
- **Development Team:** builds a "Done" increment each Sprint; self-organizing, typically 5–9 people.
- **Scrum Master:** promotes Scrum and serves the Product Owner, the team and the organization.

**Events** (all time-boxed):

| Event | Time-box (1-month Sprint) | Purpose |
|---|---|---|
| [Sprint](term:sprint) | ≤ 1 month, fixed length | container; produces a potentially releasable increment |
| Sprint Planning | ≤ 8 hours | what can be delivered, and how |
| Daily Scrum | 15 minutes | plan the next 24 hours towards the Sprint Goal |
| Sprint Review | — | inspect the increment with stakeholders, adapt the backlog |
| Sprint Retrospective | ≤ 3 hours | inspect how the team worked; plan improvements |

**Artifacts:** [Product Backlog](term:product-backlog) (ordered list of all desired work, owned by the Product Owner), Sprint Backlog (selected items + plan; team members sign up, work is never assigned), Increment, and a shared **Definition of Done**.

```mermaid-steps One Sprint step by step: events, artifacts and where the Product Owner works
flowchart TB
  PB[("Product Backlog<br/>ordered · owned by PO")]
  SP["Sprint Planning · ≤ 8 h"]
  SB["Sprint Backlog · team signs up"]
  work(["Sprint · ≤ 1 month, fixed length<br/>build the increment"])
  daily(("Daily Scrum<br/>15 min"))
  inc(["Increment<br/>meets Definition of Done"])
  review["Sprint Review · with stakeholders"]
  retro["Retrospective · ≤ 3 h"]
  PB e0@--> SP
  SP e1@--> SB
  SB e2@--> work
  work e3@--> daily
  daily e4@--> work
  work e5@--> inc
  inc e6@--> review
  review e7@--> retro
  retro e8@-. next Sprint .-> SP
  review e9@-. adapt .-> PB
%% step: Product Backlog: the ordered list of all desired work, owned by the Product Owner.
  class PB now
  class SP,SB,work,daily,inc,review,retro dim
%% step: Sprint Planning (≤ 8 hours for a 1-month Sprint): what can be delivered in this Sprint, and how.
  class SP now
  class e0 hot
  class PB,SB,work,daily,inc,review,retro dim
%% step: Sprint Backlog: the selected items plus a plan. Team members sign up — work is never assigned.
  class SB now
  class e1 hot
  class PB,SP,work,daily,inc,review,retro dim
%% step: The Sprint (≤ 1 month, fixed length): the team builds the increment; every day a 15-minute Daily Scrum plans the next 24 hours towards the Sprint Goal.
  class work,daily now
  class e2,e3,e4 hot
  class PB,SP,SB,inc,review,retro dim
%% step: Increment: a potentially releasable result that meets the shared Definition of Done.
  class inc now
  class e5 hot
  class PB,SP,SB,work,daily,review,retro dim
%% step: Sprint Review: inspect the increment with stakeholders and adapt the Product Backlog.
  class review,PB now
  class e6,e9 hot
  class SP,SB,work,daily,inc,retro dim
%% step: Sprint Retrospective (≤ 3 hours): inspect how the team worked and plan improvements. Then the next Sprint starts with Sprint Planning.
  class retro,SP now
  class e7,e8 hot
  class PB,SB,work,daily,inc,review dim
```

```question q-sa-agile-scrum-001
```

## Kanban and DevOps

**[Kanban](term:kanban)** ("visual board", from Toyota): visualize the workflow as columns of cards and set **WIP limits** — the maximum work allowed in each state — so bottlenecks show up early.

```mermaid Kanban board: columns are states, the WIP limit keeps extra work out, and the bottleneck is visible at once
flowchart LR
  subgraph todo["To do"]
    direction TB
    t1[Card] ~~~ t2[Card] ~~~ t3[Card]
  end
  subgraph doing["In progress · WIP limit 2"]
    direction TB
    d1[Card] ~~~ d2[Card]
  end
  subgraph done["Done"]
    direction TB
    r1[Card]
  end
  todo --> doing --> done
```

**[DevOps](term:devops)** is a set of practices, tools and a cultural philosophy that automate and integrate the processes between development and IT operations. Key principles on the slides include **collaboration** (one team owns a feature from idea to delivery), **automation** of as much of the lifecycle as possible, and **customer-centric action** with short feedback loops; benefits are technical, cultural and business.

```question q-sa-agile-scrum-003
```
