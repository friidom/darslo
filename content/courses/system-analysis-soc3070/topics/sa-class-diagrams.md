---
id: sa-class-diagrams
title: 'UML class diagrams: visibility, attributes, operations, relationships'
examStatus: likely
estMinutes: 35
summary:
  en: 'A UML class diagram shows the static structure of a system: classes with attributes and operations, visibility symbols, multiplicity, and static members, which are underlined. Relationships from weakest to strongest are dependency, association (with navigability), aggregation (an empty diamond: shared parts) and composition (a filled diamond: owned parts); generalization shows inheritance. Constraints include invariants, preconditions and postconditions. An abstract class cannot be instantiated; a class realizes an interface.'
  ru: 'Диаграмма классов UML показывает статическую структуру системы: классы с атрибутами и операциями, символы видимости, кратность и статические члены, которые подчёркиваются. Отношения от слабого к сильному: зависимость, ассоциация (с навигируемостью), агрегация (пустой ромб: общие части) и композиция (закрашенный ромб: принадлежащие части); обобщение показывает наследование. Ограничения включают инварианты, предусловия и постусловия. Абстрактный класс нельзя инстанцировать; класс реализует интерфейс.'
  uz: 'UML sinf diagrammasi tizimning statik tuzilmasini koʻrsatadi: atribut va amallarga ega sinflar, koʻrinish belgilari, karralilik va tagiga chizilgan statik aʼzolar. Munosabatlar kuchsizdan kuchliga: bogʻliqlik, assotsiatsiya (yoʻnalish bilan), agregatsiya (boʻsh romb: umumiy qismlar) va kompozitsiya (toʻldirilgan romb: tegishli qismlar); umumlashtirish vorislikni koʻrsatadi. Cheklovlarga invariantlar, oldingi va keyingi shartlar kiradi. Abstrakt sinfdan obyekt yaratib boʻlmaydi; sinf interfeysni amalga oshiradi.'
terms: [class-diagram, visibility, multiplicity, aggregation, composition, generalization, abstract-class, interface]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:1ff92634a027494b9f96c810b0f44a04c44065195ebfc459af2ba0bc8131dcb4'
    pages: '39-86'
    note: 'Lecture 10_1 — Class diagrams (visibility, attributes, operations, static members, relationships, constraints, abstract classes, interfaces)'
resources:
  - { title: "UML Class Diagram Tutorial", url: "https://www.youtube.com/watch?v=UI6lqHOVHic", kind: "video", author: "Lucid Software" }
  - { title: "Class diagram", url: "https://en.wikipedia.org/wiki/Class_diagram", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Class-diagram notation is easy to examine: visibility symbols, diamonds, arrows, static members and constraints. The lecture uses a blog system (BlogAccount, BlogEntry, Category) with matching Java code.

## Class diagrams

A [class diagram](term:class-diagram) is a **static** model of the classes and the relationships among them that stay constant over time. A class box has three compartments: name, attributes, operations.

### [Visibility](term:visibility)

| Symbol | Visibility | Who can access |
|---|---|---|
| `+` | public | any class |
| `#` | protected | the class and its subclasses |
| `~` | package | classes in the same package |
| `-` | private | only the class itself |

The **public interface** (public attributes and operations) is what other classes depend on most, so keep it small and stable.

### Attributes and operations

- Attribute: `visibility name : type [multiplicity] = default {properties}`, e.g. `- comments : Comment[*]`. **[Multiplicity](term:multiplicity)** says how many objects an attribute holds (`[*]` any number, like an array). Properties such as `{readOnly}`.
- Operation: `visibility name(parameters) : returnType` — a promise of *what* the class can do, not *how*.
- **Static** attributes/operations belong to the class, not to each object (one shared copy) and are **underlined** — e.g. an `accountCounter` that counts created BlogAccount objects.

```question q-sa-class-diagrams-001
```

## Relationships (from weakest to strongest)

| Relationship | Notation | Meaning |
|---|---|---|
| Dependency | dashed arrow | one class *uses* objects of another, briefly |
| Association | solid line (arrow = **navigability**) | a class holds a reference to the other as an attribute |
| Association class | class attached to an association by a dashed line | the association itself has attributes (e.g. a Category linking BlogAccount and BlogEntry) |
| [Aggregation](term:aggregation) | **empty** diamond at the owner | owns, but the parts may be **shared** |
| [Composition](term:composition) | **filled** diamond at the owner | stronger ownership: parts belong to one whole and live and die with it |
| [Generalization](term:generalization) | hollow triangle arrow to the parent | "is a type of" — inheritance; multiple generalization is allowed in UML |

"Has a" → association, aggregation or composition; "is a type of" → generalization.

```mermaid Line cheat sheet: from the weakest relationship (dependency) to the strongest (composition) and inheritance
classDiagram
  direction LR
  class Client
  class Helper
  Client ..> Helper : dependency · uses briefly
  class Holder
  class Referenced
  Holder --> Referenced : association · navigable
  class Owner
  class SharedPart
  Owner o-- SharedPart : aggregation · parts may be shared
  class Whole
  class Part
  Whole *-- Part : composition · parts live and die with the whole
  class Parent
  class Child
  Parent <|-- Child : generalization · is a type of
```

```mermaid-steps Choosing a relationship step by step: from "is a type of" to the strongest form of "has a"
flowchart TD
  q1{"Is A a type of B?"}
  gen["Generalization<br/>hollow triangle to the parent"]
  q2{"Does A keep B<br/>as an attribute?"}
  dep["Dependency<br/>dashed arrow: uses B briefly"]
  q3{"Does A own B?"}
  asc["Association<br/>solid line, arrow = navigability"]
  q4{"Do the parts live<br/>and die with the whole?"}
  agg["Aggregation<br/>empty diamond: parts may be shared"]
  comp["Composition<br/>filled diamond at the whole"]
  q1 e0@-->|yes| gen
  q1 e1@-->|"no: has a / uses"| q2
  q2 e2@-->|no| dep
  q2 e3@-->|yes| q3
  q3 e4@-->|no| asc
  q3 e5@-->|yes| q4
  q4 e6@-->|no| agg
  q4 e7@-->|yes| comp
%% step: "Is a type of" → **generalization** (inheritance), e.g. Employee is a kind of Person.
  class e1,q2,dep,e2,e3,q3,asc,e4,e5,q4,agg,e6,comp,e7 ghost
  class gen now
  class e0 hot
%% step: Otherwise it is "has a" or "uses". If A only uses objects of B briefly → **dependency**, the weakest link.
  class e3,q3,asc,e4,e5,q4,agg,e6,comp,e7 ghost
  class dep now
  class e1,e2 hot
%% step: A holds a reference to B as an attribute → **association** (solid line; an arrow shows navigability), e.g. Patient — Appointment.
  class e5,q4,agg,e6,comp,e7 ghost
  class asc now
  class e1,e3,e4 hot
%% step: A owns B, but the parts may be shared → **aggregation** (empty diamond at the owner), e.g. Car o— Door.
  class comp,e7 ghost
  class agg now
  class e1,e3,e5,e6 hot
%% step: Stronger ownership: the parts belong to one whole and live and die with it → **composition** (filled diamond).
  class comp now
  class e1,e3,e5,e7 hot
```

```question q-sa-class-diagrams-002
```

## Constraints, abstract classes and interfaces

**Constraints** in OCL, written in `{ }` or a note: an **invariant** must always hold (on attributes); a **precondition** is checked before a method runs (validate inputs); a **postcondition** is checked after it (how values changed).

An **[abstract class](term:abstract-class)** leaves some operations unimplemented (abstract operations are written in *italics*); it **cannot be instantiated** — subclasses such as `BlogStore extends Store` implement them.

An **[interface](term:interface)** declares operations only (stereotype «interface» or ball notation). It cannot be instantiated; a class **realizes** it (dashed line with hollow triangle), e.g. `SMTPMailSystem implements EmailSystem`.

```mermaid Lecture examples: an abstract class and an interface cannot be instantiated — subclasses implement them
classDiagram
  direction LR
  class Store {
    <<abstract>>
  }
  class BlogStore
  Store <|-- BlogStore : extends
  class EmailSystem {
    <<interface>>
  }
  class SMTPMailSystem
  EmailSystem <|.. SMTPMailSystem : realizes
  class BlogAccount {
    +accountCounter$ int
  }
  note for BlogAccount "static member is underlined: one copy for the whole class"
```

```question q-sa-class-diagrams-004
```
