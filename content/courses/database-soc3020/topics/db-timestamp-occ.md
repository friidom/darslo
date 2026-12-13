---
id: db-timestamp-occ
title: 'Timestamp ordering and optimistic (validation-based) concurrency control'
examStatus: confirmed
estMinutes: 30
summary:
  en: 'Basic timestamp ordering (T/O) rejects a read if TS < W-ts of the object and a write if TS < R-ts or TS < W-ts. The Thomas write rule ignores obsolete writes, producing view-serializable schedules. Optimistic concurrency control (OCC) runs in three phases, read, validate and write; validation compares read and write sets using the three timestamps.'
  ru: 'Базовое упорядочение по меткам времени (T/O) отклоняет чтение, если TS < W-ts объекта, и запись, если TS < R-ts или TS < W-ts. Правило записи Томаса игнорирует устаревшие записи, что даёт расписания, сериализуемые по представлению (view-serializable). Оптимистичное управление параллелизмом (OCC) проходит три фазы — чтение, проверка и запись; проверка сравнивает множества чтения и записи с помощью трёх меток времени.'
  uz: 'Asosiy vaqt belgilari boʻyicha tartiblash (T/O) agar TS < obyektning W-ts boʻlsa oʻqishni, TS < R-ts yoki TS < W-ts boʻlsa yozishni rad etadi. Tomas yozish qoidasi eskirgan yozuvlarni eʼtiborsiz qoldiradi va koʻrinish boʻyicha seriyalanuvchi (view-serializable) jadvallar hosil qiladi. Optimistik parallellikni boshqarish (OCC) uch fazadan oʻtadi — oʻqish, tekshirish va yozish; tekshirish oʻqish va yozish toʻplamlarini uchta vaqt belgisi yordamida solishtiradi.'
terms: [timestamp-ordering, thomas-write-rule, optimistic-concurrency-control]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:219abe1a643397bad8cd28fd8796631d719ca224eedab815fab42d6e100f2f0c'
    pages: '890-898'
    note: 'Textbook §18.5 Timestamp-based protocols, §18.5.3 Thomas'' write rule, §18.6 Validation-based protocols, Note 18.1 view serializability'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus week 11 lists timestamp ordering and optimistic validation (Textbook Chs. 17–18)'
  - sourceId: 'sha256:0a9725dbe8e8895ad8535d44a5f423baec3e6365e50fdaf2ee9943a991f9cb7b'
    pages: '4-52'
    note: 'Lecture 13 slides: timestamp ordering (4–5), OCC read, validation (forward and backward) and write phases (7–8, 22–52)'
resources:
  - { title: "#19 - Timestamp Ordering Concurrency Control (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=risHwKeWbBM", kind: "video", author: "CMU Database Group" }
  - { title: "#18 - Optimistic Concurrency Control ✸ Weaviate Database Talk (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=-TA0QIwFUnU", kind: "video", author: "CMU Database Group" }
---

## Why it matters for the exam

Syllabus week 11 lists **timestamp ordering and optimistic validation** and asks you to "compare correctness, blocking, abort rates and implementation cost" against 2PL. Lecture 13 slides on timestamp ordering and OCC are cited below; this lesson follows the textbook (Chapter 18) for the proofs and examples.

> [!NOTE]
> Locking decides the serialization order at run time by who gets the locks first. Timestamp protocols fix the order **in advance**: if $TS(T_i) < TS(T_j)$, the schedule must be equivalent to the serial order $T_i, T_j$.

## Basic timestamp ordering (T/O)

Each transaction gets a unique timestamp when it starts (system clock or logical counter). Each data item $Q$ keeps:

- $W\text{-}ts(Q)$ — the largest timestamp of any transaction that wrote $Q$ successfully;
- $R\text{-}ts(Q)$ — the largest timestamp of any transaction that read $Q$ successfully.

[Timestamp-ordering](term:timestamp-ordering) rules:

| $T_i$ issues | Check | Action |
|---|---|---|
| `read(Q)` | $TS(T_i) < W\text{-}ts(Q)$ | reject, **roll back** $T_i$ (the value it needs was overwritten) |
| | otherwise | read; $R\text{-}ts(Q) \leftarrow \max(R\text{-}ts(Q), TS(T_i))$ |
| `write(Q)` | $TS(T_i) < R\text{-}ts(Q)$ | reject, roll back (a younger txn already read the old value) |
| | $TS(T_i) < W\text{-}ts(Q)$ | reject, roll back (obsolete write) |
| | otherwise | write; $W\text{-}ts(Q) \leftarrow TS(T_i)$ |

A rolled-back transaction restarts with a **new** timestamp.

```mermaid-steps Timestamp ordering step by step on an illustrative trace: which check fires for each read/write and how R-ts and W-ts change
flowchart TD
  op(["Ti issues an operation on Q"])
  rd{"TS(Ti) < W-ts(Q)?"}
  rbr["roll back Ti<br/>value already overwritten"]
  okr["read Q<br/>R-ts(Q) ← max(R-ts, TS)"]
  a{"TS(Ti) < R-ts(Q)?"}
  rb1["roll back Ti<br/>a younger txn read Q"]
  b{"TS(Ti) < W-ts(Q)?"}
  rb2["roll back Ti: obsolete write<br/>Thomas: ignore the write"]
  okw["write Q<br/>W-ts(Q) ← TS(Ti)"]
  op e0@-->|"read(Q)"| rd
  rd e1@-->|yes| rbr
  rd e2@-->|no| okr
  op e3@-->|"write(Q)"| a
  a e4@-->|yes| rb1
  a e5@-->|no| b
  b e6@-->|yes| rb2
  b e7@-->|no| okw
  classDef bad fill:#fdeceb,stroke:#b42318,color:#202d3d
  classDef good fill:#eaf6f2,stroke:#237b69,color:#173b70
  class rbr,rb1,rb2 bad
  class okr,okw good
%% step: Conditional example: TS(T1) = 10, TS(T2) = 20, TS(T3) = 30. Every item keeps W-ts(Q) and R-ts(Q) — the largest timestamps of transactions that wrote and read it successfully. Here both start at 0.
%% step: T2 issues read(Q): 20 ≥ W-ts(Q) = 0, so the read succeeds and R-ts(Q) becomes 20.
  class rbr,a,rb1,b,rb2,okw dim
  class e1,e3,e4,e5,e6,e7 dim
  class e0,e2 hot
%% step: T1 issues write(Q): 10 < R-ts(Q) = 20 — a younger transaction already read the old value. T1 is rolled back and restarts with a new timestamp.
  class rd,rbr,okr,b,rb2,okw dim
  class e0,e1,e2,e5,e6,e7 dim
  class e3,e4 hot
%% step: T3 issues write(Q): 30 ≥ R-ts = 20 and 30 ≥ W-ts = 0, so it writes; W-ts(Q) becomes 30.
  class rd,rbr,okr,rb1,rb2 dim
  class e0,e1,e2,e4,e6 dim
  class e3,e5,e7 hot
%% step: T2 issues write(Q): 20 is not < R-ts = 20, but 20 < W-ts = 30 — an **obsolete write**, roll back T2. Thomas' write rule ignores the write instead: no one will ever read it.
  class rd,rbr,okr,rb1,okw dim
  class e0,e1,e2,e4,e7 dim
  class e3,e5,e6 hot
%% step: Under Thomas' rule T2 goes on. If it now issues read(Q): 20 < W-ts(Q) = 30 — the value it needs was overwritten, so T2 is rolled back.
  class okr,a,rb1,b,rb2,okw dim
  class e2,e3,e4,e5,e6,e7 dim
  class e0,e1 hot
```

Properties:

- Guarantees **conflict serializability** (conflicting operations run in timestamp order).
- **Deadlock-free** — nobody ever waits.
- Long transactions can **starve** (repeatedly restarted by short conflicting ones).
- Schedules may be **unrecoverable**; fixes: do all writes together at the end, postpone reads of uncommitted data, or track commit dependencies.
- Applied only to tuples, T/O is vulnerable to **phantoms**; it can be extended to index nodes.

```question q-db-timestamp-occ-001
```

### Thomas' write rule

Change only the second write check: if $TS(T_i) < W\text{-}ts(Q)$ (and $TS(T_i) \ge R\text{-}ts(Q)$), **ignore** the obsolete write instead of rolling back — no one will ever read it. This [Thomas' write rule](term:thomas-write-rule) allows some schedules that are **view serializable but not conflict serializable** (they contain *blind writes*).

```question q-db-timestamp-occ-003
```

## Optimistic concurrency control (validation)

When most transactions are read-only and conflicts are rare, checking every operation is wasted effort. [Optimistic concurrency control](term:optimistic-concurrency-control) runs each transaction in phases:

1. **Read phase** — execute; writes go to **private local copies**.
2. **Validation phase** — test whether the transaction can commit without breaking serializability; abort if not.
3. **Write phase** — copy local writes into the database (read-only transactions skip it).

```mermaid Optimistic protocol: conflicts are checked once, at the end
flowchart LR
  rp["1 · Read phase<br/>writes go to private copies"] --> v{"2 · Validation<br/>passes?"}
  v -- yes --> wp(["3 · Write phase<br/>copy into the database"])
  v -- no --> ab["abort and restart"]
  classDef bad fill:#fdeceb,stroke:#b42318,color:#202d3d
  class ab bad
```

Timestamps per transaction: $StartTS(T_i)$, $ValidationTS(T_i)$, $FinishTS(T_i)$. The serialization order uses $TS(T_i) = ValidationTS(T_i)$.

**Validation test** for $T_i$: for every $T_k$ with $TS(T_k) < TS(T_i)$, one of these must hold:

1. $FinishTS(T_k) < StartTS(T_i)$ — $T_k$ finished before $T_i$ started; or
2. $\text{WriteSet}(T_k) \cap \text{ReadSet}(T_i) = \varnothing$ **and** $StartTS(T_i) < FinishTS(T_k) < ValidationTS(T_i)$ — $T_k$ wrote nothing $T_i$ read and finished writing before $T_i$ validates.

Properties: no cascading rollbacks (writes happen only after validation), but long transactions can starve. It is called *optimistic* because conflicts are checked at the end; locking and T/O are *pessimistic* — they wait or roll back as soon as a conflict appears.

```question q-db-timestamp-occ-004
```

### Forward and backward validation (lecture 13)

With parallel validation, the committing transaction must be checked against other transactions. The lecture names two approaches:

- **backward validation:** check the committing transaction's read/write sets against transactions that have already committed;
- **forward validation:** check them against active transactions that have not yet committed.

Forward validation compares timestamps. If TS(T1) < TS(T2), one of three cases must hold:

1. T1 finishes its write phase before T2 begins its read phase: no conflict, because the actions are serial.
2. T1 finishes its write phase before T2 begins its write phase, and WriteSet(T1) ∩ ReadSet(T2) = ∅.
3. T1 finishes its read phase before T2 finishes its read phase, and WriteSet(T1) ∩ WriteSet(T2) = ∅.

In the write phase, serial commits use one global latch, so only one transaction is in validation or write at a time. Parallel commits use fine-grained write latches, acquired in key order to avoid deadlocks.

Anomalies under OCC: **no unrepeatable reads** — the transaction reads its private copy, and a committed writer of something it read makes validation fail. **Phantoms are possible**: validation compares only the objects actually read and written, so a newly inserted row that matches a scanned predicate is not caught.

Homework 5 example (serial backward validation): T1 reads A, writes B, validates first and commits. T2 had read B before that, so RS(T2) ∩ WS(T1) = {B} and **T2 aborts**. T3 started after T1 finished, so it commits. T2's write of A stayed in its private workspace and T3 never saw it.

```question q-db-timestamp-occ-010
```

The lecture's observations: OCC works well when conflicts are rare (read-only transactions or disjoint data), but it pays for copying data locally, validation and write phases can become bottlenecks, and aborts are more wasteful than in 2PL, because they happen only after the transaction has executed.

```question q-db-timestamp-occ-007
```

## Comparison

| | 2PL | Timestamp ordering | Optimistic (validation) |
|---|---|---|---|
| Conflict handling | wait (block) | roll back immediately | abort at validation |
| Deadlocks | possible | none | none |
| Cascading aborts | yes, unless strict | possible (needs extensions) | none |
| Best when | high contention, short txns | low contention | mostly read-only, rare conflicts |
| Overhead | lock manager | R/W timestamps on every item (a read updates $R\text{-}ts$) | private copies + read/write sets |

## Key points

- T/O: read rejected if $TS < W\text{-}ts$; write rejected if $TS < R\text{-}ts$ or $TS < W\text{-}ts$.
- Thomas' write rule ignores obsolete writes → view-serializable schedules.
- OCC: read → validate → write; validation uses read/write sets and the three timestamps.
