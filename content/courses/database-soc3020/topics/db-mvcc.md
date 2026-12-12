---
id: db-mvcc
title: 'Multi-version concurrency control and snapshot isolation'
examStatus: confirmed
estMinutes: 35
summary:
  en: 'In multi-version concurrency control every write creates a new version, and a read picks the version that was valid at the timestamp of the reader. Under MVTO reads never fail, while a write is rolled back if a younger transaction has already read the version. Snapshot isolation reads as of the start timestamp; first-committer-wins or first-updater-wins prevents lost updates. Snapshot isolation still allows write skew, which serializable SI (SSI) or SELECT ... FOR UPDATE fixes.'
  ru: 'В многоверсионном управлении параллелизмом (MVCC) каждая запись создаёт новую версию, а чтение выбирает версию, действительную на момент метки времени читателя. В MVTO чтения никогда не отказывают, а запись откатывается, если более молодая транзакция уже прочитала эту версию. Изоляция снимков (snapshot isolation) читает данные на момент StartTS; правила first-committer-wins или first-updater-wins предотвращают потерянные обновления. Snapshot isolation всё же допускает аномалию write skew, которую устраняют SSI или SELECT ... FOR UPDATE.'
  uz: 'Koʻp versiyali parallellikni boshqarishda (MVCC) har bir yozuv yangi versiya yaratadi, oʻqish esa oʻquvchining vaqt belgisida amalda boʻlgan versiyani tanlaydi. MVTO da oʻqishlar hech qachon rad etilmaydi, yozish esa yoshroq tranzaksiya bu versiyani allaqachon oʻqigan boʻlsa bekor qilinadi. Snapshot isolation maʼlumotlarni StartTS paytidagi holatda oʻqiydi; first-committer-wins yoki first-updater-wins qoidalari yoʻqolgan yangilanishlarning oldini oladi. Snapshot isolation baribir write skew anomaliyasiga yoʻl qoʻyadi, uni SSI yoki SELECT ... FOR UPDATE tuzatadi.'
terms: [mvcc, snapshot-isolation, first-committer-wins, write-skew]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:219abe1a643397bad8cd28fd8796631d719ca224eedab815fab42d6e100f2f0c'
    pages: '898-908'
    note: 'Textbook §18.7 Multiversion schemes (MVTO, MV2PL, Note 18.2), §18.8 Snapshot isolation (validation, write skew, SSI, FOR UPDATE)'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus week 12: timestamps, version chains, snapshot visibility, write-write conflicts, snapshot isolation, garbage collection, serializable verification (Textbook Ch. 18)'
  - sourceId: 'sha256:0a9725dbe8e8895ad8535d44a5f423baec3e6365e50fdaf2ee9943a991f9cb7b'
    pages: '83-171'
    note: 'Lecture 13 slides: MVCC history and examples (83–105), snapshot isolation and write skew (105–106), version storage, GC and indexes (111–171)'
resources:
  - { title: "#19 - Multi-Version Concurrency Control (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=niLwbfE3V9Q", kind: "video", author: "CMU Database Group" }
  - { title: "Multiversion concurrency control", url: "https://en.wikipedia.org/wiki/Multiversion_concurrency_control", kind: "article", author: "Wikipedia" }
  - { title: "Snapshot isolation", url: "https://en.wikipedia.org/wiki/Snapshot_isolation", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Week 12 of the syllabus is all about MVCC, and the learning outcomes ask you to *compare locking, timestamp ordering and MVCC*. Lecture 13 slides on MVCC are cited below; this lesson follows the textbook (§18.7–18.8) for the protocols and proofs.

## Idea

Single-version protocols delay or abort a read whose value is not available or was already overwritten. [MVCC](term:mvcc) keeps **old versions**: every `write(Q)` creates a new version, and every `read(Q)` is served from a suitable version. Main benefit: **readers never block writers and writers never block readers.**

Implementation notes (textbook Note 18.2):

- The index can point to the latest version, which links to older ones (a *version chain*); if the indexed attribute changes, the index needs an entry per version.
- A delete creates a new version with a "deleted" marker; readers skip it.
- Primary-key checks must allow several versions of the *same* record.

```mermaid-steps Illustrative version chain step by step: a read at TS = 25, a writer with TS = 22 rolled back, a new version from TS = 35 and garbage collection
flowchart TB
  idx[["Index entry for Q"]]
  v4["Q · version 4<br/>W-ts = 35<br/>R-ts = 35"]
  v3["Q · version 3<br/>W-ts = 30<br/>R-ts = 30"]
  v2["Q · version 2<br/>W-ts = 20<br/>R-ts = 20"]
  v1["Q · version 1<br/>W-ts = 10<br/>R-ts = 10"]
  idx e0@--> v4
  v4 e1@--> v3
  idx e2@--> v3
  v3 e3@--> v2
  v2 e4@--> v1
  r25(["TS = 25: read(Q)"]) e5@-. "largest W-ts ≤ 25" .-> v2
  w22(["TS = 22: write(Q)"]) e6@-. "22 < R-ts = 25" .-> v2
  w35(["TS = 35: write(Q)"]) e7@-. "creates version 4" .-> v4
  classDef bad fill:#fdeceb,stroke:#b42318,stroke-width:2px,color:#202d3d
%% step: Every write(Q) created a new version. The index entry points to the latest version, which links to older ones — a version chain.
  class v4,w35,e0,e1,e7,r25,w22,e5,e6 ghost
%% step: read(Q) with TS = 25 takes the version with the largest W-ts ≤ 25: version 2. **A read never fails and never waits**; R-ts of version 2 becomes 25.
  v2["Q · version 2<br/>W-ts = 20<br/>R-ts = 25"]
  class v2 now
  class e5 hot
  class v4,w35,e0,e1,e7,w22,e6 ghost
%% step: write(Q) with TS = 22: its Qk is again version 2 (largest W-ts ≤ 22). 22 < R-ts = 25 — a younger transaction already read Qk, so this writer is rolled back.
  v2["Q · version 2<br/>W-ts = 20<br/>R-ts = 25"]
  class w22 bad
  class e6 hot
  class r25,e5 dim
  class v4,w35,e0,e1,e7 ghost
%% step: write(Q) with TS = 35: Qk = version 3, and 35 ≥ R-ts = 30, so a **new version** 4 with W-ts = 35 is created; the index now points to it.
  v2["Q · version 2<br/>W-ts = 20<br/>R-ts = 25"]
  class v4 now
  class e0,e1,e7 hot
  class e2 ghost
  class r25,w22,e5,e6 dim
%% step: Garbage collection: if the oldest active transaction has TS = 25, versions 1 and 2 both have older W-ts, so the older of the two — version 1 — will never be read again and can be deleted.
  v2["Q · version 2<br/>W-ts = 20<br/>R-ts = 25"]
  class v1,e4 dim
  class e2,w22,e6,w35,e7 ghost
  class r25 open
```

## Multiversion timestamp ordering (MVTO)

Each version $Q_k$ stores its content, $W\text{-}ts(Q_k)$ (timestamp of the creator) and $R\text{-}ts(Q_k)$ (largest reader timestamp). Let $Q_k$ be the version with the largest $W\text{-}ts \le TS(T_i)$:

1. `read(Q)` → return $Q_k$. **A read never fails and never waits.**
2. `write(Q)`: if $TS(T_i) < R\text{-}ts(Q_k)$ → roll back $T_i$ (a younger txn already read $Q_k$); if $TS(T_i) = W\text{-}ts(Q_k)$ → overwrite $Q_k$; otherwise create a new version.

Downsides: each read also updates $R\text{-}ts$ (an extra write), and conflicts are resolved by rollbacks.

**Garbage collection:** if two versions both have $W\text{-}ts$ older than the oldest active transaction, the older of the two will never be read again and can be deleted.

```question q-db-mvcc-001
```

## Multiversion two-phase locking (MV2PL)

- **Update transactions** use rigorous 2PL (hold all locks to the end) and create new versions; at commit each new version gets timestamp `ts-counter + 1`, then the counter is incremented.
- **Read-only transactions** take the current `ts-counter` at start and read versions like MVTO — they never wait and never take locks.
- Schedules are recoverable and cascadeless.

## Snapshot isolation (SI)

[Snapshot isolation](term:snapshot-isolation) (Oracle, PostgreSQL, SQL Server) gives each transaction a snapshot of the committed database as of its start.

- Timestamps: $StartTS(T_i)$ and $CommitTS(T_i)$ (taken at validation). A version created by $T_i$ is stamped $CommitTS(T_i)$.
- **Visibility:** $T_i$ reads the latest version with timestamp $\le StartTS(T_i)$, so it sees everything committed before it started and nothing after.
- Updates stay in a private workspace until validation; installing them is atomic.

**Preventing lost updates** between concurrent updaters of the same item:

- [First committer wins](term:first-committer-wins): at validation, if some item $T_i$ wants to write has a version with timestamp between $StartTS(T_i)$ and $CommitTS(T_i)$, $T_i$ aborts.
- **First updater wins**: take a write lock on update; if a concurrent transaction already updated the item, abort; if a concurrent holder commits, abort; if it aborts, continue.

> [!CAUTION]
> **SI is not serializable.** [Write skew](term:write-skew): two concurrent transactions each read data the other writes, but write **different** items, so neither SI rule fires. Example: checking = \$100, savings = \$200, rule "sum ≥ 0". $T_{36}$ withdraws \$200 from checking, $T_{37}$ withdraws \$200 from savings; each sees sum = \$100 on its own snapshot, both commit, and the final sum is −\$100.

```mermaid Write skew from the textbook: each transaction checks the rule on its own snapshot, they write different rows — and SI notices nothing
sequenceDiagram
  participant T36
  participant DB as Database
  participant T37
  Note over DB: checking = 100, savings = 200
  T36->>DB: read both (snapshot sum = 300)
  T37->>DB: read both (snapshot sum = 300)
  Note over T36: withdraw 200 from checking:<br/>own view sum = 100 ≥ 0
  Note over T37: withdraw 200 from savings:<br/>own view sum = 100 ≥ 0
  T36->>DB: write checking = −100, commit
  T37->>DB: write savings = 0, commit
  Note over DB: different items, so no SI rule fires:<br/>final sum = −100
```

```question q-db-mvcc-003
```

Ways to get serializability on top of SI:

- **Serializable snapshot isolation (SSI)** (PostgreSQL ≥ 9.1) — track read-write conflicts between concurrent transactions; roll one back if a transaction has both an incoming and an outgoing rw-edge.
- Run update transactions at the serializable level and long readers under SI (SQL Server).
- Add `SELECT … FOR UPDATE` to create an artificial conflict: data read is treated as if updated.
- Integrity constraints (primary/foreign keys) are checked against the **current** database at commit, not against the snapshot.

## MVCC vs single-version protocols

| | 2PL | T/O | MVCC / SI |
|---|---|---|---|
| Readers block writers? | yes | no (rollbacks instead) | **no** |
| Long read-only transactions | block updaters | may be restarted | run on a snapshot, never wait |
| Serializable? | yes | yes | MVTO/MV2PL yes; plain SI **no** (write skew) |
| Extra cost | lock manager | timestamps per item | version storage + garbage collection |

## MVCC design decisions

MVCC changes more than the protocol. Lecture 13 (slide 111) lists five decisions: the concurrency control protocol, version storage, garbage collection, index management and deletes.

**Version storage.** Each logical tuple has a version chain, and indexes point to its head. Three storage schemes:

- **append-only:** all versions live in the same table space, mixed together, and each update appends a new version;
- **time-travel:** on update, the current version is copied to a separate time-travel table and the master version is overwritten;
- **delta:** on update, only the modified column values are copied to a delta space; older versions are rebuilt by applying deltas in reverse.

**Chain ordering.** Oldest-to-newest appends each new version at the end, so lookups must traverse the chain. Newest-to-oldest must update the index for every new version but does not traverse on lookup; the lecture calls it typically better, because most transactions only need the newest version.

**Garbage collection.** A version can be reclaimed when no active transaction can see it, or when it was created by an aborted transaction. Two approaches:

- **tuple-level:** background vacuuming scans the table periodically, or cooperative cleaning lets workers find reclaimable versions while traversing the chain (this works only with oldest-to-newest);
- **transaction-level:** each transaction keeps its read/write set and hands it to a central vacuum worker on commit or abort, so no tuple scan is needed.

**Indexes.** The primary key index points to the chain head. Changing a primary key counts as a DELETE plus an INSERT. Secondary indexes use either logical pointers (a stable tuple id, which needs an extra indirection) or physical pointers (the address of the chain head). MVCC indexes usually store no version information, so one key can point to different tuples in different snapshots; every index must therefore support duplicate keys, and conditional inserts check uniqueness atomically.

**Deletes.** A tuple is physically removed only when none of its versions is visible. The logical delete is recorded with a deleted flag (in the tuple header or a column) or a tombstone (an empty physical version).

```question q-db-mvcc-008
```

## Key points

- Every write creates a version; reads pick the version valid at the reader's timestamp.
- MVTO: reads never fail; writes roll back if a younger transaction read the version.
- SI: read as of StartTS; first-committer-wins / first-updater-wins prevent lost updates.
- SI allows write skew; SSI or `FOR UPDATE` fixes it.
