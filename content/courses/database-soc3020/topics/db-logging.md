---
id: db-logging
title: 'Database logging: WAL, buffer policies, checkpoints'
examStatus: unverified
estMinutes: 30
summary:
  en: 'A transaction counts as committed once its commit record is on stable storage. Write-ahead logging (WAL) writes a log record before the data page it describes, and all log records of a transaction before its commit record. Buffer policies: steal (dirty pages of uncommitted transactions may be written to disk) requires undo; no-force (pages need not be flushed at commit) requires redo; steal plus no-force is the standard choice. Group commit amortizes log flushes, and fuzzy checkpoints avoid stopping the system.'
  ru: 'Транзакция считается зафиксированной, когда её запись commit оказалась в стабильной памяти. Журнал с упреждающей записью (WAL) пишет запись журнала раньше, чем страницу данных, которую она описывает, и все записи транзакции раньше её записи commit. Политики буфера: steal (грязные страницы незавершённых транзакций можно писать на диск) требует undo; no-force (страницы не обязательно сбрасывать при commit) требует redo; стандартный выбор — steal плюс no-force. Групповой commit распределяет стоимость сброса журнала, а нечёткие (fuzzy) контрольные точки не останавливают систему.'
  uz: 'Tranzaksiya uning commit yozuvi barqaror xotiraga yozilganda tasdiqlangan hisoblanadi. Oldindan yoziladigan jurnal (WAL) jurnal yozuvini u tavsiflagan maʼlumot sahifasidan oldin, tranzaksiyaning barcha yozuvlarini esa uning commit yozuvidan oldin yozadi. Bufer siyosatlari: steal (tugallanmagan tranzaksiyalarning iflos sahifalarini diskka yozish mumkin) undo ni talab qiladi; no-force (commit da sahifalarni majburan yozish shart emas) redo ni talab qiladi; standart tanlov — steal va no-force. Guruhli commit jurnalni yozish narxini taqsimlaydi, noaniq (fuzzy) nazorat nuqtalari esa tizimni toʻxtatmaydi.'
terms: [write-ahead-logging, steal-no-force, group-commit, fuzzy-checkpoint, physiological-logging, lsn]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:219abe1a643397bad8cd28fd8796631d719ca224eedab815fab42d6e100f2f0c'
    pages: '936-959, 970-972'
    note: 'Textbook §19.1 failures, §19.3 log records/commit/checkpoints, §19.4.3 group commit, §19.5 buffer management (WAL, force/steal, fuzzy checkpoints), §19.9 LSNs and physiological logging'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus week 13: WAL, log records, LSNs, physiological logging, force/no-force, steal/no-steal, group commit, fuzzy checkpoints (Textbook Ch. 19)'
  - sourceId: 'sha256:dbe416e719a38b408577c0e1b7bb28184e0f39668c5f79a7e42cfd1600b05bc0'
    pages: '9-10, 53-64, 75-83, 87-88'
    note: 'Lecture 14 slides: buffer pool and policies (9-10, 75), WAL protocol and group commit (53-64), logging schemes (77-79), change data capture (80), checkpoints (81-88)'
resources:
  - { title: "F2023 #19 - Database Logging (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=-mY8ALcJVTk", kind: "video", author: "CMU Database Group" }
  - { title: "Write-ahead logging", url: "https://en.wikipedia.org/wiki/Write-ahead_logging", kind: "article", author: "Wikipedia" }
---

> [!WARNING]
> **May not be on the final.** The syllabus lists logging and recovery (lecture 14, the last topic), but the instructor reportedly said the last topic may be left out. This is not confirmed: study it after the other topics.

## Why it matters for the exam

Week 13 (logging) and week 14 (recovery) are both in the syllabus for the final, which assesses "transaction/recovery reasoning". Lecture 14 slides on logging are cited below; this lesson follows the textbook (Chapter 19). Know which buffer policy needs undo or redo, the WAL rule, and how checkpoints shorten recovery.

## Failures and storage

- **Transaction failure** — logical error or system error (e.g. deadlock victim).
- **System crash** — power loss or software bug; volatile memory is lost, non-volatile storage survives.
- **Disk failure** — non-volatile storage is lost; recover from a dump/backup plus the log.

Recovery has two parts: work done **during normal processing** (logging) so that we can recover, and the **restart actions** after a failure (see the recovery lesson).

## Log records

The log is an append-only sequence of records on stable storage.

- Update record $\langle T_i, X_j, V_1, V_2 \rangle$: transaction, data item, **old value** $V_1$ (for undo), **new value** $V_2$ (for redo).
- $\langle T_i\ \text{start} \rangle$, $\langle T_i\ \text{commit} \rangle$, $\langle T_i\ \text{abort} \rangle$.
- Redo-only **compensation log records** are written during rollback.

A transaction is **committed** exactly when its $\langle T_i\ \text{commit} \rangle$ record reaches stable storage; the data pages may be written much later.

```question q-db-logging-004
```

## Write-ahead logging

Log records are buffered in memory and written ("forced") in blocks. To keep atomicity, the [write-ahead logging](term:write-ahead-logging) rules hold:

1. $T_i$ commits only after $\langle T_i\ \text{commit} \rangle$ is on stable storage.
2. Before the commit record is written, **all** log records of $T_i$ must be on stable storage.
3. **WAL rule:** before a data block is written to disk, all log records for data in that block must be on stable storage.

```mermaid-steps WAL step by step: log first, data later; commit means the commit record is in stable storage
flowchart LR
  T(["Transaction Ti"])
  subgraph mem["Memory · volatile"]
    LB["Log buffer"]
    BP["Buffer pool<br/>page that holds X"]
  end
  subgraph stable["Disk · stable storage"]
    SL[("Stable log")]
    D[("Data on disk")]
  end
  T e0@-->|"⟨Ti, X, V1, V2⟩"| LB
  T e1@-->|"update X"| BP
  LB e2@-->|"force"| SL
  BP e3@-->|"write page"| D
  T e4@-->|"⟨Ti commit⟩"| LB
%% step: Ti updates X. First an update record ⟨Ti, X, V1, V2⟩ — old value V1 for undo, new value V2 for redo — goes to the log buffer in memory.
  class T now
  class LB open
  class e0 hot
  class e1,e2,e3,e4 ghost
%% step: Then Ti changes the page that holds X in the buffer pool. The page is now dirty; nothing has reached the disk yet.
  class LB,BP open
  class e0 path
  class e1 hot
  class e2,e3,e4 ghost
%% step: **WAL rule**: before a data block is written to disk, all log records for data in that block must be on stable storage. So the log is forced first.
  class BP open
  class SL now
  class e0,e1 path
  class e2 hot
  class e3,e4 ghost
%% step: Only now may the dirty page be written to disk — at any later moment, for example when it is evicted.
  class SL done
  class D open
  class e0,e1,e2 path
  class e3 hot
  class e4 ghost
%% step: Commit: all of Ti's log records and then ⟨Ti commit⟩ are forced to stable storage. **Ti is committed exactly when its commit record is on stable storage**; data pages may reach disk much later.
  class SL done
  class e0,e1,e3 path
  class e4,e2 hot
```

## Buffer policies: steal / force

| Policy | Meaning |
|---|---|
| **Force** | all pages modified by a txn are written to disk at commit |
| **No-force** | a txn may commit with dirty pages still in memory |
| **Steal** | dirty pages of uncommitted txns may be written to disk (e.g. on eviction) |
| **No-steal** | pages of active txns are never written to disk |

- **Steal ⟹ need UNDO** (uncommitted changes can be on disk).
- **No-force ⟹ need REDO** (committed changes may not be on disk).

Most systems use [steal + no-force](term:steal-no-force): fastest at run time (no forced page writes at commit, no pinning of huge updates) but recovery needs both undo and redo. No-steal does not work for transactions that update more data than fits in memory.

```mermaid Buffer policies: steal requires UNDO, no-force requires REDO
quadrantChart
  x-axis No-steal --> Steal
  y-axis Force --> No-force
  quadrant-1 UNDO and REDO
  quadrant-2 REDO only
  quadrant-3 no undo, no redo
  quadrant-4 UNDO only
  Most systems: [0.8, 0.82]
```

```question q-db-logging-001
```

## Group commit

Forcing the log for every commit is slow. [Group commit](term:group-commit) waits until several transactions finish (or a timeout passes) and forces their commit records together in one block.

> [!TIP]
> Textbook numbers: a log-block write to hard disk takes 5–10 ms, so without group commit at most 100–200 commits/s. With records of 10 transactions per block, group commit allows 1000–2000 commits/s. The cost is a slight delay for each committing transaction.

## Checkpoints

Without checkpoints, recovery would scan the whole log and redo work already on disk.

**Simple (quiescent) checkpoint:** stop updates; force the log; write all modified buffer blocks to disk; write $\langle \text{checkpoint } L \rangle$, where $L$ = active transactions. At recovery, only transactions in $L$ or started after the checkpoint matter: **redo** those with commit/abort in the log, **undo** those without.

```question q-db-logging-007
```

A [fuzzy checkpoint](term:fuzzy-checkpoint) lets transactions continue updating while dirty blocks are written: write the checkpoint record, then flush the list of blocks that were dirty, and only then update the on-disk `last-checkpoint` pointer, so an incomplete checkpoint is never used. ARIES goes further: its checkpoint records only the dirty page table and active transactions and flushes pages continuously in the background.

## LSNs and physiological logging (ARIES)

- Every log record has a [log sequence number (LSN)](term:lsn) that grows with log position.
- Every page stores **PageLSN** = LSN of the last log record that updated it. Redo skips records with LSN ≤ PageLSN.
- Each log record stores **PrevLSN** — the previous record of the same transaction (backward chain for undo).
- [Physiological logging](term:physiological-logging): *physical* to a page (the page is identified exactly) but *logical* inside it (e.g. "delete record 3 on page 4894"). Much smaller than logging every shifted byte of a slotted page, but not idempotent — hence PageLSN checks.

## Change data capture

Change data capture (CDC) automatically propagates changes from the DBMS to external systems, to replicate and synchronize data. Lecture 14 (slide 80) lists three approaches:

- **WAL:** read the log that the DBMS already writes;
- **triggers:** the database runs a procedure on each change;
- **timestamps:** pick up rows whose timestamp is newer than the last sync.

Some systems do CDC automatically; others need third-party tools.

## Key points

- Commit = commit record on stable storage.
- WAL: log before data; all of a txn's log records before its commit record.
- Steal → undo; no-force → redo; steal + no-force is standard.
- Group commit amortizes log forces; fuzzy checkpoints avoid stopping the system.
