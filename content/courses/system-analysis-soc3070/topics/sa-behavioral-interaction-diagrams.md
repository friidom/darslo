---
id: sa-behavioral-interaction-diagrams
title: 'Behavioral modeling: sequence and communication diagrams'
examStatus: likely
estMinutes: 25
summary:
  en: 'Interaction diagrams show how objects collaborate to carry out one use case. A sequence diagram emphasizes the time order of messages: objects are lifelines across the top, messages are arrows from top to bottom, and thin execution occurrences show when an object is active. A communication diagram shows the same messages on a network of objects, emphasizing the flow of messages through the set of objects rather than their time order. Build a sequence diagram in six steps: set the context, identify actors and objects, draw lifelines, add messages, add execution occurrences, validate against the use case.'
  ru: 'Диаграммы взаимодействия показывают, как объекты сотрудничают, чтобы выполнить один сценарий варианта использования. Диаграмма последовательности подчёркивает порядок сообщений во времени: объекты — линии жизни сверху, сообщения — стрелки сверху вниз, тонкие прямоугольники активности показывают, когда объект работает. Диаграмма коммуникации показывает те же сообщения на сети объектов и подчёркивает поток сообщений между объектами, а не их порядок во времени. Диаграмма последовательности строится в шесть шагов: контекст, участники, линии жизни, сообщения, активность, проверка по варианту использования.'
  uz: 'Oʻzaro taʼsir diagrammalari ob’ektlar bitta foydalanish holatini bajarish uchun qanday hamkorlik qilishini koʻrsatadi. Ketma-ketlik diagrammasi xabarlarning vaqt tartibini taʼkidlaydi: ob’ektlar tepada hayot chiziqlari, xabarlar yuqoridan pastga oʻqlar, ingichka toʻrtburchaklar esa ob’ekt faol boʻlgan vaqtni koʻrsatadi. Kommunikatsiya diagrammasi shu xabarlarni ob’ektlar tarmogʻida koʻrsatadi va xabarlar oqimini, vaqt tartibini emas, taʼkidlaydi. Ketma-ketlik diagrammasi olti qadamda quriladi: kontekst, ishtirokchilar, hayot chiziqlari, xabarlar, faollik, foydalanish holati boʻyicha tekshirish.'
terms: [sequence-diagram, communication-diagram, execution-occurrence, lifeline, interaction-diagram]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:1b8d5d9c832befa8f21630be3ff14f047425378e35003c57867052aed5e54b23'
    pages: '4-30'
    note: 'Lecture 11_2 "Behavioral modeling" (pages 8–20 and 27–30 are text; pages 13–15, 22–23, 26, 28 are pictures and were not read in detail)'
resources:
  - { title: 'UML 2 Sequence Diagrams (Object Management Group, specification)', url: 'https://www.omg.org/spec/UML', kind: 'article', author: 'OMG' }
---

## Why it matters for the exam

Behavioral modeling is the last analysis model before design. Expect to name the difference between a sequence and a communication diagram, to read one message order, and to draw a short sequence diagram for one scenario. Use the elements exactly as the lecture names them: lifeline, execution occurrence, message, return value.

> [!NOTE]
> The lecture says a use case has one diagram **per scenario** (the Borrow Books example has nine scenarios, so nine diagrams). Generic diagrams show every scenario; instance diagrams show one.

## Interaction diagrams in the model

Behavioral models describe the internal dynamic aspects of the system: how the objects of the class diagram work together for each use case. An interaction diagram focuses on **objects**; a class diagram focuses on **classes**.

- An **object** is an instance of a class with attributes and operations.
- A **message** is a call from one object to another asking it to run one of its operations.
- A **generic** sequence diagram shows all scenarios of a use case; an **instance** diagram shows one scenario.

## Sequence diagrams

A sequence diagram shows the messages passed between objects for one use case, **in time order**. Its elements:

- **Lifeline:** a dashed vertical line below each actor or object (an X at the end marks where the object stops existing).
- **Execution occurrence:** a thin rectangle over the lifeline, showing when the object is sending or receiving messages.
- **Message:** an arrow pointing in the direction of the call, labeled with the operation name.
- **Return:** a dashed arrow back. Show a return only when it adds information.

```mermaid Borrow Books, one scenario: a student with a valid ID and no fines
sequenceDiagram
  actor Student
  actor Librarian
  participant DB as Registrar's database
  Student->>Librarian: CheckOutBooks()
  Librarian->>Student: ask for ID card
  Student-->>Librarian: ID card
  Librarian->>DB: ValidID(idNumber)
  DB-->>Librarian: valid, no fines
  Librarian-->>Student: books checked out
```

**Creating one (six steps):**

1. Set the **context**: a system, a use case, or one scenario of a use case.
2. Identify the **actors and objects** that take part, using the flow of events and the activity diagram.
3. Draw the **lifelines**.
4. Add the **messages**, in order, from the scenario's steps.
5. Add the **execution occurrences**.
6. **Validate**: every step of the process must appear in the diagram.

Guidelines from the lecture: order messages top to bottom and, where possible, left to right; the initiator of the scenario is the leftmost item; if an actor and a class represent the same idea, give them the same name; when several objects share a class, name each object as well.

## Communication diagrams

A communication diagram shows the same kind of information as a sequence diagram, but the objects are placed as nodes and the messages are numbered arrows between them. The lecture's key difference:

| | sequence diagram | communication diagram |
| --- | --- | --- |
| emphasis | **time ordering** of messages | **flow of messages** among the objects |
| layout | objects across the top, time flows down | objects placed to show who talks to whom |
| good for | real-time specifications, complex use cases with many steps in order | seeing which objects collaborate and how dependent they are |

> [!TIP]
> Both are equivalent: they carry the same messages. Choose the sequence diagram when the **order** matters (for example, timing in a real-time system); choose the communication diagram when the question is **which objects collaborate**.

```question q-sa-behavioral-interaction-diagrams-001
```

```question q-sa-behavioral-interaction-diagrams-002
```

## Key points

- Interaction diagrams model the **objects** of one use case; they are the behavioral counterpart of the class diagram.
- Sequence diagram: time order, lifelines, execution occurrences, messages, sparse returns.
- Communication diagram: the same messages, emphasizing the flow through a set of collaborating objects.
- Draw one sequence diagram per scenario; validate it against the use case.
