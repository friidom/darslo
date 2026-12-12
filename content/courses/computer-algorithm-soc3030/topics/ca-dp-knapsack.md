---
id: ca-dp-knapsack
title: 'Dynamic programming and the 0/1 knapsack table'
examStatus: likely
estMinutes: 30
summary:
  en: 'Dynamic programming solves problems with overlapping subproblems and optimal substructure by storing results in a table (memoization). In the 0/1 knapsack, each item is either skipped or taken: V[i, j] = max(V[i−1, j], v_i + V[i−1, j − w_i]). The table takes O(nW) time; backtracking from V[n, W] recovers the chosen items.'
  ru: 'Динамическое программирование решает задачи с перекрывающимися подзадачами и оптимальной подструктурой, сохраняя результаты в таблице (мемоизация). В рюкзаке 0/1 каждый предмет либо пропускается, либо берётся: V[i, j] = max(V[i−1, j], v_i + V[i−1, j − w_i]). Таблица строится за O(nW); обратный проход от V[n, W] восстанавливает выбранные предметы.'
  uz: 'Dinamik dasturlash bir-birini qoplaydigan quyi masalalar va optimal quyi tuzilmaga ega masalalarni natijalarni jadvalda saqlab yechadi (memoizatsiya). 0/1 ryukzak masalasida har bir buyum yo tashlab ketiladi, yo olinadi: V[i, j] = max(V[i−1, j], v_i + V[i−1, j − w_i]). Jadval O(nW) vaqtda quriladi; V[n, W] dan orqaga yurish tanlangan buyumlarni tiklaydi.'
terms: [dynamic-programming, memoization, optimal-substructure, zero-one-knapsack]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:41faedba6217f12b53dc3ede2f23e308a7b7ae5082dab9c46c688bdafb76dcb0'
    pages: '1-23'
    note: 'Slides 20 — Dynamic Programming (optimization, memoization, Fibonacci, 0/1 knapsack by DP)'
  - sourceId: 'sha256:51e5f304f5798d2b95d241a6133dff6a0621a658cc30195c1c2f435c14f0a851'
    pages: '1'
    note: 'Syllabus week 12: dynamic programming, 0/1 knapsack'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '303-310'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 5.7 0/1-knapsack. PDF pages 303-310'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '231-234'
    note: 'Textbook (Alsuwaiyel), section 7.6 The knapsack problem. PDF pages 231-234'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '134-135'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), section 3.8 Subset Sum (dynamic programming). A special case of 0/1 knapsack, not the same problem. PDF pages 134-135'
resources:
  - { title: "4.5 0/1 Knapsack - Two Methods - Dynamic Programming", url: "https://www.youtube.com/watch?v=nLmhmB6NzcM", kind: "video", author: "Abdul Bari" }
  - { title: "Knapsack problem", url: "https://en.wikipedia.org/wiki/Knapsack_problem", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

The slides fill the knapsack table $V[i, j]$ row by row and leave blank tables as exercises. Know the recurrence, how to fill the table, and how to backtrack to the chosen items.

## Dynamic programming

[Dynamic programming](term:dynamic-programming) (Bellman, 1950s; "programming" means planning) solves problems written as recurrences with **overlapping subproblems**: solve each smaller subproblem once, store it, and build up the answer.

- **Principle of optimality** ([optimal substructure](term:optimal-substructure)): an optimal solution is made of optimal solutions to subproblems.
- **[Memoization](term:memoization)** (top-down): before a recursive call, look the subproblem up in a dictionary; compute and store it only if missing.
- **Bottom-up:** fill a table from the smallest subproblems.

> [!TIP]
> Fibonacci: plain recursion recomputes the same values, so $T(n) \ge 2T(n-2)$ — exponential. With a memo (or a bottom-up loop) each $F(k)$ is computed once: $O(n)$ time.

```mermaid Naive recursion for F(5): identical subproblems (highlighted) are recomputed again and again — DP computes each once
flowchart TD
  f5["F(5)"] --> f4["F(4)"] & f3a["F(3)"]
  f4 --> f3b["F(3)"] & f2a["F(2)"]
  f3a --> f2b["F(2)"] & f1a["F(1)"]
  f3b --> f2c["F(2)"] & f1b["F(1)"]
  classDef dup fill:#fef3e7,stroke:#b54708,color:#202d3d
  class f3a,f3b dup
  classDef dup2 fill:#fdeceb,stroke:#b42318,color:#202d3d
  class f2a,f2b,f2c dup2
```

DP examples listed on the slides: binomial coefficients, longest common subsequence, Warshall / Floyd, matrix-chain multiplication, optimal BST, TSP, knapsack.

## 0/1 knapsack by DP

Greedy by value/weight fails for [0/1 knapsack](term:zero-one-knapsack). Slide example: capacity 13, weights ⟨5, 6, 8, 4⟩, values ⟨5, 4, 7, 7⟩. Greedy takes I4, I1 → value 12; the optimum is I3 + I4 → **14**.

Let $V[i, j]$ be the best value using the first $i$ items with capacity $j$:

$$
V[i, j] = \begin{cases} \max\{V[i-1, j],\; v_i + V[i-1, j - w_i]\} & \text{if } j - w_i \ge 0 \\ V[i-1, j] & \text{if } j - w_i < 0 \end{cases}
$$

with $V[0, j] = 0$ and $V[i, 0] = 0$. The answer is $V[n, W]$. **Time and space:** $O(nW)$.

> [!TIP]
> Slide example: $W = 5$; items (weight, value): 1 (2, \$12), 2 (1, \$10), 3 (3, \$20), 4 (2, \$15).
>
> | $i$ \ $j$ | 0 | 1 | 2 | 3 | 4 | 5 |
> |---|---|---|---|---|---|---|
> | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
> | 1 | 0 | 0 | 12 | 12 | 12 | 12 |
> | 2 | 0 | 10 | 12 | 22 | 22 | 22 |
> | 3 | 0 | 10 | 12 | 22 | 30 | 32 |
> | 4 | 0 | 10 | 15 | 25 | 30 | **37** |
>
> **Backtracking:** $V[4,5] = 37 \ne V[3,5] = 32$ → item 4 is taken, go to $V[3, 3] = 22$; $V[3,3] = V[2,3]$ → item 3 is not taken; $V[2,3] = 22 \ne V[1,3] = 12$ → item 2 is taken, go to $V[1, 2] = 12$ → item 1 is taken. Items {1, 2, 4}: weight 5, value 37.

```mermaid-steps Table V[i, j] from the slide example step by step: each cell is max(skip, take); at the end, backtrack from V[4, 5]
%%{init: {"flowchart": {"nodeSpacing": 10, "rankSpacing": 12, "padding": 8}}}%%
flowchart TB
  h["i ↓ · j →"]
  r0["i = 0"]
  r1["item 1: w 2, $12"]
  r2["item 2: w 1, $10"]
  r3["item 3: w 3, $20"]
  r4["item 4: w 2, $15"]
  h ~~~ r0
  r0 ~~~ r1
  r1 ~~~ r2
  r2 ~~~ r3
  r3 ~~~ r4
  c0["j = 0"]
  x00["0"]
  x10["0"]
  x20["0"]
  x30["0"]
  x40["0"]
  c0 ~~~ x00
  x00 ~~~ x10
  x10 ~~~ x20
  x20 ~~~ x30
  x30 ~~~ x40
  c1["j = 1"]
  x01["0"]
  x11["0"]
  x21["10"]
  x31["10"]
  x41["10"]
  c1 ~~~ x01
  x01 ~~~ x11
  x11 ~~~ x21
  x21 ~~~ x31
  x31 ~~~ x41
  c2["j = 2"]
  x02["0"]
  x12["12"]
  x22["12"]
  x32["12"]
  x42["15"]
  c2 ~~~ x02
  x02 ~~~ x12
  x12 ~~~ x22
  x22 ~~~ x32
  x32 ~~~ x42
  c3["j = 3"]
  x03["0"]
  x13["12"]
  x23["22"]
  x33["22"]
  x43["25"]
  c3 ~~~ x03
  x03 ~~~ x13
  x13 ~~~ x23
  x23 ~~~ x33
  x33 ~~~ x43
  c4["j = 4"]
  x04["0"]
  x14["12"]
  x24["22"]
  x34["30"]
  x44["30"]
  c4 ~~~ x04
  x04 ~~~ x14
  x14 ~~~ x24
  x24 ~~~ x34
  x34 ~~~ x44
  c5["j = 5"]
  x05["0"]
  x15["12"]
  x25["22"]
  x35["32"]
  x45["37"]
  c5 ~~~ x05
  x05 ~~~ x15
  x15 ~~~ x25
  x25 ~~~ x35
  x35 ~~~ x45
%% step: Base cases: V[0, j] = 0 (no items) and V[i, 0] = 0 (no capacity). Fill the table row by row.
  class x00,x01,x02,x03,x04,x05,x10,x20,x30,x40 done
  class x11,x12,x13,x14,x15,x21,x22,x23,x24,x25,x31,x32,x33,x34,x35,x41,x42,x43,x44,x45 ghost
%% step: Row 1 (item 1: weight 2, value $12): skip the item or take it. j ≥ 2: V[1, j] = max(V[0, j], 12 + V[0, j − 2]) = 12; for j < 2 item 1 does not fit.
  class x00,x01,x02,x03,x04,x05,x10,x20,x30,x40 done
  class x11,x12,x14,x15 open
  class x13 now
  class x03,x01 hot
  class x21,x22,x23,x24,x25,x31,x32,x33,x34,x35,x41,x42,x43,x44,x45 ghost
%% step: Row 2 (item 2: weight 1, value $10): skip the item or take it. V[2, 3] = max(V[1, 3] = 12, 10 + V[1, 2] = 22) = 22.
  class x00,x01,x02,x03,x04,x05,x10,x11,x12,x13,x14,x15,x20,x30,x40 done
  class x21,x22,x24,x25 open
  class x23 now
  class x13,x12 hot
  class x31,x32,x33,x34,x35,x41,x42,x43,x44,x45 ghost
%% step: Row 3 (item 3: weight 3, value $20): skip the item or take it. V[3, 5] = max(V[2, 5] = 22, 20 + V[2, 2] = 32) = 32.
  class x00,x01,x02,x03,x04,x05,x10,x11,x12,x13,x14,x15,x20,x21,x22,x23,x24,x25,x30,x40 done
  class x31,x32,x33,x34 open
  class x35 now
  class x25,x22 hot
  class x41,x42,x43,x44,x45 ghost
%% step: Row 4 (item 4: weight 2, value $15): skip the item or take it. V[4, 5] = max(V[3, 5] = 32, 15 + V[3, 3] = 37) = **37** — the answer V[n, W].
  class x00,x01,x02,x03,x04,x05,x10,x11,x12,x13,x14,x15,x20,x21,x22,x23,x24,x25,x30,x31,x32,x33,x34,x35,x40 done
  class x41,x42,x43,x44 open
  class x45 now
  class x35,x33 hot
%% step: Backtracking: 37 ≠ V[3, 5] = 32 → item 4 taken, go to V[3, 3]; 22 = V[2, 3] → item 3 skipped; 22 ≠ V[1, 3] = 12 → item 2 taken, go to V[1, 2]; 12 ≠ 0 → item 1 taken. Items {1, 2, 4}: weight 5, value 37.
  class x45,x33,x23,x12 now
  class x00,x01,x02,x03,x04,x05,x10,x11,x13,x14,x15,x20,x21,x22,x24,x25,x30,x31,x32,x34,x35,x40,x41,x42,x43,x44 dim
```

```question q-ca-dp-knapsack-001
```

```question q-ca-dp-knapsack-002
```

## Key points

- DP = overlapping subproblems + optimal substructure; store results (memo table).
- Knapsack recurrence: skip item $i$ or take it ($v_i + V[i-1, j-w_i]$).
- $O(nW)$; backtrack from $V[n, W]$ to find the items.
