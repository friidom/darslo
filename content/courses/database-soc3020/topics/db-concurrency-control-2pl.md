---
id: db-concurrency-control-2pl
title: 'Concurrency control theory and two-phase locking'
examStatus: confirmed
estMinutes: 45
summary:
  en: 'A schedule is conflict serializable if and only if its dependency graph has no cycles. Two-phase locking (2PL) has a growing phase and then a shrinking phase; it guarantees serializability but allows cascading aborts and deadlocks. Strong strict 2PL holds all locks until commit or abort, so there are no cascading aborts. Deadlock prevention: Wait-Die (an older transaction waits, a younger one dies) and Wound-Wait (an older one wounds, a younger one waits). Hierarchical locking adds intention locks: S and IS need IS on the parent; X, IX and SIX need IX.'
  ru: 'Расписание конфликтно-сериализуемо тогда и только тогда, когда его граф зависимостей не содержит циклов. Двухфазная блокировка (2PL) состоит из фазы роста и фазы сокращения; она гарантирует сериализуемость, но допускает каскадные откаты и взаимоблокировки. Strong strict 2PL держит все блокировки до commit или abort, поэтому каскадных откатов нет. Предотвращение взаимоблокировок: Wait-Die (старая транзакция ждёт, молодая умирает) и Wound-Wait (старая ранит, молодая ждёт). Иерархическая блокировка добавляет блокировки намерения: для S и IS нужна IS на родителе, для X, IX и SIX — IX.'
  uz: 'Jadval (schedule) faqat va faqat bogʻliqlik grafida sikl boʻlmasa, konflikt boʻyicha seriyalanuvchi boʻladi. Ikki fazali bloklash (2PL) oʻsish va qisqarish fazalaridan iborat; u seriyalanuvchanlikni kafolatlaydi, lekin kaskadli bekor qilishlar va oʻzaro bloklanishlarga yoʻl qoʻyadi. Strong strict 2PL barcha bloklarni commit yoki abort gacha ushlab turadi, shuning uchun kaskadli bekor qilish boʻlmaydi. Oʻzaro bloklanishning oldini olish: Wait-Die (keksa tranzaksiya kutadi, yosh tranzaksiya oʻladi) va Wound-Wait (keksa yaralaydi, yosh kutadi). Ierarxik bloklash niyat bloklarini qoʻshadi: S va IS uchun ota tugunda IS, X, IX va SIX uchun IX kerak.'
terms: [acid, conflict-serializability, dependency-graph, two-phase-locking, strong-strict-2pl, cascading-abort, waits-for-graph, intention-lock]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:c8d52d01a375701e83a331bedb476fdd51d19d3fcd512c134c8116905ae00458'
    pages: '1-330'
    note: 'Lecture 12: Concurrency Control Theory (pp. 1–143) and Two-Phase Locking (pp. 144–330)'
  - sourceId: 'sha256:219abe1a643397bad8cd28fd8796631d719ca224eedab815fab42d6e100f2f0c'
    pages: '884-885'
    note: 'Textbook §18.3 Multiple granularity: intention-lock rules (compatibility matrix, Fig. 18.16)'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus week 11: ACID, anomalies, conflict serializability, 2PL, lock modes, intention locks, deadlocks'
resources:
  - { title: "#17 - Two-Phase Locking Concurrency Control (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=bXpkEt5P_Js", kind: "video", author: "CMU Database Group" }
  - { title: "Two-phase locking", url: "https://en.wikipedia.org/wiki/Two-phase_locking", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

The final explicitly assesses "transaction reasoning". Typical tasks: draw a dependency graph and decide if a schedule is conflict serializable; say whether a schedule is allowed by 2PL / strict 2PL; resolve a lock request under wait-die or wound-wait; pick intention locks for a scan-and-update.

## Transactions and ACID

A transaction is a sequence of reads and writes (`R(A)`, `W(B)`) between `BEGIN` and `COMMIT`/`ROLLBACK`. The DBMS only cares about data read from and written to the database.

| Property | Meaning | Mechanism |
|---|---|---|
| **A**tomicity | all or nothing | undo/redo (logging; or shadow paging) |
| **C**onsistency | consistent DB in → consistent DB out | integrity constraints |
| **I**solation | each txn runs "as if alone" | concurrency control |
| **D**urability | committed changes survive | undo/redo (logging; or shadow paging) |

See [ACID](term:acid). Concurrency control protocols are **pessimistic** (prevent problems; e.g. 2PL) or **optimistic** (assume conflicts are rare and check later).

> [!TIP]
> Lecture example: A = B = \$1000. $T_1$ moves \$100 from A to B; $T_2$ adds 6% interest to both. Legal results: A = 954, B = 1166 or A = 960, B = 1160 — in both cases **A + B = \$2120**. Any interleaving must give one of the serial results.

## Schedules and conflicts

- **Serial schedule** — no interleaving.
- **Serializable schedule** — equivalent to *some* serial schedule.
- Two operations **conflict** if they belong to different transactions, touch the same object, and at least one is a write.

| Conflict | Anomaly |
|---|---|
| Read–Write | Unrepeatable read |
| Write–Read | Dirty read (reading uncommitted data) |
| Write–Write | Lost update (overwriting uncommitted data) |

(Phantoms and write skew come later.)

### Conflict serializability

Two schedules are *conflict equivalent* if they contain the same actions and order every conflicting pair the same way. A schedule is [conflict serializable](term:conflict-serializability) if it is conflict equivalent to a serial schedule — you can turn it into one by swapping adjacent non-conflicting operations.

**Test:** build the [dependency (precedence) graph](term:dependency-graph): one node per transaction, an edge $T_i \to T_j$ if an operation of $T_i$ conflicts with a **later** operation of $T_j$.

> **A schedule is conflict serializable ⟺ its dependency graph is acyclic.**

```mermaid-steps Conflict serializability test step by step: arrow Ti → Tj if an operation of Ti conflicts with a later operation of Tj
flowchart LR
  subgraph ok["Schedule W1(A) R2(A) W1(B) W2(B)"]
    direction LR
    a1((T1)) e0@-->|"W1(A) before R2(A)<br/>W1(B) before W2(B)"| a2((T2))
  end
  subgraph bad["Schedule R1(A) W2(A) R2(B) W1(B)"]
    direction LR
    b1((T1)) e1@-->|"R1(A) before W2(A)"| b2((T2))
    b2 e2@-->|"R2(B) before W1(B)"| b1
  end
  classDef good fill:#eaf6f2,stroke:#237b69,color:#173b70
  classDef cyc fill:#fdeceb,stroke:#b42318,color:#202d3d
%% step: The test: one node per transaction, and an edge Ti → Tj if an operation of Ti conflicts with a later operation of Tj.
  class e0,e1,e2 ghost
  class b1,b2 dim
%% step: First schedule: W1(A) comes before R2(A), and W1(B) before W2(B). Both conflicts point the same way: T1 → T2.
  class a1,a2 open
  class e0 hot
  class e1,e2 ghost
  class b1,b2 dim
%% step: The graph is acyclic, so the first schedule is conflict serializable.
  class a1,a2 good
  class e0 path
  class e1,e2 ghost
  class b1,b2 dim
%% step: Second schedule: R1(A) comes before W2(A) — an edge T1 → T2.
  class a1,a2 good
  class b1,b2 open
  class e1 hot
  class e2 ghost
%% step: Then R2(B) comes before W1(B) — an edge T2 → T1.
  class a1,a2 good
  class b1,b2 open
  class e2 hot
%% step: T1 → T2 → T1 is a cycle, so the second schedule is NOT conflict serializable.
  class a1,a2 good
  class b1,b2 cyc
```

```question q-db-concurrency-control-2pl-001
```

**View serializability** is broader (same initial reads, same reads-from, same final writes) and allows a few more schedules, but nobody can enforce it efficiently; real systems implement conflict serializability.

## Locks and two-phase locking

- **S-lock** (shared) for reads, **X-lock** (exclusive) for writes; only S–S is compatible.
- The **lock manager** grants or blocks requests and keeps a lock table of holders and waiters.

[Two-phase locking (2PL)](term:two-phase-locking) decides at run time, without knowing the whole schedule:

1. **Growing phase** — acquire (or upgrade) locks.
2. **Shrinking phase** — only release/downgrade; **no new locks** after the first release.

2PL guarantees conflict serializability (its precedence graphs are acyclic), but:

- It can produce [cascading aborts](term:cascading-abort): if $T_1$ aborts, $T_2$ that read $T_1$'s write must abort too. Dirty reads remain possible.
- It can deadlock.
- It rejects some serializable schedules (locking limits concurrency).

[Strong strict 2PL (rigorous 2PL)](term:strong-strict-2pl): release locks **only after the transaction ends** (commit or abort). Schedules are *strict* — no one reads or overwrites a value until its writer finishes — so there are no cascading aborts, and an abort just restores the original values.

```mermaid How many locks a transaction holds (illustrative): blue — basic 2PL (growing, then shrinking), green — strong strict 2PL (everything released only at commit)
xychart-beta
  x-axis "time" ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "commit"]
  y-axis "locks held" 0 --> 4
  line [1, 2, 3, 3, 2, 1, 0, 0]
  line [1, 2, 3, 3, 3, 3, 3, 0]
```

```question q-db-concurrency-control-2pl-003
```

## Deadlocks

A deadlock is a cycle of transactions waiting for each other's locks.

**Detection.** Keep a [waits-for graph](term:waits-for-graph) (edge $T_i \to T_j$ if $T_i$ waits for a lock held by $T_j$) and periodically look for cycles. Pick a **victim** to roll back — by age, progress, number of locks held, number of txns that would roll back with it, and how often it has been restarted (to avoid starvation). Roll back completely or partially (savepoints). Trade-off: check often vs let txns wait longer.

**Prevention.** Give priorities by timestamp: **older = higher priority**. When $T_{req}$ asks for a lock held by $T_{hold}$:

| Scheme | $T_{req}$ older (higher priority) | $T_{req}$ younger |
|---|---|---|
| **Wait-Die** ("old waits for young") | $T_{req}$ waits | $T_{req}$ aborts (dies) |
| **Wound-Wait** ("young waits for old") | $T_{hold}$ aborts (is wounded) | $T_{req}$ waits |

Only one waiting direction is allowed, so no cycle can form. A restarted transaction keeps its **original timestamp**, so it eventually becomes the oldest and cannot starve.

```mermaid T_req asks for a lock held by T_hold. Older = smaller timestamp = higher priority
flowchart LR
  subgraph WD["Wait-Die · old waits for young"]
    direction TB
    q1{"T_req older?"} -- yes --> w1["T_req waits"]
    q1 -- no --> d1["T_req dies (aborts)"]
  end
  subgraph WW["Wound-Wait · young waits for old"]
    direction TB
    q2{"T_req older?"} -- yes --> d2["T_hold is wounded (aborts)"]
    q2 -- no --> w2["T_req waits"]
  end
  classDef wait fill:#dcebf8,stroke:#1d5fb8,color:#173b70
  classDef abort fill:#fdeceb,stroke:#b42318,color:#202d3d
  class w1,w2 wait
  class d1,d2 abort
```

```question q-db-concurrency-control-2pl-004
```

## Hierarchical locking

One lock per tuple is expensive (a billion tuples = a billion locks). Locks can be taken at different granularities (attribute, tuple, page, table, database): fewer, coarser locks = less overhead but less parallelism.

[Intention locks](term:intention-lock) on a higher node say "someone is locking below":

- **IS** — will take S locks at a finer level.
- **IX** — will take X locks at a finer level.
- **SIX** — S on the whole subtree plus X locks below.

Compatibility (✓ = compatible), textbook Fig. 18.16:

| | IS | IX | S | SIX | X |
|---|---|---|---|---|---|
| **IS** | ✓ | ✓ | ✓ | ✓ | ✗ |
| **IX** | ✓ | ✓ | ✗ | ✗ | ✗ |
| **S** | ✓ | ✗ | ✓ | ✗ | ✗ |
| **SIX** | ✓ | ✗ | ✗ | ✗ | ✗ |
| **X** | ✗ | ✗ | ✗ | ✗ | ✗ |

Protocol: lock from the root down. To get **S or IS** on a node, hold at least **IS** on the parent; to get **X, IX or SIX**, hold at least **IX** on the parent.

> [!TIP]
> Lecture example: $T_1$ scans all of R and updates one tuple → **SIX on R**, X on that tuple. $T_2$ reads one tuple → IS on R, S on the tuple (compatible with SIX). $T_3$ scans all of R → needs S on R, which conflicts with $T_1$'s SIX, so it waits.

```mermaid Lecture example on the granularity tree: locks are taken top-down (different tuples are a simplification of the diagram)
flowchart TD
  DB["Database<br/>T1: IX · T2: IS · T3: IS"] --> R["Table R<br/>T1: SIX · T2: IS · T3: S ✗ waits"]
  R --> t1["tuple updated by T1<br/>T1: X"]
  R --> t2["tuple read by T2<br/>T2: S"]
  classDef waitc fill:#fef3e7,stroke:#b54708,color:#202d3d
  class R waitc
```

Picking locks that maximize concurrency (Homework 5: database D → table → page → record, no indexes):

| Operation | Locks |
|---|---|
| Scan the whole table P (read only) | IS(D), S(P) |
| Scan table C and update or delete some rows | IX(D), X(C) |
| Update one known record P2450.5 | IX(D), IX(P), IX(P2450), X(P2450.5) |
| Scan many pages of P and update one record P75.5 | IX(D), **SIX(P)**, IX(P75), X(P75.5) |

Rule of thumb: whole-table scan → S or X on the table; one record → X on the record with IX on every ancestor; scan plus a few updates → SIX on the table.

```question q-db-concurrency-control-2pl-024
```

**Lock escalation**: switch to a coarser lock when a txn holds too many fine-grained ones. In SQL: `SELECT … FOR UPDATE` takes X locks on matching rows (`FOR SHARE` / `LOCK IN SHARE MODE` for S); `SELECT … SKIP LOCKED` ignores rows already locked (useful for queues).

```question q-db-concurrency-control-2pl-006
```

## Key points

- Conflict serializable ⟺ acyclic dependency graph.
- 2PL = growing then shrinking; serializable but cascading aborts and deadlocks.
- Strong strict 2PL holds all locks until commit/abort → no cascading aborts.
- Wait-Die: old waits, young dies. Wound-Wait: old wounds, young waits.
- S/IS needs IS on parent; X/IX/SIX needs IX on parent.
