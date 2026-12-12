---
id: db-join-algorithms
title: 'Join algorithms'
examStatus: confirmed
estMinutes: 35
summary:
  en: 'Join algorithms are compared by I/O cost. Nested loop joins come in naive, block and index variants; always put the smaller table (in pages) on the outer side and buffer as much of it as possible. Sort-merge join sorts both inputs on the join key and merges them. A hash join builds a hash table on the outer table and probes it with the inner one; the GRACE (partitioned) hash join first partitions both tables. Hashing is almost always better than sorting, but sorting wins on skewed data or when the result must be sorted.'
  ru: 'Алгоритмы соединения сравнивают по стоимости ввода-вывода. Соединения вложенными циклами бывают наивными, блочными и индексными; меньшую таблицу (по числу страниц) всегда ставят во внешний цикл и буферизуют как можно больше её страниц. Соединение сортировкой-слиянием сортирует оба входа по ключу соединения и сливает их. Хеш-соединение строит хеш-таблицу по внешней таблице и проверяет по ней внутреннюю; GRACE (секционированное) хеш-соединение сначала разбивает обе таблицы на секции. Хеширование почти всегда лучше сортировки, но сортировка выигрывает на перекошенных данных или когда результат должен быть отсортирован.'
  uz: 'Birlashtirish (join) algoritmlari kiritish-chiqarish narxi boʻyicha solishtiriladi. Ichma-ich sikllar bilan birlashtirish oddiy, blokli va indeksli boʻladi; kichikroq jadval (sahifalar soni boʻyicha) har doim tashqi siklga qoʻyiladi va uning imkon qadar koʻp sahifasi buferlanadi. Saralab-birlashtirish ikkala kirishni birlashtirish kaliti boʻyicha saralaydi va birlashtiradi. Hash join tashqi jadval boʻyicha xesh-jadval quradi va ichki jadvalni u orqali tekshiradi; GRACE (boʻlaklangan) hash join avval ikkala jadvalni boʻlaklarga ajratadi. Xeshlash deyarli har doim saralashdan yaxshiroq, lekin saralash notekis taqsimlangan maʼlumotlarda yoki natija saralangan boʻlishi kerak boʻlganda yutadi.'
terms: [block-nested-loop-join, index-nested-loop-join, sort-merge-join, hash-join, grace-hash-join, probe-filter]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:4da2fbc4b66a7fa7dd78b73ab9a008d74667f93ea020c987f6fda66baae165a4'
    pages: '180-324'
    note: 'Lecture 9, part 2: join algorithms (cost formulas, examples, summary table p. 322)'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus week 8 (Query Operator Algorithms) is in the final scope'
resources:
  - { title: "#12 - Join Algorithms: Hash, Sort-Merge, Nested Loop Joins (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=MFazkaZKs1s", kind: "video", author: "CMU Database Group" }
  - { title: "Hash join", url: "https://en.wikipedia.org/wiki/Hash_join", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Join cost calculations are the classic "cost calculation" question the syllabus promises. Learn the five cost formulas by heart and practise them on the lecture's example tables.

## Setup and notation

We join table $R$ (outer, left) with table $S$ (inner, right) on an equality condition.

- $M$ pages / $m$ tuples in $R$; $N$ pages / $n$ tuples in $S$; $B$ buffer pages.
- **Cost metric = number of disk I/Os.** Output cost is ignored (it is the same for every algorithm); CPU and network costs are ignored.
- The smaller table (by **pages**, not tuples) should be the outer table.

What the join emits:

- **Early materialization** — copy all needed attribute values into the output tuple; later operators never go back to the base tables.
- **Late materialization** — copy only join keys and record IDs; ideal for column stores.

Lecture example used everywhere below: $M = 1000,\ m = 100{,}000$; $N = 500,\ n = 40{,}000$; 0.1 ms per I/O.

## Nested loop joins

| Variant | Idea | Cost |
|---|---|---|
| Naïve | for every **tuple** of $R$, scan all of $S$ | $M + m \cdot N$ |
| [Block](term:block-nested-loop-join) | for every **block** of $R$ ($B-2$ pages), scan $S$ once | $M + \lceil M/(B-2) \rceil \cdot N$ |
| [Index](term:index-nested-loop-join) | for every tuple of $R$, probe an index on $S$ (cost $C$ per probe) | $M + m \cdot C$ |

Block NLJ uses $B-2$ buffers for the outer table, one for the inner table and one for output.

> [!TIP]
> Lecture numbers: naïve NLJ = $1000 + 100{,}000 \cdot 500 = 50{,}001{,}000$ I/Os ≈ 1.3 hours (with $S$ outer: 40,000,500). Block NLJ with $B = 102$: $1000 + \lceil 1000/100 \rceil \cdot 500 = 6000$ I/Os; swapping outer and inner gives $500 + 5 \cdot 1000 = 5500$. If the outer table fits in memory: $M + N = 1500$ I/Os.

```question q-db-join-algorithms-001
```

## Sort-merge join

1. **Sort** both tables on the join key (e.g. external merge sort).
2. **Merge**: walk both sorted tables with two cursors, emit matches; the inner cursor may need to backtrack over duplicates.

$$
\text{Cost} = \underbrace{2M(1+\lceil\log_{B-1}\lceil M/B\rceil\rceil) + 2N(1+\lceil\log_{B-1}\lceil N/B\rceil\rceil)}_{\text{sort}} + \underbrace{(M + N)}_{\text{merge}}
$$

Example with $B = 100$: sort $R$ = 4000, sort $S$ = 2000, merge = 1500 → **7500 I/Os** ≈ 0.75 s.

> [!CAUTION]
> Worst case of the merge phase: every tuple in both tables has the **same join value** → cost $M \cdot N$ + sort cost.

Sort-merge is useful when one or both inputs are already sorted on the join key (or can be read in order through an index), or when the output must be sorted on that key.

```question q-db-join-algorithms-003
```

## Hash joins

If $r$ and $s$ join, their keys hash to the same partition, so only tuples in matching partitions need comparing.

**Simple [hash join](term:hash-join)** (outer table fits in memory):

1. **Build** — scan the outer table $R$, insert into a hash table using $h_1$ on the join key (linear probing works best in practice).
2. **Probe** — scan $S$, hash each tuple with $h_1$, look up matches.

A [probe filter](term:probe-filter) (Bloom filter) built during the build phase is checked before every probe; it fits in CPU cache, so misses are cheap ("sideways information passing").

**[GRACE / partitioned hash join](term:grace-hash-join)** (tables do not fit):

1. **Partition** — hash $R$ and $S$ with the same function into $k$ buckets each; write full buckets to disk.
2. **Probe** — load matching partitions $R_i, S_i$ one pair at a time and hash-join them.

```mermaid-steps GRACE hash join step by step on the lecture example: partition R and S with the same h1 (2(M+N) I/O), then compare only pairs Ri, Si (another M+N) — 4500 in total
flowchart TB
  R[("R · M = 1000 pages")] e0@--> hR{{"hash h1"}}
  S[("S · N = 500 pages")] e1@--> hS{{"hash h1"}}
  hR e2@--> R0[R0]
  hR e3@--> R1[R1]
  hR e4@--> R2[R2]
  hS e5@--> S0[S0]
  hS e6@--> S1[S1]
  hS e7@--> S2[S2]
  R0 e8@--- J0(("R0 ⋈ S0"))
  S0 e9@--- J0
  R1 e10@--- J1(("R1 ⋈ S1"))
  S1 e11@--- J1
  R2 e12@--- J2(("R2 ⋈ S2"))
  S2 e13@--- J2
%% step: Neither table fits in memory: R has M = 1000 pages, S has N = 500.
  class hR,hS,R0,R1,R2,S0,S1,S2,J0,J1,J2 ghost
  class e0,e1,e2,e3,e4,e5,e6,e7,e8,e9,e10,e11,e12,e13 ghost
%% step: Partition R: hash every tuple with h1 on the join key into k buckets and write full buckets to disk. Reading and writing R costs 2M = 2000 I/Os.
  class R done
  class hR now
  class R0,R1,R2 open
  class e0,e2,e3,e4 hot
  class hS,S0,S1,S2,J0,J1,J2 ghost
  class e1,e5,e6,e7,e8,e9,e10,e11,e12,e13 ghost
%% step: Partition S with the **same** h1: 2N = 1000 I/Os. If r and s join, their keys hash to the same partition number.
  class R,hR,S,R0,R1,R2 done
  class hS now
  class S0,S1,S2 open
  class e1,e5,e6,e7 hot
  class J0,J1,J2 ghost
  class e8,e9,e10,e11,e12,e13 ghost
%% step: Probe: load R0 and S0 and hash-join them. A tuple in R0 can only match a tuple in S0 — no other pair needs comparing.
  class R,S,hR,hS done
  class R0,S0 now
  class J0 open
  class e8,e9 hot
  class R1,R2,S1,S2 dim
  class J1,J2 ghost
  class e10,e11,e12,e13 ghost
%% step: Then R1 ⋈ S1 and R2 ⋈ S2, one pair at a time. The probe phase reads every partition once: M + N = 1500 I/Os.
  class R,S,hR,hS,R0,S0,J0 done
  class J1,J2 open
  class e10,e11,e12,e13 hot
%% step: Total: 2(M + N) for partitioning + (M + N) for probing = **3 · 1500 = 4500 I/Os** ≈ 0.45 s.
  class R,S,hR,hS,R0,R1,R2,S0,S1,S2,J0,J1,J2 done
```

$$
\text{Cost} = 3(M + N) \quad \text{(2(M+N) for partitioning, M+N for probing)}
$$

Example: $3 \cdot 1500 = 4500$ I/Os ≈ 0.45 s.

- If a partition still does not fit, **recursively partition** it with a different hash function.
- If one key has too many matches to fit, use a block nested loop join just for that key.
- **Hybrid hash join**: keep a hot (skewed) partition in memory instead of spilling it; hard to get right, rarely used.
- Only the outer table (or its partitions) must fit in memory; the inner table can be any size.

```question q-db-join-algorithms-005
```

## Summary table (lecture slide 322)

| Algorithm | I/O cost | Example |
|---|---|---|
| Naïve NLJ | $M + m \cdot N$ | 1.3 hours |
| Block NLJ | $M + \lceil M/(B-2)\rceil \cdot N$ | 0.55 s |
| Index NLJ | $M + m \cdot C$ | variable |
| Sort-merge | $M + N$ + sort cost | 0.75 s |
| Hash join | $3(M + N)$ | 0.45 s |

```mermaid Lecture example (M = 1000, N = 500, B ≈ 100), number of I/Os. Naïve NLJ — 50,001,000 I/Os ≈ 1.3 hours — does not fit on the chart
xychart-beta
  x-axis ["Block NLJ, S outer", "Sort-merge", "GRACE hash"]
  y-axis "disk I/Os" 0 --> 8000
  bar [5500, 7500, 4500]
```

> [!TIP]
> [Lab: SQL sandbox](/lab?tool=sql): write joins on a small sailors / boats / reserves database and inspect them with `EXPLAIN QUERY PLAN`. SQLite mostly uses nested-loop joins with indexes, so not every algorithm from this lesson appears there.

## Key points

- Hashing is almost always better than sorting for joins.
- Sorting wins on non-uniform (skewed) data and when the result must be sorted.
- Always put the smaller table (in pages) on the outer side and buffer as much of it as possible.
