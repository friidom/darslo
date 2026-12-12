---
id: ca-dijkstra
title: 'Single-source shortest paths: relaxation and Dijkstra''s algorithm'
examStatus: likely
estMinutes: 30
summary:
  en: 'Single-source shortest paths rest on relaxation: if d[u] + w(u, v) < d[v], update d[v] and the predecessor π[v]. Dijkstra''s algorithm repeatedly extracts the vertex with the minimum estimate and relaxes its outgoing edges. It requires non-negative edge weights and runs in O(V²) with a simple array.'
  ru: 'Кратчайшие пути из одной вершины строятся на релаксации: если d[u] + w(u, v) < d[v], обновляем d[v] и предшественника π[v]. Алгоритм Дейкстры многократно извлекает вершину с минимальной оценкой и релаксирует исходящие из неё рёбра. Он требует неотрицательных весов и работает за O(V²) с простым массивом.'
  uz: 'Bitta manbadan eng qisqa yoʻllar relaksatsiyaga asoslanadi: agar d[u] + w(u, v) < d[v] boʻlsa, d[v] va oldingi choʻqqi π[v] yangilanadi. Deykstra algoritmi eng kichik baholi choʻqqini qayta-qayta olib, undan chiquvchi qirralarni relaksatsiya qiladi. U manfiy boʻlmagan vaznlarni talab qiladi va oddiy massiv bilan O(V²) da ishlaydi.'
terms: [relaxation, dijkstra-algorithm, optimal-substructure]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:05e017f343444f288402bec1ad4c04a6b32eab7d56fb41286145f59482e357ee'
    pages: '1-26'
    note: 'Slides 18 — Shortest Paths, Dijkstra''s Algorithm (variants, optimal substructure, relaxation, worked example, running time)'
  - sourceId: 'sha256:51e5f304f5798d2b95d241a6133dff6a0621a658cc30195c1c2f435c14f0a851'
    pages: '1'
    note: 'Syllabus week 11: shortest path using the greedy method, Dijkstra''s algorithm'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '679-684'
    note: 'Textbook (CLRS, 3rd ed.), section 24.3 Dijkstra algorithm. PDF pages 679-684'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '257-264'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 4.8 Single-source shortest paths (greedy). PDF pages 257-264'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '246-253'
    note: 'Textbook (Alsuwaiyel), Chapter 8 The greedy approach: Dijkstra algorithm and examples. PDF pages 246-253'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '302-306'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), section 8.6 Best-First: Dijkstra algorithm. PDF pages 302-306'
resources:
  - { title: "3.6 Dijkstra Algorithm - Single Source Shortest Path - Greedy Method", url: "https://www.youtube.com/watch?v=XB4MIexjvY0", kind: "video", author: "Abdul Bari" }
  - { title: "VisuAlgo: single-source shortest paths", url: "https://visualgo.net/en/sssp", kind: "interactive", author: "VisuAlgo" }
---

## Why it matters for the exam

Expect a graph and a table to fill: the distance estimate and predecessor of every vertex after each extraction. Practise the slide example until you can do it without looking.

## Paths and problem variants

- A **path** is a sequence of vertices, each adjacent to the next; a **simple path** has distinct vertices; a **cycle** starts and ends at the same vertex.
- In an unweighted graph the shortest path has the fewest edges (BFS); in a weighted graph it has the least total weight: $\delta(u, v) = \min\{w(p)\}$, or $\infty$ if no path exists.

Variants: **single-source** (from $s$ to all vertices), **single-destination**, **single-pair**, **all-pairs** (Floyd-Warshall, Johnson).

**[Optimal substructure](term:optimal-substructure):** every subpath of a shortest path is itself a shortest path. Also $\delta(s, v) \le \delta(s, u) + w(u, v)$ for every edge $(u, v)$.

## Relaxation

```text
INITIALIZE(G, s): for each v: d[v] = ∞, π[v] = NIL;  d[s] = 0

RELAX(u, v, w):
  if d[v] > d[u] + w(u, v):
      d[v] = d[u] + w(u, v)
      π[v] = u
```

$d[v]$ is an upper bound on $\delta(s, v)$ and only decreases. Algorithms differ in **how many times and in which order** they [relax](term:relaxation) edges.

## Dijkstra's algorithm

[Dijkstra](term:dijkstra-algorithm) (1956) solves single-source shortest paths when **all edge weights are non-negative**.

```text
INITIALIZE(G, s); S = ∅; Q = V
while Q != ∅:
    u = EXTRACT-MIN(Q)     // greedy choice
    S = S ∪ {u}
    for each v in Adj[u]: RELAX(u, v, w)
```

$S$ holds vertices whose shortest distance is final; the vertex with the smallest estimate is finalized next and never changes again.

> [!TIP]
> Slide example (edges s→u 10, s→x 5, u→v 1, u→x 2, x→u 3, x→v 9, x→y 2, y→s 7, y→v 6, v→y 4):
>
> | Extract | d[u] | d[v] | d[x] | d[y] |
> |---|---|---|---|---|
> | s (0) | 10 | ∞ | 5 | ∞ |
> | x (5) | 8 | 14 | — | 7 |
> | y (7) | 8 | 13 | — | — |
> | u (8) | — | 9 | — | — |
> | v (9) | — | — | — | — |
>
> Final: u = 8 (via x), v = 9 (via u), x = 5 (via s), y = 7 (via x).

```mermaid-steps Dijkstra step by step on the slide graph: orange — just extracted, green — already in S, blue dashed — in the queue with a finite estimate
flowchart LR
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>∞"))
  v(("⠀⠀v⠀⠀<br/>∞"))
  x(("⠀⠀x⠀⠀<br/>∞"))
  y(("⠀⠀y⠀⠀<br/>∞"))
  s e0@-->|10| u
  s e1@-->|5| x
  u e2@-->|1| v
  u e3@-->|2| x
  x e4@-->|3| u
  x e5@-->|9| v
  x e6@-->|2| y
  y e7@-->|7| s
  y e8@-->|6| v
  v e9@-->|4| y
%% step: INITIALIZE: d[s] = 0, every other estimate is ∞. S is empty, Q holds all five vertices.
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>∞"))
  v(("⠀⠀v⠀⠀<br/>∞"))
  x(("⠀⠀x⠀⠀<br/>∞"))
  y(("⠀⠀y⠀⠀<br/>∞"))
  class s open
%% step: EXTRACT-MIN takes s (0) and adds it to S. Relax s→u: 0 + 10 = 10 < ∞, so d[u] = 10; s→x: 0 + 5 = 5 < ∞, so d[x] = 5.
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>10"))
  v(("⠀⠀v⠀⠀<br/>∞"))
  x(("⠀⠀x⠀⠀<br/>5"))
  y(("⠀⠀y⠀⠀<br/>∞"))
  class s now
  class u,x open
  class e0,e1 hot
%% step: EXTRACT-MIN takes x (5) and adds it to S. Relax x→u: 5 + 3 = 8 < 10, so d[u] = 8; x→v: 5 + 9 = 14 < ∞, so d[v] = 14; x→y: 5 + 2 = 7 < ∞, so d[y] = 7.
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>8"))
  v(("⠀⠀v⠀⠀<br/>14"))
  x(("⠀⠀x⠀⠀<br/>5"))
  y(("⠀⠀y⠀⠀<br/>7"))
  class s done
  class x now
  class u,v,y open
  class e4,e5,e6 hot
%% step: EXTRACT-MIN takes y (7) and adds it to S. Relax y→s: s is already final; y→v: 7 + 6 = 13 < 14, so d[v] = 13.
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>8"))
  v(("⠀⠀v⠀⠀<br/>13"))
  x(("⠀⠀x⠀⠀<br/>5"))
  y(("⠀⠀y⠀⠀<br/>7"))
  class s,x done
  class y now
  class u,v open
  class e8 hot
%% step: EXTRACT-MIN takes u (8) and adds it to S. Relax u→v: 8 + 1 = 9 < 13, so d[v] = 9; u→x: x is already final.
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>8"))
  v(("⠀⠀v⠀⠀<br/>9"))
  x(("⠀⠀x⠀⠀<br/>5"))
  y(("⠀⠀y⠀⠀<br/>7"))
  class s,x,y done
  class u now
  class v open
  class e2 hot
%% step: EXTRACT-MIN takes v (9) and adds it to S. Relax v→y: y is already final.
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>8"))
  v(("⠀⠀v⠀⠀<br/>9"))
  x(("⠀⠀x⠀⠀<br/>5"))
  y(("⠀⠀y⠀⠀<br/>7"))
  class s,x,y,u done
  class v now
%% step: Q is empty. Green edges form the shortest-path tree: u = 8 (via x), v = 9 (via u), x = 5 (via s), y = 7 (via x).
  s(("⠀⠀s⠀⠀<br/>0"))
  u(("⠀⠀u⠀⠀<br/>8"))
  v(("⠀⠀v⠀⠀<br/>9"))
  x(("⠀⠀x⠀⠀<br/>5"))
  y(("⠀⠀y⠀⠀<br/>7"))
  class s,x,y,u,v done
  class e1,e2,e4,e6 path
```

```question q-ca-dijkstra-001
```

**Running time:** with $Q$ as a plain array (linear search for the minimum) $O(|V|^2 + |E|) = O(|V|^2)$; with a binary heap $O((V + E)\log V)$.

> [!CAUTION]
> Dijkstra is wrong with **negative edge weights**: a finalized vertex could later be reached more cheaply through a negative edge. Use Bellman-Ford instead.

```question q-ca-dijkstra-003
```

> [!TIP]
> [Lab: Dijkstra sandbox](/lab?tool=algo&algo=dijkstra): enter your own graph and step through EXTRACT-MIN and RELAX, with d, π and the set S shown at each step.

## Key points

- Relax: if $d[u] + w < d[v]$, update $d[v]$ and $\pi[v]$.
- Dijkstra: repeatedly extract the minimum estimate and relax its outgoing edges.
- Non-negative weights only; $O(V^2)$ with an array.
