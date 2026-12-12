---
id: sa-design-strategies-architecture
title: 'System design: build, buy or outsource; alternative matrix; physical architecture'
examStatus: likely
estMinutes: 30
summary:
  en: 'Design evolves the analysis models into design models. First choose a design strategy for acquiring the system: custom development, packaged software, or outsourcing (often configuring packaged software). Compare the alternatives in an alternative matrix (alternatives across the top, criteria down the side); a weighted decision matrix scores each alternative against criteria whose weights are agreed with stakeholders. Then design the physical architecture: hardware, software and network, in server-based, client-based or client-server form, usually as a three-tier system (presentation, application logic, data storage). Mobile clients are thin, thick, native, cross-platform or web. Cloud services are IaaS, PaaS and SaaS, with responsibility shared between provider and customer. Non-functional requirements (operational, performance, security, cultural and political) are made measurable and shape these choices.'
  ru: 'Проектирование переводит аналитические модели в проектные. Сначала выбирают стратегию получения системы: собственная разработка, готовое ПО или аутсорсинг (часто — настройка готового ПО). Альтернативы сравниваются в матрице альтернатив (альтернативы — по горизонтали, критерии — по вертикали); взвешенная матрица решений оценивает каждую альтернативу по критериям, веса которых согласовываются с заинтересованными сторонами. Затем проектируется физическая архитектура: аппаратное, программное обеспечение и сеть, в виде серверной, клиентской или клиент-серверной архитектуры, обычно трёхуровневой (представление, логика приложения, хранение данных). Мобильные клиенты бывают тонкими, толстыми, нативными, кросс-платформенными или веб. Облачные сервисы — IaaS, PaaS и SaaS; ответственность делят поставщик и заказчик. Нефункциональные требования (эксплуатационные, производительность, безопасность, культурные и политические) делаются измеримыми и влияют на выбор.'
  uz: 'Loyihalash tahlil modellarini loyiha modellariga aylantiradi. Avval tizimni olish strategiyasi tanlanadi: oʻz ishlab chiqish, tayyor dasturiy taʼminot yoki autsorsing (koʻpincha tayyor dasturni sozlash). Muqobillar muqobillar matritsasida (muqobillar gorizontal, mezonlar vertikal) solishtiriladi; vaznli qaror matritsasi har bir muqobilni mezonlar boʻyicha baholaydi, vaznlar manfaatdor tomonlar bilan kelishiladi. Soʻng jismoniy arxitektura loyihalanadi: apparat, dasturiy taʼminot va tarmoq, serverli, mijozli yoki mijoz-server shaklida, odatda uch qatlamli (taqdimot, ilova mantigʻi, maʼlumotlarni saqlash). Mobil mijozlar yupqa, qalin, native, kross-platforma yoki veb boʻlishi mumkin. Bulut xizmatlari IaaS, PaaS va SaaS; mas’uliyat provayder va mijoz oʻrtasida boʻlinadi. Nofunksional talablar (ekspluatatsion, unumdorlik, xavfsizlik, madaniy va siyosiy) oʻlchanadigan qilinadi va tanlovga taʼsir qiladi.'
terms: [design-strategy, alternative-matrix, decision-matrix, client-server-architecture, three-tier-architecture, thin-client, thick-client, iaas, paas, saas, nonfunctional-requirement]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:cf68624ece19d95a85e513b079a11f874954ed95cabed173fda9323e074dd7e5'
    pages: '1-30, 35-55'
    note: 'Lecture 12-13 "Design" (2026 updated, slides with "2026 SUPPLEMENT" labels). The worked decision matrix (slide 20) is partly in pictures; the weights and the scores were read from the slide text.'
resources:
  - { title: 'NIST Cloud Computing Definition (SP 800-145)', url: 'https://csrc.nist.gov/publications/detail/sp/800-145/final', kind: 'article', author: 'NIST' }
---

## Why it matters for the exam

Design is the step where the analysis models become a buildable plan. Expect three things: choose a design strategy and justify it with a weighted matrix, name the layers and cloud service models, and say how a non-functional requirement changes the architecture. Design answers must be justified from the requirements, not from preference.

> [!NOTE]
> The lecture stresses one rule: set the **weights with stakeholders before scoring**, and explain the evidence behind each score. A matrix whose weights were chosen after the scores is not defensible.

## From analysis to design

Analysis answers "what does the business need?". Design answers "how will the system be built and run?". The design phase has three activities: design the **strategy** (how to acquire the system), design the **actual** components (the physical architecture and the detailed models), and **verify** the design against the analysis models.

## Design strategies

| strategy | what it means | fits when |
| --- | --- | --- |
| **custom development** | the team builds the system | requirements are unique and the team has the skills |
| **packaged software** | buy a ready product and configure it | a standard process exists; time matters |
| **outsourcing** | another company builds or runs it | the team lacks capacity or skills |

In practice these combine: *build, buy, outsource and configure*. The lecture's rule is to select the strategy from the requirements, the budget and the time.

## The alternative matrix and the decision matrix

An **alternative matrix** lists the alternatives across the top and the criteria down the side, with a detailed description in each cell. It makes the options comparable for discussion.

A **decision matrix** adds weights and scores. Worked example (lecture slide 20, criteria and weights):

| criterion | weight | Build | SaaS |
| --- | --- | --- | --- |
| requirement fit | 35% | High | Medium |
| time to deploy | 25% | Low | High |
| data portability | 20% | High | Medium |
| security assurance | 20% | evaluate | evaluate |

Score each alternative per criterion, multiply by the weight, and add up. The stronger scores on the criteria with the largest weights decide the result.

## Physical architecture layer

The physical architecture describes the system's hardware, software and network. Three basic styles:

- **Server-based:** the work happens on a central server; clients are simple terminals.
- **Client-based:** the work happens on each client; the server stores files.
- **Client-server:** clients request services; the server does the shared work. The lecture lists four benefits and several limitations (for example, the server becomes a bottleneck and a single point of failure).

Modern systems usually use a **three-tier** client-server design:

```mermaid Three-tier request path: each tier talks only to its neighbour
flowchart LR
  P["Presentation logic<br/>(browser or app)"] --> A["Application logic<br/>(server rules)"]
  A --> D["Data access logic<br/>and data storage<br/>(database)"]
  D --> A
  A --> P
```

Architectural styles on the slides: monolith, modular monolith and microservices, with middleware and integration between systems.

**Mobile clients** differ in where the logic runs:

| kind | logic | trade-off |
| --- | --- | --- |
| thin client | mostly on the server | little to install, needs the network |
| thick client | mostly on the device | works offline, more to maintain |
| native app | per platform (iOS, Android) | best performance, two code bases |
| cross-platform | one code base | faster to build, some compromise |
| mobile web / RIA | in the browser | no install, depends on the browser |

**Cloud services** (NIST, which the lecture follows):

| model | the provider gives | the customer manages |
| --- | --- | --- |
| **IaaS** (infrastructure) | servers, storage, network | operating system, runtime, applications, data |
| **PaaS** (platform) | the platform to run code | applications and data |
| **SaaS** (software) | the complete application | configuration and data |

The lecture's rule is **shared responsibility**: the provider secures what it runs, the customer secures what it puts on it.

## Non-functional requirements

Operational, performance, security, and cultural and political requirements change the physical architecture. Make them **measurable**: "fast" becomes "95% of page loads under 2 seconds at 500 concurrent users"; "secure" becomes a checklist of controls, such as encryption in transit and role-based access.

```question q-sa-design-strategies-architecture-001
```

```question q-sa-design-strategies-architecture-002
```

```question q-sa-design-strategies-architecture-003
```

```question q-sa-design-strategies-architecture-004
```

## Key points

- Design strategy first: custom development, packaged software or outsourcing (often configure a packaged product).
- Alternative matrix compares options; decision matrix adds weights agreed with stakeholders before scoring.
- Physical architecture: server-based, client-based, client-server; usually three tiers (presentation, application logic, data).
- Mobile: thin vs thick client, native vs cross-platform vs web.
- Cloud: IaaS (infrastructure), PaaS (platform), SaaS (application); responsibility is shared.
- Make non-functional requirements measurable before they drive the architecture.
