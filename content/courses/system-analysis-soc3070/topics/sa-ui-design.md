---
id: sa-ui-design
title: 'User interface design: principles, usability and the interface structure diagram'
examStatus: likely
estMinutes: 25
summary:
  en: 'A user interface has three fundamental parts: input (how users give data and commands), output (how the system shows results), and navigation (how users move between screens and tasks). Requirements drive UI design, so the analyst starts from the users and the requirements. The process has five components: understand the users, organize the interface (journey map to interface structure), define UI standards and design systems, prototype with wireframes at a chosen fidelity, and evaluate and test with users. Usability must be specified as measurable outcomes. The interface structure diagram (ISD) shows which screens exist and how they connect; each screen is a three-section rectangle (ID, name, related DFD process). The ISD answers which screens exist; a site map answers how information is organized; a user flow answers how a task is completed.'
  ru: 'Пользовательский интерфейс имеет три основные части: ввод (как пользователь передаёт данные и команды), вывод (как система показывает результаты) и навигацию (как пользователь переходит между экранами и задачами). Интерфейс определяют требования, поэтому аналитик начинает с пользователей и требований. Процесс включает пять частей: понять пользователей, организовать интерфейс (от карты пути к структуре интерфейса), задать стандарты UI и дизайн-систему, создать прототипы (wireframes) выбранной точности, оценить и протестировать с пользователями. Удобство использования задаётся измеримыми результатами. Диаграмма структуры интерфейса (ISD) показывает, какие экраны есть и как они связаны; каждый экран — прямоугольник из трёх частей (ID, название, связанный процесс DFD). ISD отвечает на вопрос «какие экраны существуют», карта сайта — «как организована информация», пользовательский поток — «как выполняется задача».'
  uz: 'Foydalanuvchi interfeysining uchta asosiy qismi bor: kiritish (foydalanuvchi maʼlumot va buyruqlarni qanday beradi), chiqarish (tizim natijalarni qanday koʻrsatadi) va navigatsiya (foydalanuvchi ekranlar va vazifalar orasida qanday oʻtadi). Interfeysni talablar belgilaydi, shuning uchun tahlilchi foydalanuvchilar va talablardan boshlaydi. Jarayon besh qismdan iborat: foydalanuvchilarni tushunish, interfeysni tashkil etish (sayohat xaritasidan interfeys tuzilmasigacha), UI standartlari va dizayn-tizimni belgilash, tanlangan aniqlikdagi prototiplar (wireframe) yaratish, foydalanuvchilar bilan baholash va sinash. Foydalanish qulayligi oʻlchanadigan natijalar bilan belgilanadi. Interfeys tuzilma diagrammasi (ISD) qaysi ekranlar borligini va ular qanday bogʻlanganini koʻrsatadi; har bir ekran uchta boʻlimli toʻrtburchak (ID, nom, bogʻliq DFD jarayoni).'
terms: [user-interface, usability, interface-structure-diagram, wireframe, wcag, three-click-rule]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:9c3944a9a1589fe6dff4a34f0eb128f6e55d6072097f18272cf4edf4d9c1a6dc'
    pages: '1-50'
    note: 'Lecture 13 "Design UI" (2026 supplement). Slides about the 2026 AI-generated UI audit and touch interfaces are summarised, not copied.'
resources:
  - { title: 'WCAG 2.2 (W3C Recommendation)', url: 'https://www.w3.org/TR/wcag/', kind: 'article', author: 'W3C' }
---

## Why it matters for the exam

UI questions in this course test definitions and the ISD: the three parts of a UI, the five-step design process, how to specify usability, and which diagram answers which question. The exam sample from the previous year also asks which requirement affects UI design, so connect requirements to screens.

## The user interface

A user interface is what users actually perceive of the system. Users care about tasks done quickly and effectively, not about the elegance of the database behind it. The three fundamental parts:

1. **Input:** forms, fields, buttons, touch gestures that take data and commands in.
2. **Output:** screens, reports and messages that show results and status.
3. **Navigation:** menus, links and paths that move the user between screens.

Requirements are the foundation of UI design. Example from the lecture (a food-delivery app): search by restaurant and by dish, payment by card, account and order history, a delivery-tracking screen. Each requirement becomes at least one screen element.

## The five components of the UI design process

| step | what the analyst does |
| --- | --- |
| 1. understand the users | who they are, their tasks, their devices and skills |
| 2. organize the interface | a journey map becomes an interface structure |
| 3. define UI standards | a design system: reusable components, colors, fonts, spacing |
| 4. develop prototypes | wireframes at a chosen fidelity, from paper to clickable |
| 5. evaluate and test | a small usability test that produces evidence |

**Usability** must be specified with measurable outcomes: for example, "a first-time user books a room in under two minutes without help". Layout, aesthetics and user effort are the principles to design against; the lecture calls the three-click rule a **historical heuristic** (use it as a guideline, not a law).

**Accessibility:** WCAG 2.2 is the W3C baseline. Select the conformance level for each project.

## The interface structure diagram

The **interface structure diagram (ISD)** shows the screens and how they connect. Its purpose: for UI designers, to design the interface and see the functions users need; for developers, to estimate effort and understand the processes; for the whole team, to see the composition of each screen and the flow of the application.

Each screen is a rectangle with three sections:

- **Top:** a unique sequential ID number, starting at 0.
- **Middle:** a unique name (menus use nouns, such as "Passenger Data"; forms use verb + noun, such as "Enter Passenger Data").
- **Bottom (optional):** the number of the related DFD process. A screen not tied to a process has only two sections.

```mermaid A small ISD: room booking
flowchart TD
  S0["0 · Room list"] --> S1["1 · Booking form"]
  S1 --> S2["2 · Confirm booking"]
  S2 --> S3["3 · My bookings"]
  S0 --> S3
```

The three artifacts are not synonyms:

| artifact | main question | example |
| --- | --- | --- |
| ISD | which screens and forms exist? | room list → booking form |
| site map | how is information organized? | Rooms / My bookings / Help |
| user flow | how is a task completed? | search → select → pay |

```question q-sa-ui-design-001
```

```question q-sa-ui-design-002
```

```question q-sa-ui-design-003
```

## Key points

- Three parts of a UI: input, output, navigation. Requirements drive them.
- Five steps: users, organize, standards, prototypes, test.
- Usability is measurable; WCAG 2.2 is the accessibility baseline; the three-click rule is a historical heuristic.
- ISD: screens as three-section rectangles (ID, name, DFD process). ISD ≠ site map ≠ user flow.
