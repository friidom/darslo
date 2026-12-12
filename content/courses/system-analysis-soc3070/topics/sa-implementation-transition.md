---
id: sa-implementation-transition
title: 'Implementation: programming, testing levels, conversion strategies and maintenance'
examStatus: likely
estMinutes: 25
summary:
  en: 'Implementation builds and delivers the system. The project manager assigns programming tasks, coordinates them and manages the schedule. Testing happens in layers: unit tests check one class (black-box tests are driven by CRC cards, state machines and contracts, not by the programmer''s reading of the code), integration tests check that classes that must work together do so, system tests check the whole system (run by analysts, broader in scope), and acceptance tests confirm the system meets the business need (alpha with made-up data, then beta with real data under monitoring). Documentation and training are delivered too. The transition uses a conversion strategy with a migration plan: big bang (all users at once, higher cutover risk), phased or pilot (selected users or modules first), blue-green or canary (traffic shifted gradually), with data migration reconciled and a rollback plan. After release, maintenance and observability continue the cycle.'
  ru: 'Внедрение создаёт и вводит систему в эксплуатацию. Руководитель проекта назначает задачи программирования, координирует их и управляет расписанием. Тестирование идёт по уровням: модульные тесты проверяют один класс (чёрный ящик строится по CRC-карточкам, конечным автоматам и контрактам, а не по прочтению кода программистом), интеграционные — что классы, которые должны работать вместе, работают без ошибок, системные — всю систему (проводят аналитики, охват шире), приёмочные — что система решает бизнес-задачу (альфа на вымышленных данных, затем бета на реальных под наблюдением). Выпускаются также документация и обучение. Переход использует стратегию перехода и план миграции: «большой взрыв» (все пользователи сразу, выше риск), поэтапный или пилотный (сначала выбранные пользователи или модули), сине-зелёный или канареечный (трафик переводится постепенно); данные мигрируют с сверкой, есть план отката. После запуска продолжаются сопровождение и наблюдаемость.'
  uz: 'Amalga oshirish tizimni yaratadi va joriy etadi. Loyiha rahbari dasturlash vazifalarini belgilaydi, muvofiqlashtiradi va jadvalni boshqaradi. Sinov darajalar boʻyicha oʻtadi: modul sinovlari bitta sinfni tekshiradi (qora quti CRC kartalar, holatlar mashinalari va shartnomalar asosida tuziladi, dasturchining kodni talqini asosida emas), integratsiya sinovlari birgalikda ishlashi kerak boʻlgan sinflarni, tizim sinovlari butun tizimni (tahlilchilar oʻtkazadi, qamrovi kengroq), qabul sinovlari esa tizim biznes ehtiyojini qondirishini tekshiradi (alfa sun’iy maʼlumotlarda, soʻng beta real maʼlumotlarda kuzatuv ostida). Oʻtish konversiya strategiyasi va migratsiya rejasi bilan amalga oshiriladi: katta portlash (hamma foydalanuvchilar bir vaqtda, xavf yuqori), bosqichma-bosqich yoki pilot (avval tanlangan foydalanuvchilar yoki modullar), koʻk-yashil yoki kanareyka (trafik asta-sekin oʻtkaziladi); maʼlumotlar solishtirib koʻchiriladi va orqaga qaytish rejasi boʻladi.'
terms: [unit-test, integration-test, system-test, acceptance-test, conversion-strategy, migration-plan, rollback-plan]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:2d118c9853e82fc651283cc6681c1283117ec92be2f0b4a31f0626a0ce4561c3'
    pages: '1-40'
    note: 'Lecture 14 "Implementation" (2026 updated). The conversion-strategy characteristics table and the error discovery chart are pictures and were not read in detail.'
  - sourceId: 'sha256:bd0f4319fa99785d291e3de2e724aad05904fb7f1952d935e4ad04776efb04c9'
    pages: '1-46'
    note: 'Lecture 14 Implementation PDF version (49 slides, 2026 supplement): slides 1-12 match the pptx; 13-46 cover testing, documentation, transition, conversion strategies and maintenance; 47-49 (AI-assisted coding, mini-lab, references) not cited here'
resources:
  - { title: 'Continuous Delivery (Jez Humble, David Farley) — overview', url: 'https://continuousdelivery.com/', kind: 'article', author: 'Humble & Farley' }
---

## Why it matters for the exam

Expect a question on which test level checks what, a conversion strategy chosen from a risk profile, and the parts of a migration plan. The implementation phase is also where the earlier models pay off: CRC cards, state machines and contracts become the test cases.

## Managing the programming process

The project manager assigns programming tasks to people, coordinates the work between them, and manages the schedule. In modern teams the delivery is a continuous loop: build, test, release, observe. The lecture's mini-lab is releasing a room-booking feature through that loop.

## Testing in four layers

| level | checks | who runs it | how the tests are built |
| --- | --- | --- | --- |
| **unit** | one class | programmers | black-box tests from the CRC card, state machine and contract of the class (each specification item becomes a test); white-box tests from method specifications |
| **integration** | a set of classes that must work together | programmers | the interactions of the sequence and communication diagrams |
| **system** | the whole system, all classes together | systems analysts | broader than integration; the use cases |
| **acceptance** | the business need is met | users with the team | **alpha** with made-up data, then **beta** with real data under careful monitoring |

Acceptance testing checks business outcomes, not merely the presence of features. Error discovery rates are highest in the earlier levels: find defects early and cheaply.

> [!CAUTION]
> The lecture's black-box rule matters: tests come from the **specification** (the CRC card, the state machine, the contract), not from what the programmer thinks the code does. A test written from the code only checks what the code already does.

## Documentation and the transition

Implementation also delivers **documentation** (for users and maintainers) and **training**. The transition to the new system needs a **migration plan** with these elements: the conversion strategy, data migration, training and adoption, the schedule, and the rollback plan.

| strategy | what happens | risk |
| --- | --- | --- |
| **big bang** | every user switches at once | simple, but the cutover risk is highest |
| **phased / pilot** | selected users or modules first; feedback is inspected before the rest | lower risk; the two systems may run side by side for a time |
| **blue–green / canary** | traffic moves to the new version gradually; the old one stays for rollback | low risk when rollback is possible |
| **parallel operation** | old and new run together; results are compared | safe, but expensive and needs reconciliation |

Choose the approach from the **risk profile**. The lecture adds three rules: data migration needs reconciliation (the old and new data must agree), the plan must include rollback with predefined triggers, and adoption must be motivated (people use what they see as useful).

```question q-sa-implementation-transition-001
```

```question q-sa-implementation-transition-002
```

```question q-sa-implementation-transition-003
```

```question q-sa-implementation-transition-004
```

## After implementation

**Maintenance** covers change, corrections and continuous security. **Observability** (logs, metrics, alerts) tells the team what to watch after release. A rollback is only useful if its trigger and thresholds were defined before the release.

## Key points

- Four test levels: unit (one class), integration (classes together), system (whole system, analysts), acceptance (alpha, beta).
- Unit tests come from the specification (CRC card, state machine, contract), not from reading the code.
- Conversion strategies: big bang, phased/pilot, blue–green/canary, parallel; choose from the risk profile.
- A migration plan covers data reconciliation, training, schedule and rollback with predefined triggers.
