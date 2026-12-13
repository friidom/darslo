---
id: db-recovery-aries
title: 'Crash recovery and ARIES'
examStatus: unverified
estMinutes: 35
summary:
  en: 'ARIES recovers from a crash in phases: analysis, then redo (forward over everything, repeating history), then undo (backward, losers only). The redo pass starts at RedoLSN, the minimum RecLSN in the dirty page table, and skips a record if the page is not dirty, if the LSN of the record is below the RecLSN of the page, or if PageLSN ≥ LSN. Undo writes compensation log records (CLRs), which are never undone; their UndoNextLSN skips work that was already undone.'
  ru: 'ARIES восстанавливается после сбоя по фазам: анализ, затем redo (вперёд по всему журналу, «повторение истории»), затем undo (назад, только для проигравших транзакций). Проход redo начинается с RedoLSN — минимального RecLSN в таблице грязных страниц — и пропускает запись, если страница не грязная, если LSN записи меньше RecLSN страницы или если PageLSN ≥ LSN. Undo пишет компенсационные записи (CLR), которые никогда не откатываются; их UndoNextLSN пропускает уже отменённую работу.'
  uz: 'ARIES nosozlikdan keyin bosqichma-bosqich tiklanadi: tahlil, soʻng redo (butun jurnal boʻylab oldinga, «tarixni takrorlash»), soʻng undo (orqaga, faqat yutqazgan tranzaksiyalar uchun). Redo oʻtishi RedoLSN dan — iflos sahifalar jadvalidagi eng kichik RecLSN dan — boshlanadi va sahifa iflos boʻlmasa, yozuv LSN i sahifaning RecLSN idan kichik boʻlsa yoki PageLSN ≥ LSN boʻlsa, yozuvni oʻtkazib yuboradi. Undo kompensatsiya yozuvlarini (CLR) yozadi, ular hech qachon bekor qilinmaydi; ularning UndoNextLSN i allaqachon bekor qilingan ishni oʻtkazib yuboradi.'
terms: [compensation-log-record, dirty-page-table, repeating-history, lsn]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:219abe1a643397bad8cd28fd8796631d719ca224eedab815fab42d6e100f2f0c'
    pages: '946-954, 970-975'
    note: 'Textbook §19.3.5 redo/undo with the log, §19.4 recovery algorithm (rollback, redo and undo phases), §19.9 ARIES (data structures, analysis/redo/undo passes, Fig. 19.10)'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus week 14: restart recovery; analysis, redo, undo; transaction and dirty-page tables; CLRs; checkpoints; ARIES reasoning (Textbook Ch. 19)'
  - sourceId: 'sha256:dbe416e719a38b408577c0e1b7bb28184e0f39668c5f79a7e42cfd1600b05bc0'
    pages: '92-171'
    note: 'Lecture 14 slides: crash recovery overview (92), ARIES main ideas and WAL bookkeeping (94-101), commit, abort and CLRs (109-127), non-fuzzy and fuzzy checkpoints, ATT and DPT (129-141), analysis, redo and undo phases (142-157), crashes during recovery and the ARIES conclusion (168-170)'
resources:
  - { title: "#21 - Database Recovery with ARIES (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=yVpzHdAP0TY", kind: "video", author: "CMU Database Group" }
  - { title: "Algorithms for Recovery and Isolation Exploiting Semantics", url: "https://en.wikipedia.org/wiki/Algorithms_for_Recovery_and_Isolation_Exploiting_Semantics", kind: "article", author: "Wikipedia" }
---

> [!WARNING]
> **May not be on the final.** The syllabus lists logging and recovery (lecture 14, the last topic), but the instructor reportedly said the last topic may be left out. This is not confirmed: study it after the other topics.

## Why it matters for the exam

The syllabus asks you to **trace recovery for committed, active and aborted transactions after a crash**. Expect a short log and questions like "which transactions are redone/undone", "where does redo start", "what CLRs are written". Lecture 14 slides on ARIES are cited below; this lesson follows the textbook (Chapter 19).

## Rollback during normal operation

To roll back $T_i$, scan the log **backward**. For each $\langle T_i, X_j, V_1, V_2 \rangle$:

1. write the old value $V_1$ back to $X_j$;
2. append a redo-only [compensation log record](term:compensation-log-record) $\langle T_i, X_j, V_1 \rangle$ (never undone itself).

When $\langle T_i\ \text{start} \rangle$ is reached, append $\langle T_i\ \text{abort} \rangle$.

## The basic recovery algorithm (textbook §19.4)

After a crash, two phases:

1. **Redo phase** — scan **forward** from the last checkpoint and replay **every** update and redo-only record, including those of transactions that will be rolled back. Maintain `undo-list`: start with $L$ from ⟨checkpoint $L$⟩, add $T_i$ at ⟨$T_i$ start⟩, remove at ⟨$T_i$ commit⟩ or ⟨$T_i$ abort⟩.
2. **Undo phase** — scan **backward** from the end and undo every record of a transaction in `undo-list` (writing CLRs); at ⟨$T_i$ start⟩ write ⟨$T_i$ abort⟩ and remove $T_i$. Stop when the list is empty.

> [!TIP]
> Textbook example: $T_0$ moves \$50 from A (1000) to B (2000); $T_1$ withdraws \$100 from C (700). If the crash happens after ⟨$T_0$ commit⟩ but before ⟨$T_1$ commit⟩: redo $T_0$, undo $T_1$ → A = 950, B = 2050, C = 700. If ⟨$T_1$ commit⟩ also reached the log: redo both → C = 600.

```question q-db-recovery-aries-005
```

## ARIES

ARIES is the state-of-the-art method. Compared with the basic algorithm it:

1. uses [LSNs](term:lsn) and stores a **PageLSN** in every page to know which updates a page already contains;
2. supports **physiological** redo;
3. keeps a [dirty page table](term:dirty-page-table) (DPT) to avoid unnecessary redo;
4. uses fuzzy checkpoints that do not force dirty pages.

**Data structures**

| Structure | Contents |
|---|---|
| Log record | LSN, **PrevLSN** (previous record of the same txn) |
| CLR | redo-only undo action + **UndoNextLSN** (next record of this txn still to undo) |
| Page | **PageLSN** — LSN of the last update applied to the page |
| Dirty page table | per dirty buffer page: **RecLSN** — LSN of the first record that dirtied it since it was fetched |
| Checkpoint record | DPT + active transactions with their **LastLSN** |

### Three passes

1. **Analysis** — start at the last complete checkpoint; load DPT and the active-txn list. Scan forward: add new transactions to `undo-list`, remove those that end; add newly dirtied pages to the DPT with RecLSN = that record's LSN. Set **RedoLSN = min RecLSN** in the DPT.
2. **Redo** — [repeat history](term:repeating-history): scan forward from RedoLSN and redo every update unless
   - the page is not in the DPT, or the record's LSN < the page's RecLSN (skip without reading the page); or
   - after fetching, **PageLSN ≥ LSN** of the record (already applied).
3. **Undo** — one backward scan undoing all transactions in `undo-list`, always processing the largest next LSN among them. Each undo writes a CLR with UndoNextLSN = PrevLSN of the undone record; if a CLR is met, jump to its UndoNextLSN (that work was already undone).

```mermaid-steps The three ARIES passes on the Fig. 19.10 example: redo starts before the checkpoint, undo goes back only for the unfinished T145
flowchart TB
  subgraph A["1 · Analysis — forward from the last checkpoint"]
    direction LR
    a1["7568<br/>checkpoint"] e0@--> a2(["end of log"])
  end
  subgraph R["2 · Redo — forward from RedoLSN, repeating history"]
    direction LR
    r1["7564<br/>RedoLSN = min RecLSN"] e1@--> r2(["end of log"])
  end
  subgraph U["3 · Undo — backward, losers only"]
    direction RL
    u1["7567<br/>T145 LastLSN"] e2@-->|"PrevLSN chain"| u0["7563<br/>T145 start"]
  end
  A e3@--> R
  R e4@--> U
%% step: Analysis starts at the last complete checkpoint (LSN 7568), loads the dirty page table and the active transactions, and scans forward to the end of the log. RedoLSN = min RecLSN in the DPT = 7564.
  class a1 now
  class a2 open
  class e0 hot
  class r1,r2,u1,u0 dim
  class e1,e2,e3,e4 ghost
%% step: Redo starts at 7564 — before the checkpoint, because ARIES checkpoints do not flush dirty pages. It repeats history: every update is redone unless the page is not in the DPT, LSN < RecLSN, or PageLSN ≥ LSN.
  class a1,a2 done
  class r1 now
  class r2 open
  class e1,e3 hot
  class u1,u0 dim
  class e2,e4 ghost
%% step: Undo: only T145 is incomplete. One backward scan starts at its LastLSN 7567 and follows the PrevLSN chain to ⟨T145 start⟩ at 7563, writing a CLR for every undone record.
  class a1,a2,r1,r2 done
  class u1 now
  class u0 open
  class e2,e4 hot
%% step: Redo first (forward, everything — repeating history), then undo (backward, losers only).
  class a1,a2,r1,r2,u1,u0 done
```

```mermaid Should the redo pass repeat this log record?
flowchart TD
  r["Log record with LSN for page P"] --> q1{"P in the dirty page table<br/>and LSN ≥ RecLSN(P)?"}
  q1 -- no --> s1["skip without reading the page"]
  q1 -- yes --> f["fetch page P"] --> q2{"PageLSN(P) ≥ LSN?"}
  q2 -- yes --> s2["already applied: skip"]
  q2 -- no --> redo["redo the update"]
  classDef skip fill:#f4f6f8,stroke:#8a95a3,color:#5a6474
  classDef go fill:#eaf6f2,stroke:#237b69,color:#173b70
  class s1,s2 skip
  class redo go
```

```question q-db-recovery-aries-002
```

> [!NOTE]
> Textbook Fig. 19.10: the last checkpoint is at LSN 7568, but **redo starts at 7564** because ARIES checkpoints do not flush dirty pages — RedoLSN is the minimum RecLSN in the DPT. Only $T_{145}$ is incomplete, so the undo pass starts at its LastLSN 7567 and goes back to ⟨$T_{145}$ start⟩ at 7563.

Other ARIES features: **nested top actions** (e.g. page allocation that must not be undone; skipped with a dummy CLR), recovery independence, savepoints, fine-grained locking.

```question q-db-recovery-aries-003
```

## Details from the lecture slides

**Redo.** The DBMS repeats history: it redoes every update and CLR, including those of transactions that will abort. It starts from the smallest recLSN in the dirty page table. An update is skipped when:

- the page is not in the dirty page table;
- the record's LSN is below the page's recLSN, so the change already reached disk;
- the record's LSN is at most the page's pageLSN; checking this means reading the page from disk.

A redo writes no new log records and forces no flushes. At the end of redo, a TXN-END record is written for each committed transaction and it is removed from the ATT.

**Undo.** Undo every transaction that was active at the crash (status U in the ATT). Process them in reverse LSN order: each step picks the largest lastLSN in the table, and a CLR is written for every change.

**Crashes during recovery.** A crash during analysis means running recovery again. A crash during redo means redoing everything again.

**Performance.** During redo, changes can be flushed asynchronously in the background, on the assumption that the system will not crash again. During undo, changes can be rolled back lazily, before new transactions access the pages.

```question q-db-recovery-aries-008
```

## Key points

- Redo first (forward, everything — repeating history), then undo (backward, losers only).
- Undo writes CLRs; CLRs are never undone; UndoNextLSN skips already-undone work.
- ARIES: RedoLSN = min RecLSN; skip redo if page not dirty, LSN < RecLSN, or PageLSN ≥ LSN.
