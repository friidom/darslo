---
id: sa-project-initiation
title: 'Review: project initiation, system request and feasibility analysis'
examStatus: likely
estMinutes: 25
summary:
  en: 'A review of the planning phase: project initiation and project management. A system request states the business need, and a project champion supports it. Projects may automate (BPA), improve (BPI) or reengineer (BPR) business processes. Feasibility analysis looks at technical, economic and organizational feasibility; economic measures include ROI, the break-even point and discounted cash flow, with NPV > 0 meaning the project is economically acceptable.'
  ru: 'Повторение фазы планирования: инициация проекта и управление проектом. Системный запрос формулирует бизнес-потребность, а куратор проекта (project champion) её поддерживает. Проект может автоматизировать (BPA), улучшать (BPI) или перепроектировать (BPR) бизнес-процессы. Анализ осуществимости рассматривает техническую, экономическую и организационную осуществимость; экономические показатели — ROI, точка безубыточности и дисконтированный денежный поток, причём NPV > 0 означает, что проект экономически приемлем.'
  uz: 'Rejalashtirish bosqichini takrorlash: loyihani boshlash va loyihani boshqarish. Tizim soʻrovi biznes ehtiyojini bayon qiladi, loyiha homiysi (project champion) uni qoʻllab-quvvatlaydi. Loyiha biznes-jarayonlarni avtomatlashtirishi (BPA), yaxshilashi (BPI) yoki qayta loyihalashi (BPR) mumkin. Amalga oshirish imkoniyati tahlili texnik, iqtisodiy va tashkiliy imkoniyatni koʻrib chiqadi; iqtisodiy koʻrsatkichlar — ROI, zararsizlik nuqtasi va diskontlangan pul oqimi, NPV > 0 esa loyiha iqtisodiy jihatdan maqbul ekanini bildiradi.'
terms: [system-request, feasibility-analysis, return-on-investment, net-present-value, break-even-point]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:c10acceb700a023ad0713b20e0f9bc23bb2b9c98c745114fe85af62f4227fb04'
    pages: '1-41'
    note: 'Lecture 3_1 — Project initiation (BPM, system request, technical/economic/organizational feasibility)'
resources:
  - { title: "Net Present Value (NPV) explained", url: "https://www.youtube.com/watch?v=N-lN5xORIwc", kind: "video", author: "The Finance Storyteller" }
  - { title: "Feasibility study", url: "https://en.wikipedia.org/wiki/Feasibility_study", kind: "article", author: "Wikipedia" }
  - { title: "Net present value", url: "https://en.wikipedia.org/wiki/Net_present_value", kind: "article", author: "Wikipedia" }
---

> [!NOTE]
> Midterm material (week 4). The syllabus calls the final "comprehensive", so this review may matter, but the scope is not confirmed. The project-management and staffing lectures for this week were view-only and could not be downloaded.

## Planning phase

1. **Project initiation:** develop or receive a system request; conduct a feasibility analysis (technical, economic, organizational).
2. **Project management:** develop the work plan, staff the project, monitor and control it.

A project starts when someone identifies a **business need**. Business process management (BPM) continuously improves processes and can lead to:

- **Business process automation** — automate existing processes;
- **Business process improvement** — redesign processes to improve workflows;
- **Business process reengineering** — completely revamp the processes.

```mermaid Three levels of BPM: from small process changes to a complete redesign
flowchart LR
  A["Automation<br/>automate existing processes"] --> I["Improvement<br/>redesign the workflow"] --> R["Reengineering<br/>completely revamp"]
  classDef low fill:#eaf6f2,stroke:#237b69,color:#173b70
  classDef mid fill:#dcebf8,stroke:#1d5fb8,color:#173b70
  classDef high fill:#fef3e7,stroke:#b54708,color:#202d3d
  class A low
  class I mid
  class R high
```

## System request

A [system request](term:system-request), usually completed by the project sponsor, describes the business reasons for a system and its expected value. Five elements: **project sponsor, business need, business requirements, business value, special issues**.

```question q-sa-project-initiation-001
```

## [Feasibility analysis](term:feasibility-analysis)

| Dimension | Question | Content |
|---|---|---|
| Technical | "Can we build it?" | a technical risk analysis: can IT design, develop and install it? |
| Economic | "Should we build the system?" | cost–benefit analysis: costs, benefits, future cash flows, financial worth |
| Organizational | "If we build it, will they come?" | acceptance by users; strategic alignment and stakeholder analysis |

Organizational feasibility is often the hardest to assess. Key stakeholders are the **project champion**, system users and organizational management. The champion is a high-level executive (usually the sponsor) who provides time, money and political support; more than one champion is safer.

```mermaid-steps Planning phase step by step: business need → system request → three feasibility questions → project management
flowchart LR
  need(["Business need"])
  req["System request<br/>sponsor · business need · requirements<br/>business value · special issues"]
  tech["Technical<br/>Can we build it?"]
  econ["Economic<br/>Should we build it?"]
  org["Organizational<br/>If we build it, will they come?"]
  pm(["Project management<br/>work plan · staffing · monitoring and control"])
  need e0@--> req
  req e1@--> tech
  req e2@--> econ
  req e3@--> org
  tech e4@--> pm
  econ e5@--> pm
  org e6@--> pm
%% step: A project starts when someone identifies a business need — often through business process management (automation, improvement, reengineering).
  class need now
  class req,tech,econ,org,pm dim
%% step: The project sponsor completes a system request with five elements: sponsor, business need, business requirements, business value, special issues.
  class need done
  class req now
  class e0 hot
  class tech,econ,org,pm dim
%% step: Technical feasibility — "Can we build it?": a technical risk analysis of whether IT can design, develop and install the system.
  class need,req done
  class tech now
  class e1 hot
  class econ,org,pm dim
%% step: Economic feasibility — "Should we build the system?": cost–benefit analysis — costs, benefits, future cash flows, financial worth.
  class need,req,tech done
  class econ now
  class e2 hot
  class org,pm dim
%% step: Organizational feasibility — "If we build it, will they come?": often the hardest. Key stakeholders: the project champion, system users and management.
  class need,req,tech,econ done
  class org now
  class e3 hot
  class pm dim
%% step: Then project management: develop the work plan, staff the project, monitor and control it.
  class need,req,tech,econ,org done
  class pm now
  class e4,e5,e6 hot
```

```mermaid Feasibility analysis — three questions the analyst must answer
mindmap
  root((Feasibility))
    Technical
      Can we build it?
      technical risk analysis
    Economic
      Should we build it?
      ROI · break-even · NPV
    Organizational
      If we build it, will they come?
      champion · users · management
```

### Economic measures

- **[ROI](term:return-on-investment)** $= \dfrac{\text{total benefits} - \text{total costs}}{\text{total costs}}$ — simple but hard to interpret; never the only measure.
- **[Break-even point](term:break-even-point)** (payback): the number of years until cumulative net cash flow recovers the investment.
- **Discounted cash flow:** $PV = \dfrac{\text{amount}}{(1 + r)^n}$ for a cash flow in year $n$ at required rate $r$.
- **[NPV](term:net-present-value)** $=$ PV of benefits $-$ PV of costs. **NPV > 0 → economically acceptable.** ROI and break-even can make a project look acceptable while the NPV shows it is not.

```question q-sa-project-initiation-003
```
