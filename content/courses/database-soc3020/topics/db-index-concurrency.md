---
id: db-index-concurrency
title: 'Index concurrency control: latches and B+tree crabbing'
examStatus: likely
estMinutes: 25
summary:
  en: 'Locks protect database contents for transactions; latches protect internal data structures for threads and are held only briefly. In B+tree latch crabbing a thread holds the parent latch until the child is latched, and releases its ancestors once it reaches a safe node, one that will not split or merge. Optimistic crabbing takes read latches on the way down and a write latch only on the leaf, restarting if the leaf is unsafe. Latching a sibling uses no-wait mode: on failure, release and restart.'
  ru: 'Блокировки (locks) защищают содержимое базы для транзакций; латчи (latches) защищают внутренние структуры данных для потоков и удерживаются недолго. При «крабовом» захвате латчей в B+-дереве поток держит латч родителя, пока не захватит латч потомка, и отпускает предков, когда доходит до безопасного узла, который не расщепится и не сольётся. Оптимистичный вариант берёт латчи на чтение по пути вниз и латч на запись только на листе, а если лист небезопасен, начинает заново. Латч соседнего листа берётся в режиме no-wait: при неудаче — отпустить и начать заново.'
  uz: 'Bloklar (locks) maʼlumotlar bazasi tarkibini tranzaksiyalar uchun himoya qiladi; latchlar ichki maʼlumotlar tuzilmalarini oqimlar uchun himoya qiladi va qisqa muddat ushlab turiladi. B+ daraxtda «qisqichbaqa» usulida (crabbing) oqim bola tugun latchini olguncha ota-ona latchini ushlab turadi va xavfsiz tugunga — boʻlinmaydigan va birlashmaydigan tugunga — yetganda ajdodlarini boʻshatadi. Optimistik variant pastga tushishda oʻqish latchlarini, faqat bargda yozish latchini oladi va barg xavfsiz boʻlmasa qaytadan boshlaydi. Qoʻshni barg latchi no-wait rejimida olinadi: muvaffaqiyatsiz boʻlsa, boʻshatib qayta boshlanadi.'
terms: [latch, latch-crabbing, safe-node, no-wait-latching]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:90e36c796987ae45382f29badbfd3a12dfd1f99641b4d321aefae39a24eaefbc'
    pages: '1-231'
    note: 'Lecture 8: Index Concurrency Control (latches, hash-table latching, B+tree crabbing, optimistic crabbing, leaf scans)'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus lists latch coupling / index concurrency under week 6 (midterm scope); the lecture was delivered after the midterm, so its place in the final is not confirmed'
resources:
  - { title: "#10 - Index Concurrency Control (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=lgUNTj0Q54M", kind: "video", author: "CMU Database Group" }
---

> [!NOTE]
> **Exam status: likely, not confirmed.** The syllabus places index concurrency in week 6 (midterm material), but Lecture 8 was taught after the midterm, and the final covers "interactions among DBMS components". Locks vs latches is also needed to understand the transactions lessons.

## Locks vs latches

| | Locks | [Latches](term:latch) |
|---|---|---|
| Protect | logical database contents | in-memory data structures (pages, nodes) |
| Held by | transactions | workers (threads) |
| Duration | whole transaction | short critical section |
| Rollback | yes (changes may need undo) | none |
| Deadlocks | detected or prevented by the DBMS | avoided by coding discipline |

Latch modes: **read** (shared, many holders) and **write** (exclusive).

## Latch implementations

- **Test-and-set spin latch** — atomically set a flag, retry while it was already set. Fast when uncontended; under contention it burns CPU and bounces cache lines.
- **Compare-and-swap (CAS)** — install a new value only if memory still holds the expected value, in one atomic instruction.
- **Blocking OS mutex** (`std::mutex` → pthread → futex) — the OS can put waiters to sleep; about 25 ns per lock/unlock in the lecture's example.
- **Reader-writer latch** (`std::shared_mutex`) — tracks holders and waiters per mode; the policy must avoid starvation (e.g. a new reader queues behind a waiting writer).

## Hash table latching

In a linear-probing table all workers probe in the same direction and hold one latch at a time (release before taking the next), so no cycle of waiting can form. Resizing takes a global write latch.

- **Page latch** — one latch for all slots on a page: less state, less parallelism.
- **Slot latch** — workers can use different slots on the same page: more parallelism, more latch state.

## B+tree latch crabbing

Without protection, a search can follow a stale child pointer while a delete moves keys between leaves, and **miss a key that is still in the tree**.

[Latch crabbing (coupling)](term:latch-crabbing):

1. latch the parent;
2. latch the child **while still holding the parent**;
3. release ancestors once the child is [safe](term:safe-node).

A node is **safe** if the operation cannot cause a structural change that reaches its parent: for **insert**, the node is not full; for **delete**, it is more than half full.

- **Find** — read-latch the child, then release the parent; repeat to the leaf.
- **Insert / delete** — write-latch on the way down; release all ancestors whenever the current child is safe, otherwise keep them for a possible split/merge.

```mermaid-steps Latch crabbing on insert step by step (illustrative tree): hold the ancestor while the child is unsafe, release all of them once the child is safe
flowchart TD
  rt["Root · not full"]
  A["Inner node"]
  B["Inner node B · full"]
  L1["Leaf"]
  D["Leaf D · not full"]
  L3["Leaf"]
  rt e0@--> A
  rt e1@--> B
  A e2@--> L1
  B e3@--> D
  B e4@--> L3
  classDef wl fill:#fdeceb,stroke:#b42318,stroke-width:3px,color:#202d3d
%% step: Insert a key that belongs in leaf D (red = write latch held). Start by write-latching the root.
  class rt wl
  class A,L1,L3,e0,e2,e4 dim
%% step: Write-latch B **while still holding the root**. B is full: an insert below could split B and reach the root, so B is not safe — keep the root latch.
  class rt,B wl
  class e1 hot
  class A,L1,L3,e0,e2,e4 dim
%% step: Write-latch leaf D while holding the root and B. D is not full, so it is **safe**: release all ancestors — the root and B.
  class D wl
  class e3 hot
  class A,L1,L3,e0,e2,e4 dim
%% step: Insert the key into D and release its latch. A find does the same descent with read latches and releases the parent as soon as the child is latched.
  class D done
  class A,L1,L3,e0,e2,e4 dim
```

```question q-db-index-concurrency-001
```

### Optimistic crabbing

Basic crabbing makes every update write-latch the **root**, which becomes a bottleneck. Since most updates do not split or merge:

1. descend with **read** latches on internal nodes;
2. write-latch only the target leaf;
3. if the leaf is safe, finish; otherwise release everything and **restart** with the pessimistic write-latch protocol.

```mermaid Optimistic crabbing: the optimistic path almost always succeeds, a restart is the rare case
flowchart TD
  d["Descend with READ latches<br/>on internal nodes"] --> w["WRITE-latch the target leaf"] --> s{"Leaf safe?"}
  s -- yes --> ok(["update and finish"])
  s -- "no: split or merge possible" --> rs["release everything,<br/>restart with write latches from the root"]
  classDef good fill:#eaf6f2,stroke:#237b69,color:#173b70
  classDef bad fill:#fef3e7,stroke:#b54708,color:#202d3d
  class ok good
  class rs bad
```

```question q-db-index-concurrency-003
```

## Leaf scans and no-wait latching

Top-down latching cannot deadlock, because every worker acquires latches in the same parent-to-child order. Sideways leaf scans break this ordering: two read scans in opposite directions are fine (read latches are compatible), but a scan can meet a writer moving the other way.

Index latches have no deadlock detector, so the code must avoid cycles: request a sibling latch in [no-wait mode](term:no-wait-latching); if it fails, **release your own latches and restart** the operation. The retry is normally invisible to the application.

## Key points

- Locks protect data for transactions; latches protect data structures for threads.
- Crabbing: hold the parent until the child is latched; release ancestors at a safe node.
- Optimistic crabbing: read latches down, write latch on the leaf, restart if the leaf is unsafe.
- Sibling latches: no-wait, release and restart on failure.
