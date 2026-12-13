---
id: db-sorting-aggregation
title: 'Sorting and aggregation algorithms'
examStatus: confirmed
estMinutes: 25
summary:
  en: 'External merge sort with B buffer pages needs 1 + ⌈log_(B−1) ⌈N/B⌉⌉ passes over N pages, and each pass costs 2N I/Os. For ORDER BY ... LIMIT, a top-N heap sort works when N rows fit in memory. Scanning a clustered B+tree beats an external sort; an unclustered one usually loses. Hash aggregation partitions the input with h1, then rehashes each partition with h2 and keeps running values.'
  ru: 'Внешняя сортировка слиянием с B страницами буфера требует 1 + ⌈log_(B−1) ⌈N/B⌉⌉ проходов по N страницам, и каждый проход стоит 2N операций ввода-вывода. Для ORDER BY ... LIMIT подходит top-N сортировка кучей, если N строк помещаются в памяти. Сканирование кластеризованного B+-дерева выгоднее внешней сортировки; некластеризованного — обычно нет. Хеш-агрегация разбивает вход функцией h1, затем перехеширует каждую часть функцией h2 и хранит текущие значения.'
  uz: 'B ta bufer sahifali tashqi birlashtirib saralash N sahifa ustida 1 + ⌈log_(B−1) ⌈N/B⌉⌉ marta oʻtishni talab qiladi, har bir oʻtish 2N kiritish-chiqarish amaliga teng. ORDER BY ... LIMIT uchun N ta qator xotiraga sigʻsa, top-N uyum saralash mos keladi. Klasterlangan B+ daraxtni skanerlash tashqi saralashdan yutadi; klasterlanmagani odatda yutqazadi. Hash agregatsiya kirishni h1 bilan boʻlaklaydi, soʻng har bir boʻlakni h2 bilan qayta xeshlaydi va joriy qiymatlarni saqlaydi.'
terms: [external-merge-sort, sorted-run, double-buffering, hash-aggregation]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:4da2fbc4b66a7fa7dd78b73ab9a008d74667f93ea020c987f6fda66baae165a4'
    pages: '1-179'
    note: 'Lecture 9, part 1: sorting and aggregation'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus week 8 (Query Operator Algorithms) is in the final scope (weeks 8–14)'
resources:
  - { title: "#11 - Sorting & Aggregation Algorithms ✸ MotherDuck Database Talk (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=LzyKTpeIgts", kind: "video", author: "CMU Database Group" }
  - { title: "External sorting", url: "https://en.wikipedia.org/wiki/External_sorting", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

The syllabus puts *Query Operator Algorithms* (week 8) inside the final-exam scope and says exams test **algorithm traces and cost calculations**. Expect to count passes and I/Os for external merge sort and to explain when hashing beats sorting.

## Why a DBMS sorts at all

SQL tables are unordered, but sorting is needed for `ORDER BY`, and it also makes `DISTINCT`, `GROUP BY` and bulk-loading a B+Tree easier. A disk-oriented DBMS cannot assume the data (or the result) fits in memory, so it uses the buffer pool and prefers algorithms with **sequential I/O**.

- Data fits in memory → any in-memory sort (quicksort, TimSort).
- `ORDER BY … LIMIT N` and the top N fit in memory → **top-N heap sort**: scan once, keep a priority queue of N items.
- Data does not fit → **external merge sort**.

## External merge sort

A [sorted run](term:sorted-run) is a sorted list of key/value pairs; the value is either the whole tuple (early materialization) or a record ID (late materialization).

[External merge sort](term:external-merge-sort) has two phases:

1. **Pass 0 (sorting):** read $B$ pages at a time, sort them in memory, write a run. This gives $\lceil N/B \rceil$ runs.
2. **Passes 1, 2, … (merging):** merge $B-1$ runs at a time (one buffer page is kept for output) until one run is left.

$$
\text{passes} = 1 + \left\lceil \log_{B-1} \lceil N/B \rceil \right\rceil \\ \text{I/O cost} = 2N \cdot \text{passes}
$$

Each pass reads and writes every page, hence the factor $2N$. The simple 2-way version needs only 3 buffer pages, but it wastes memory when more is available.

> [!TIP]
> Worked example from the lecture: $N = 108$ pages, $B = 5$. Pass 0 gives $\lceil 108/5 \rceil = 22$ runs; pass 1 gives $\lceil 22/4 \rceil = 6$; pass 2 gives 2; pass 3 gives the sorted file. Formula: $1 + \lceil \log_4 22 \rceil = 4$ passes, so $2 \cdot 108 \cdot 4 = 864$ I/Os.

```mermaid-steps External merge sort pass by pass: N = 108 pages, B = 5 buffers → 4 passes, 864 I/Os
flowchart LR
  f[("108 pages<br/>on disk")] e0@-->|"pass 0: sort<br/>5 pages at a time"| p0["22 runs<br/>⌈108/5⌉"]
  p0 e1@-->|"pass 1: merge<br/>4 at a time"| p1["6 runs<br/>⌈22/4⌉"]
  p1 e2@-->|"pass 2"| p2["2 runs<br/>⌈6/4⌉"]
  p2 e3@-->|"pass 3"| p3(["1 sorted file"])
%% step: The input: N = 108 pages on disk and B = 5 buffer pages in memory.
  class p0,p1,p2,p3 ghost
  class e0,e1,e2,e3 ghost
  class f now
%% step: Pass 0 (sorting): read B = 5 pages at a time, sort them in memory and write a run. ⌈108/5⌉ = 22 runs.
  class p1,p2,p3 ghost
  class e1,e2,e3 ghost
  class f done
  class p0 now
  class e0 hot
%% step: Pass 1 (merging): merge B − 1 = 4 runs at a time — one buffer page is kept for output. ⌈22/4⌉ = 6 runs.
  class p2,p3 ghost
  class e2,e3 ghost
  class f,p0 done
  class p1 now
  class e1 hot
%% step: Pass 2: the same merge again, ⌈6/4⌉ = 2 runs.
  class p3 ghost
  class e3 ghost
  class f,p0,p1 done
  class p2 now
  class e2 hot
%% step: Pass 3 merges the last 2 runs: one sorted file.
  class f,p0,p1,p2 done
  class p3 now
  class e3 hot
%% step: Each pass reads and writes every page: passes = 1 + ⌈log₄ 22⌉ = 4, so the I/O cost is 2 · 108 · 4 = 864.
  class f,p0,p1,p2,p3 done
  class e0,e1,e2,e3 path
```

```question q-db-sorting-aggregation-001
```

### Optimizations

- [Double buffering](term:double-buffering): prefetch the next run while the CPU processes the current one. CPU and I/O overlap, but the number of usable buffers is halved.
- Comparison optimizations: code specialization for a key type; comparing a binary prefix of long `VARCHAR` keys first (suffix truncation).

### Using a B+Tree instead of sorting

If a B+Tree index already exists on the sort key:

- **Clustered** index → walk the leaf pages left to right. Always better than external sorting: no computation and sequential I/O.
- **Unclustered** index → each record needs its own page read (about one I/O per record). Almost always a bad idea, except for small top-N queries.

An unclustered index is as good as a clustered one in two cases (Homework 4): the query needs only the first tuple (`LIMIT 1`), or every attribute it uses is in the index — a **covering index**, read by an **index-only scan** that never touches the heap.

```question q-db-sorting-aggregation-003
```

```question q-db-sorting-aggregation-014
```

## Aggregation: sorting vs hashing

Aggregation needs tuples with the same grouping key to meet. Two options:

- **Sorting aggregation** — sort on the key, then scan and collapse neighbours.
- **[Hashing aggregation](term:hash-aggregation)** — when order is not needed (`GROUP BY` without `ORDER BY`, `DISTINCT`), hashing is usually cheaper.

External hashing aggregate when the data does not fit in memory:

1. **Partition:** hash function $h_1$ splits tuples into partitions on disk using $B-1$ output buffers (1 buffer for input).
2. **Rehash:** for each partition, build an in-memory hash table with a second function $h_2$ and keep `(GroupKey → RunningValue)`; update the running value for each matching tuple (e.g. `COUNT`, `SUM`; `AVG` keeps sum and count).

```mermaid External hash aggregation: h1 spreads tuples into partitions on disk, h2 builds an in-memory hash table for each partition
flowchart LR
  in[("Input tuples")] -- "h1 · B−1 output buffers" --> P0["partition 0"]
  in -- h1 --> P1["partition 1"]
  in -- h1 --> P2["partition …"]
  P0 -- "h2" --> H0["hash table in memory<br/>GroupKey → RunningValue"]
  P1 -- "h2" --> H1["…"]
```

> [!CAUTION]
> Rehash assumes each partition fits in memory. Hashing is the better default, but sorting wins when the output must be sorted or the data is very skewed.

```question q-db-sorting-aggregation-005
```

> [!TIP]
> [Lab: SQL sandbox](/lab?tool=sql): try `ORDER BY`, `GROUP BY` and `HAVING` on a small sailors / boats / reserves database right in the browser.

## Key points

- Passes $= 1 + \lceil \log_{B-1}\lceil N/B\rceil \rceil$, cost $= 2N \times$ passes.
- Top-N heap sort for `ORDER BY … LIMIT` when N rows fit in memory.
- Clustered B+Tree scan beats external sort; unclustered usually loses.
- Hash aggregation: partition with $h_1$, rehash with $h_2$, keep running values.
