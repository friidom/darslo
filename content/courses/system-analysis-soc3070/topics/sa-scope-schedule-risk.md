---
id: sa-scope-schedule-risk
title: 'Managing scope, schedule and risk (scope creep, timeboxing, missed deadlines)'
examStatus: likely
estMinutes: 25
summary:
  en: 'Scope creep is the most common cause of cost and schedule overruns; control it by fixing requirements early, admitting only necessary changes and timeboxing. Timeboxing fixes the delivery date, builds the core functions, postpones the rest and iterates. A good plan allows a margin of error of 100% for cost and 25% for schedule. When a date is missed, keeping the plan is high risk, adding the lost time is moderate risk, and adding the same percentage is low risk. A risk assessment records the likelihood, impact and ways to address each risk.'
  ru: 'Расползание объёма (scope creep) — самая частая причина перерасхода бюджета и сроков; его контролируют, фиксируя требования рано, принимая только необходимые изменения и используя тайм-боксинг. Тайм-боксинг фиксирует дату сдачи, реализует ключевые функции, откладывает остальное и повторяет цикл. Хороший план допускает погрешность 100% по стоимости и 25% по срокам. Если срок сорван, не менять план — высокий риск, добавить потерянное время — умеренный, добавить тот же процент — низкий. Оценка рисков фиксирует для каждого риска вероятность, влияние и способы реагирования.'
  uz: 'Koʻlamning oʻsib ketishi (scope creep) — byudjet va muddatlardan oshib ketishning eng keng tarqalgan sababi; uni talablarni erta qatʼiylashtirish, faqat zarur oʻzgarishlarni qabul qilish va timeboxing orqali nazorat qilinadi. Timeboxing topshirish sanasini qatʼiylashtiradi, asosiy funksiyalarni quradi, qolganini keyinga qoldiradi va takrorlaydi. Yaxshi reja xarajat boʻyicha 100% va muddat boʻyicha 25% xatolik chegarasiga ega. Muddat oʻtkazib yuborilsa, rejani oʻzgartirmaslik — yuqori xavf, yoʻqotilgan vaqtni qoʻshish — oʻrtacha xavf, xuddi shu foizni qoʻshish — past xavf. Xavflarni baholash har bir xavf uchun ehtimollik, taʼsir va unga qarshi choralarni qayd etadi.'
terms: [scope-creep, timeboxing, risk-management, return-on-investment, break-even-point, net-present-value]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:5b260a5f15fb74cf98aabf6e39df3659d9cbe654d2450ac0210198b951591090'
    note: 'Lecture 4_1 Project Management (viewer notes), slides 2–5 and 33–45'
  - sourceId: 'sha256:e92b33471255051a2593c7853442eb94864764f5b0ae0e7d2b53393d2bce229e'
    note: 'Lecture 5_1 (viewer notes), review questions on slides 2–3'
  - sourceId: 'sha256:c10acceb700a023ad0713b20e0f9bc23bb2b9c98c745114fe85af62f4227fb04'
    pages: '26-32'
    note: 'Lecture 3_1: ROI, break-even point and NPV formulas used in the worked example'
resources:
  - { title: "Scope Creep and How to Avoid It (12 Minutes)", url: "https://www.youtube.com/watch?v=UQwxTTRdCRg", kind: "video", author: "Business Microlearning" }
  - { title: "Scope creep", url: "https://en.wikipedia.org/wiki/Scope_creep", kind: "article", author: "Wikipedia" }
  - { title: "Timeboxing", url: "https://en.wikipedia.org/wiki/Timeboxing", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

The week 4 lecture ends with scope, schedule and risk, and the week 5 lecture opens with review questions on exactly these points: the most common cause of overruns, margins of error, and what to do when a deadline is missed. The deck also opens with four practice tasks (titled "Q1 V1–V4") that combine a methodology sketch with an ROI/BEP/NPV calculation.

> [!NOTE]
> Built from notes taken while reading the view-only lecture in the E-class viewer. Slide numbers refer to that deck.

## Scope creep

[Scope creep](term:scope-creep) happens when new requirements are added **after** the project scope was defined and frozen. It is the **most common reason for schedule and cost overruns**. It usually appears once the project is under way, so careful up-front planning does not protect you from it. Typical causes:

- users suddenly see what the new system could do and ask for more functionality;
- developers discover interesting capabilities and become attached to them;
- a senior manager decides the system should also support a new strategy.

The project manager must manage changes to keep scope creep down (slide 45):

- identify all requirements at the outset;
- allow only changes that are absolutely necessary;
- carefully examine the impact of each suggested change;
- delay some changes to future enhancements;
- use timeboxing.

```question q-sa-scope-schedule-risk-001
```

## Timeboxing

Most projects are **task-oriented**: the more tasks and requirements, the longer the project. [Timeboxing](term:timeboxing) is **time-oriented**: meeting the deadline matters more than delivering every function. Steps (slide 35):

1. Set the date for system delivery.
2. Prioritize the functionality that must be included.
3. Build the core of the system (the most important functionality).
4. Postpone functionality that cannot be delivered within the time frame.
5. Deliver the system with the core functionality.
6. Repeat steps 3–5 to add refinements and enhancements.

```mermaid Timeboxing: the date is fixed, the amount of functionality changes
flowchart LR
  s1["1 · Set the<br/>delivery date"] --> s2["2 · Prioritize<br/>must-have functions"] --> s3["3 · Build<br/>the core"] --> s4["4 · Postpone what<br/>does not fit"] --> s5(["5 · Deliver the<br/>core system"])
  s5 -. "6 · repeat 3–5" .-> s3
```

```question q-sa-scope-schedule-risk-002
```

## Refining estimates: the hurricane model

Early estimates are necessarily rough and become more specific as the product is better defined, the way hurricane forecasts improve as the storm approaches. According to the slide, a well-done plan prepared at the end of inception still has a **100% margin of error for cost** and a **25% margin of error for schedule**.

> [!TIP]
> Week 5 review question: a plan estimates **\$50,000 and 20 weeks**. With the 100% / 25% margins the realistic range is **\$0 to \$100,000** and **15 to 25 weeks**.

```question q-sa-scope-schedule-risk-003
```

## When a schedule date is missed

If the team is ahead of schedule, most managers move the intermediate deadlines earlier but keep the promised completion date. When the team is **late**, the slides give three responses (slides 40–41):

| Assumption about the rest of the project | Action | Risk |
|---|---|---|
| It is simpler than the late part, and simpler than originally believed, so lost time can be made up | Do not change the schedule | **High** |
| It is simpler than the late part and no more complex than originally estimated, so lost time cannot be made up but no more will be lost | Extend the whole schedule by the **amount of time** you are behind (2 weeks late → move the remaining dates 2 weeks; padded time may absorb it) | **Moderate** |
| It is as complex as the late part: the original estimates were too optimistic | Extend the whole schedule by the **percentage** you are behind (2 weeks late on an 8-week part → +25% on all remaining estimates); if the new date is unacceptable to the sponsor, reduce scope | **Low** |

```mermaid The team is late: the right action depends on what the rest of the project turns out to be
flowchart TD
  L{"The team is late.<br/>What is the rest of the project like?"}
  L -- "simpler than believed:<br/>lost time can be made up" --> A["Do not change the schedule<br/>risk: HIGH"]
  L -- "no more complex than estimated:<br/>no more time will be lost" --> B["Add the AMOUNT of time behind<br/>2 weeks late → +2 weeks<br/>risk: MODERATE"]
  L -- "as complex as the late part:<br/>estimates were too optimistic" --> C["Add the same PERCENTAGE<br/>2 of 8 weeks late → +25 %<br/>risk: LOW"]
  classDef high fill:#fdeceb,stroke:#b42318,color:#202d3d
  classDef mod fill:#fef3e7,stroke:#b54708,color:#202d3d
  classDef low fill:#eaf6f2,stroke:#237b69,color:#202d3d
  class A high
  class B mod
  class C low
```

```question q-sa-scope-schedule-risk-004
```

```question q-sa-scope-schedule-risk-005
```

## Risk management

[Risk management](term:risk-management) is assessing and addressing the risks of developing a project. Sources of risk include weak personnel, scope creep, poor design and overly optimistic estimates. The slide shows risk management as a cycle: awareness → identify → evaluate → controls → implement → monitor.

```mermaid The risk management cycle from the slide
flowchart LR
  a([Awareness]) --> i([Identify]) --> e([Evaluate]) --> c([Controls]) --> m([Implement]) --> o([Monitor])
  o -. next round .-> a
```

A **risk assessment** document lists, for each risk:

- the risk itself;
- its likelihood;
- its potential impact on the project;
- ways to address it.

Example from the slide: the team has never programmed in Java, so the likelihood is high and programming may take 50% longer. The response is to provide Java training up front and bring in outside Java expertise for the early programming.

```question q-sa-scope-schedule-risk-006
```

## Practice: the "Q1" cash-flow tasks

Slides 2–5 give four variants. Each asks you to depict a methodology (phased, waterfall, parallel, phased) and to compute ROI, break-even point and NPV over a 3-year life. The formulas are from lecture 3_1 ([ROI](term:return-on-investment), [BEP](term:break-even-point), [NPV](term:net-present-value)).

Worked variant V3, at a 15% rate of return. The slide does not say when each cash flow occurs. **Assumption:** development costs are spent in year 0, and operating costs and benefits recur in each of years 1–3.

| | Year 0 | Year 1 | Year 2 | Year 3 |
|---|---|---|---|---|
| Development costs (40k + 50k + 30k) | 120,000 | | | |
| Operating costs (20k + 10k + 10k) | | 40,000 | 40,000 | 40,000 |
| Benefits (60k + 40k + 30k) | | 130,000 | 130,000 | 130,000 |
| Net cash flow | −120,000 | 90,000 | 90,000 | 90,000 |
| Cumulative | −120,000 | −30,000 | 60,000 | 150,000 |

- **ROI** $= \dfrac{\text{total benefits} - \text{total costs}}{\text{total costs}} = \dfrac{390{,}000 - 240{,}000}{240{,}000} = 62.5\%$.
- **BEP**: the cumulative flow turns positive during year 2, so BEP $= 1 + \dfrac{30{,}000}{90{,}000} \approx 1.33$ years.
- **NPV**: $\sum_{n=1}^{3} \dfrac{90{,}000}{1.15^n} - 120{,}000 \approx 205{,}490 - 120{,}000 \approx 85{,}490 > 0$ (dollars), so the project is economically acceptable at 15%.

```mermaid-steps Variant V3 step by step: cumulative cash flow by year (thousand $) and the break-even point BEP = 1 + 30/90 ≈ 1.33 years
flowchart LR
  y0["Year 0<br/>−120"]
  y1["Year 1<br/>−30"]
  be(("BEP<br/>≈ 1.33 y"))
  y2["Year 2<br/>+60"]
  y3["Year 3<br/>+150"]
  y0 e0@-->|"+90"| y1
  y1 e1@-->|"+30 of year 2's 90"| be
  be e2@-->|"+60"| y2
  y2 e3@-->|"+90"| y3
  classDef neg fill:#fdeceb,stroke:#b42318,color:#202d3d
  classDef pos fill:#eaf6f2,stroke:#237b69,color:#202d3d
  classDef be fill:#fef3e7,stroke:#b54708,color:#202d3d
  class y0,y1 neg
  class y2,y3 pos
  class be be
%% step: Year 0: development costs 40k + 50k + 30k = 120k are spent. Cumulative cash flow: −120 (thousand $).
  class y1,be,y2,y3,e0,e1,e2,e3 ghost
%% step: Year 1: benefits 130k − operating costs 40k = net +90. Cumulative: −120 + 90 = −30 — still negative.
  class be,y2,y3,e1,e2,e3 ghost
  class e0 hot
%% step: Year 2: another +90 → cumulative +60. The flow turns positive **during** year 2.
  class be,y3,e3 ghost
  class e1,e2 hot
  class y2 now
%% step: Break-even point: at the end of year 1 we still miss 30 of year 2's 90, so BEP = 1 + 30/90 ≈ **1.33 years**.
  class y3,e3 ghost
  class be now
  class e1 hot
%% step: Year 3: cumulative +150. ROI = (390k − 240k) / 240k = 62.5 %; NPV at 15 % ≈ 85,490 > 0 — economically acceptable.
  class e3 hot
```

```question q-sa-scope-schedule-risk-007
```

## Key points

- Scope creep is the most common cause of overruns; control it by fixing requirements early, admitting only necessary changes and timeboxing.
- Timeboxing: fix the date, build the core, postpone the rest, iterate.
- Margins of error for a good plan: 100% for cost, 25% for schedule.
- Missed date: no change = high risk; add the lost time = moderate risk; add the same percentage = low risk.
- A risk assessment records each risk's likelihood, impact and ways to address it.
