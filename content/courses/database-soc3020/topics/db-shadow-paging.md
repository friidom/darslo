---
id: db-shadow-paging
title: 'Shadow paging and the NO-STEAL + FORCE policy'
examStatus: unverified
estMinutes: 20
summary:
  en: 'Shadow paging needs neither undo nor redo: each write goes to a shadow copy, and commit switches the root pointer to the shadow. It is a NO-STEAL + FORCE scheme, easy to recover but costly: whole-page copies, commit flushes, fragmentation, garbage collection and one writer at a time. Most DBMSs use WAL with STEAL + NO-FORCE instead, because WAL turns random page writes into sequential log writes.'
  ru: 'Теневые страницы (shadow paging) не требуют ни отката, ни повтора: каждая запись идёт в теневую копию, а фиксация переключает корневой указатель на тень. Это схема NO-STEAL + FORCE: восстановление простое, но дорогое из-за копирования страниц, сброса при фиксации, фрагментации, сборки мусора и одного писателя за раз. Большинство СУБД вместо этого используют WAL с STEAL + NO-FORCE, потому что WAL превращает случайные записи страниц в последовательные записи журнала.'
  uz: 'Soya sahifalash (shadow paging) bekor qilish ham, qayta bajarish ham talab qilmaydi: har bir yozuv soya nusxaga boradi, fiksatsiya ildiz koʻrsatkichini soyaga almashtiradi. Bu NO-STEAL + FORCE sxemasi: tiklash oddiy, lekin qimmat, chunki sahifalar nusxalanadi, fiksatsiyada yuvilib tushadi, ma’lumot parchalanadi, axlat yigʻish kerak boʻladi va bir vaqtda faqat bitta yozuvchi ishlaydi. Koʻpchilik DBMSlar oʻrniga STEAL + NO-FORCE bilan WAL ishlatadi, chunki WAL tasodifiy sahifa yozuvlarini ketma-ket jurnal yozuvlariga aylantiradi.'
terms: [shadow-paging, no-steal-force]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:dbe416e719a38b408577c0e1b7bb28184e0f39668c5f79a7e42cfd1600b05bc0'
    pages: '27-28, 40-42, 52-53, 75, 110'
    note: 'Lecture 14 "Database Logging and Recovery" slides: NO-STEAL + FORCE (27), shadow paging and its undo and redo (28, 40), disadvantages and the SQLite journal (41-42), random writes and WAL (52-53), buffer policies (75), sequential log flushes (110)'
---

> [!WARNING]
> **May not be on the final.** The syllabus lists logging and recovery (lecture 14, the last topic), but the instructor reportedly said the last topic may be left out. This is not confirmed: study it after the other topics.

## Why it matters for the exam

Lecture 14 covers logging and recovery. Shadow paging is the one scheme in it that needs neither undo nor redo, so it is a natural comparison with WAL: know why it is simple to recover, and why most systems still keep a log.

## Buffer policy: NO-STEAL + FORCE

With [no-steal-force](term:no-steal-force) the buffer pool is restricted in both directions:

- **No-steal:** dirty pages of an uncommitted transaction are never written to disk, so an aborted transaction leaves nothing on disk that needs undoing.
- **Force:** every page the transaction changed is written to disk before it commits, so a committed transaction never needs redoing.

The lecture calls this the easiest policy to implement. Its limit: a write set larger than physical memory cannot be supported, because the uncommitted changes must stay in memory.

> [!NOTE]
> The argument "no redo" assumes that a disk write of a page is atomic. The lecture states this assumption explicitly.

## Shadow paging

Instead of changing pages in place, shadow paging copies a page on write, so there are two versions:

- **master:** the database as of the last commit, containing only changes from committed transactions;
- **shadow:** a temporary database holding the changes of the running transaction.

On commit, the DBMS overwrites the root so that it points at the shadow; the shadow becomes the new master.

**Recovery:**

- **Undo:** remove the shadow pages. The master and the root pointer are left alone.
- **Redo:** not needed at all.

An uncommitted change never reaches the master, and a committed change takes effect when the root is switched.

```question q-db-shadow-paging-001
```

```question q-db-shadow-paging-002
```

## Disadvantages

Copying the whole page table on every write is expensive. Store the page table as a B+tree (LMDB does this) and copy only the paths to the updated leaves. The lecture still lists these costs:

- **commit overhead:** every updated page, the page table and the root must be flushed;
- **fragmentation:** data gets spread out, which hurts sequential scans;
- **garbage collection:** old page versions have to be reclaimed;
- **concurrency:** only one writer transaction at a time, or transactions run in batches.

```question q-db-shadow-paging-003
```

## Example: SQLite's rollback journal

Before 2010, SQLite used a rollback mode that is close to shadow paging in spirit. Before a master page is overwritten, the original page is copied to a separate journal file. After a restart, if the journal file exists, the DBMS restores it to undo the uncommitted changes.

## Why most systems keep the log

Shadow paging writes random, non-contiguous pages to disk. The lecture asks how to turn random writes into sequential ones, and the answer is the write-ahead log: changes go to a separate log, and log flushes are sequential, synchronous writes to disk. With WAL the buffer policy is STEAL + NO-FORCE, which needs both undo and redo.

```question q-db-shadow-paging-004
```

## Key points

- NO-STEAL + FORCE needs neither undo nor redo, but cannot handle write sets larger than memory.
- Shadow paging: copy on write, commit by switching the root pointer; undo means discarding the shadow pages; redo is not needed.
- Costs: flushes at commit, fragmentation, garbage collection, one writer at a time.
- WAL is preferred because it turns random page writes into sequential log writes.
