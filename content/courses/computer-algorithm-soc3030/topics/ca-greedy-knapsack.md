---
id: ca-greedy-knapsack
title: 'Greedy method: fractional vs 0/1 knapsack'
examStatus: likely
estMinutes: 20
summary:
  en: 'A greedy algorithm makes the best local choice at each step. For the knapsack, sort the items by value per unit of weight and take them in that order. In the fractional knapsack, where items can be split, greedy is optimal. In the 0/1 knapsack greedy can fail, so dynamic programming is used instead (week 12).'
  ru: 'Жадный алгоритм на каждом шаге делает лучший локальный выбор. Для рюкзака предметы сортируют по ценности на единицу веса и берут в этом порядке. В дробном рюкзаке, где предметы можно делить, жадный подход оптимален. В рюкзаке 0/1 он может ошибиться, поэтому используют динамическое программирование (неделя 12).'
  uz: 'Ochkoʻz algoritm har bir qadamda eng yaxshi mahalliy tanlovni qiladi. Ryukzak masalasida buyumlar vazn birligiga toʻgʻri keladigan qiymat boʻyicha saralanadi va shu tartibda olinadi. Buyumlarni boʻlish mumkin boʻlgan kasrli ryukzakda ochkoʻz usul optimal. 0/1 ryukzakda u xato qilishi mumkin, shuning uchun dinamik dasturlash ishlatiladi (12-hafta).'
terms: [greedy-algorithm, fractional-knapsack, zero-one-knapsack]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:fa8f43f9ac05b1d990b4c15dcbdd9bc5236a780621558b4e78ff0b97e69cb3eb'
    pages: '1-8'
    note: 'Slides 17 — Greedy Method: Solving Knapsack Problem'
  - sourceId: 'sha256:354e3de278bede585a657510d305627c90ac50d7f1aa4c1dfde38d10776dad3b'
    pages: '1'
    note: 'Syllabus week 11: fractional knapsack problem'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '444-449'
    note: 'Textbook (CLRS, 3rd ed.), section 16.2 Elements of the greedy strategy (fractional knapsack example). PDF pages 444-449'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '216-219'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 4.2 Knapsack problem (greedy). PDF pages 216-219'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '182-183'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), section 4.3 General pattern of greedy algorithms. PDF pages 182-183'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '246'
    note: 'Textbook (Alsuwaiyel, Algorithms: Design Techniques and Analysis), Chapter 8 The greedy approach: Example 8.1, the fractional knapsack problem. PDF pages 246'
resources:
  - { title: "3.1 Knapsack Problem - Greedy Method", url: "https://www.youtube.com/watch?v=oTTzNMHM05I", kind: "video", author: "Abdul Bari" }
  - { title: "Knapsack problem", url: "https://en.wikipedia.org/wiki/Knapsack_problem", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

A short deck, but it sets up the key contrast of the course: **greedy is optimal for fractional knapsack and not for 0/1 knapsack** (which week 12 then solves with dynamic programming).

## The knapsack problem

Given items with weights and values and a knapsack of capacity $W$, put in as much value as possible without exceeding $W$.

**Greedy recipe:**

1. compute the ratio value / weight for each item;
2. sort items by this ratio, highest first;
3. take items in that order until the next one does not fit.

| Variant | Rule | Greedy by ratio |
|---|---|---|
| [Fractional](term:fractional-knapsack) | items can be split | **always optimal**: fill the remaining capacity with a fraction of the next item |
| [0/1](term:zero-one-knapsack) | take an item whole or not at all | **not always optimal** |

> [!TIP]
> Slide example: $W = 60$; items (weight, value): I1 (5, 30), I2 (10, 20), I3 (20, 100), I4 (30, 90), I5 (40, 160). Ratios 6, 2, 5, 3, 4 → order I1, I3, I5, I4, I2.
> - **Fractional:** I1 + I3 = 25 kg, value 130; then 35/40 of I5 = 140 → **270** (optimal).
> - **0/1 greedy:** I1, I3; I5 does not fit (65 kg); I4 fits (55 kg) → **220**. But I3 + I5 = 60 kg gives **260** — greedy is not optimal.

```mermaid-steps The same example step by step: greedy choice by value/weight for the fractional and the 0/1 knapsack of 60 kg
flowchart TB
  subgraph F["Fractional greedy"]
    direction LR
    f1["I1 · 5 kg · 30"]
    f3["I3 · 20 kg · 100"]
    f5["35/40 of I5 · 35 kg · 140"]
    fs(["60 kg · value 270 · optimal"])
  end
  subgraph G["0/1 greedy"]
    direction LR
    g1["I1 · 5 kg · 30"]
    g3["I3 · 20 kg · 100"]
    g5["I5 · 40 kg: 65 kg > 60, skip"]
    g4["I4 · 30 kg · 90"]
    gs(["55 kg · value 220"])
  end
  subgraph O["0/1 optimum"]
    direction LR
    o3["I3 · 20 kg · 100"]
    o5["I5 · 40 kg · 160"]
    os(["60 kg · value 260"])
  end
  F ~~~ G
  G ~~~ O
  f1 e0@--- f3
  f3 e1@--- f5
  f5 e2@--- fs
  g1 e3@--- g3
  g3 e4@--- g5
  g5 e5@--- g4
  g4 e6@--- gs
  o3 e7@--- o5
  o5 e8@--- os
  classDef good fill:#eaf6f2,stroke:#237b69,color:#173b70
  classDef bad fill:#fdeceb,stroke:#b42318,color:#202d3d
  classDef skip fill:#f4f6f8,stroke:#8a95a3,stroke-dasharray:4 3,color:#5a6474
%% step: Ratios value / weight: I1 = 6, I2 = 2, I3 = 5, I4 = 3, I5 = 4. Take items in the order I1, I3, I5, I4, I2 until the knapsack (60 kg) is full.
  class f1,f3,e0,f5,e1,fs,e2,g1,g3,e3,g5,e4,g4,e5,gs,e6,o3,o5,e7,os,e8 ghost
%% step: Fractional: take I1 and I3 whole — 25 kg, value 130.
  class e0,f5,e1,fs,e2,g1,g3,e3,g5,e4,g4,e5,gs,e6,o3,o5,e7,os,e8 ghost
  class f1,f3 now
%% step: I5 does not fit whole (35 kg left), so take 35/40 of it: value 140. Full at 60 kg, value **270** — fractional greedy is always optimal.
  class g1,g3,e3,g5,e4,g4,e5,gs,e6,o3,o5,e7,os,e8 ghost
  class f5,fs now
  class f1,f3 good
%% step: 0/1: items cannot be split. Greedy again takes I1 and I3 (25 kg).
  class g5,e4,g4,e5,gs,e6,o3,o5,e7,os,e8 ghost
  class f1,f3,f5,fs good
  class g1,g3 now
%% step: I5 would make 65 kg — skip it. I4 fits (55 kg). Greedy ends with value 220.
  class o3,o5,e7,os,e8 ghost
  class f1,f3,f5,fs good
  class g5 skip
  class g1,g3,g4,gs bad
%% step: But I3 + I5 = 60 kg gives **260** > 220: greedy is **not** optimal for 0/1 knapsack — that needs dynamic programming.
  class f1,f3,f5,fs,o3,o5,os good
  class g5 skip
  class g1,g3,g4,gs bad
```

```question q-ca-greedy-knapsack-001
```

```question q-ca-greedy-knapsack-002
```

## Key points

- Sort by value/weight; take greedily.
- Fractional knapsack: greedy is optimal.
- 0/1 knapsack: greedy can fail → use dynamic programming (week 12).
