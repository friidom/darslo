---
id: ca-floyd-warshall
title: 'Floyd-Warshall: all-pairs shortest paths'
examStatus: likely
estMinutes: 25
summary:
  en: 'Floyd-Warshall computes shortest paths between all pairs of vertices: D^(k)[i, j] = min(D^(k−1)[i, j], D^(k−1)[i, k] + D^(k−1)[k, j]). Three nested loops with k outermost give O(V³) time and O(V²) space. Negative edges are allowed, negative cycles are not; the matrix P[i, j] stores the intermediate vertex k to rebuild paths.'
  ru: 'Алгоритм Флойда — Уоршелла находит кратчайшие пути между всеми парами вершин: D^(k)[i, j] = min(D^(k−1)[i, j], D^(k−1)[i, k] + D^(k−1)[k, j]). Три вложенных цикла, k — внешний: время O(V³), память O(V²). Отрицательные рёбра допустимы, отрицательные циклы — нет; матрица P[i, j] хранит промежуточную вершину k для восстановления путей.'
  uz: 'Floyd — Uorshell algoritmi barcha juft choʻqqilar orasidagi eng qisqa yoʻllarni topadi: D^(k)[i, j] = min(D^(k−1)[i, j], D^(k−1)[i, k] + D^(k−1)[k, j]). Uchta ichma-ich sikl, k — tashqi sikl: vaqt O(V³), xotira O(V²). Manfiy qirralarga ruxsat bor, manfiy sikllarga yoʻq; P[i, j] matritsasi yoʻllarni tiklash uchun oraliq choʻqqi k ni saqlaydi.'
terms: [floyd-warshall-algorithm, all-pairs-shortest-paths, dynamic-programming]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:1803c7cf48e103987ec2245b733eebd63e674ac0dff8ae0cd3f45ff2b5e809ad'
    pages: '1'
    note: 'Floyd Warshall - All pair shortest path (text extracted from the binary .ppt; figures and slide boundaries lost)'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '714-720'
    note: 'Textbook (CLRS, 3rd ed.), section 25.2 The Floyd-Warshall algorithm. PDF pages 714-720'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '281-285'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 5.3 All pairs shortest paths. PDF pages 281-285'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '229-231'
    note: 'Textbook (Alsuwaiyel), section 7.5 All-pairs shortest paths. PDF pages 229-230'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '336-337'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), section 9.8 (Kleene-Roy-)Floyd-Warshall. PDF pages 336-337'
resources:
  - { title: "4.2 All Pairs Shortest Path (Floyd-Warshall) - Dynamic Programming", url: "https://www.youtube.com/watch?v=oNI0rf2P9gE", kind: "video", author: "Abdul Bari" }
  - { title: "Floyd–Warshall algorithm", url: "https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Expect a small weight matrix and the request to compute $D^{(1)}, D^{(2)}, \dots$ one intermediate vertex at a time, plus the recurrence and the complexity.

> [!NOTE]
> The original deck is a binary `.ppt`; only its text could be extracted, so the example matrices below are reconstructed from the step-by-step formulas on the slides.

## Problem

[All-pairs shortest paths](term:all-pairs-shortest-paths): the shortest path between **every** pair of vertices. The graph may have negative edges but **no negative cycles**. Input is a weight matrix: $W(i,i) = 0$, $W(i,j) = \infty$ if there is no edge, otherwise the edge weight.

## Subproblems and recurrence

Let $D^{(k)}[i, j]$ be the weight of a shortest path from $v_i$ to $v_j$ that uses only $\{v_1, \dots, v_k\}$ as intermediate vertices. $D^{(0)} = W$ and $D^{(n)}$ is the answer.

- The path does not use $v_k$: $D^{(k)}[i,j] = D^{(k-1)}[i,j]$.
- The path uses $v_k$: $D^{(k)}[i,j] = D^{(k-1)}[i,k] + D^{(k-1)}[k,j]$.

```mermaid Step k: either the old path from i to j without v_k, or the path through v_k — take the shorter
flowchart LR
  i((i)) -- "D(k−1)[i,j]" --> j((j))
  i -- "D(k−1)[i,k]" --> k((v_k))
  k -- "D(k−1)[k,j]" --> j
  classDef mid fill:#fef3e7,stroke:#b54708,color:#202d3d
  class k mid
```

$$
D^{(k)}[i,j] = \min\{ D^{(k-1)}[i,j],\; D^{(k-1)}[i,k] + D^{(k-1)}[k,j] \}
$$

This is [dynamic programming](term:dynamic-programming) — the principle of optimality applies to shortest paths.

```text
FLOYD-WARSHALL(W):
  D = W; P = 0
  for k = 1..n:
    for i = 1..n:
      for j = 1..n:
        if D[i,k] + D[k,j] < D[i,j]:
          D[i,j] = D[i,k] + D[k,j]
          P[i,j] = k          // highest-index intermediate vertex
```

[Floyd-Warshall](term:floyd-warshall-algorithm) runs in $O(V^3)$ time and $O(V^2)$ space. The **pointer array** $P$ rebuilds a path: `path(q, r)` recursively prints `path(q, P[q,r])`, then $v_{P[q,r]}$, then `path(P[q,r], r)`; $P = 0$ means a direct edge.

> [!TIP]
> Slide example, 3 vertices: $W$: 1→2 = 4, 1→3 = 5, 2→1 = 2, 3→2 = −3, other pairs ∞.
> - $k = 1$: $D_1[2,3] = \min(\infty, 2 + 5) = 7$.
> - $k = 2$: $D_2[1,3] = \min(5, 4 + 7) = 5$; $D_2[3,1] = \min(\infty, -3 + 2) = -1$.
> - $k = 3$: $D_3[1,2] = \min(4, 5 + (-3)) = 2$; $D_3[2,1] = \min(2, 7 + (-1)) = 2$.
>
> $$D^{(3)} = \begin{pmatrix} 0 & 2 & 5 \\ 2 & 0 & 7 \\ -1 & -3 & 0 \end{pmatrix}$$

```mermaid Graph from the example: there is a negative edge 3 → 2, but no negative cycle
flowchart LR
  v1(("1")) -- 4 --> v2(("2"))
  v1 -- 5 --> v3(("3"))
  v2 -- 2 --> v1
  v3 -- "−3" --> v2
```

```mermaid-steps Matrix D from the example, step k by step k: blue — row and column k that new paths go through; orange — cells that improved
%%{init: {"flowchart": {"nodeSpacing": 10, "rankSpacing": 12, "padding": 8}}}%%
flowchart TB
  h1["to 1"]
  h2["to 2"]
  h3["to 3"]
  d11["1 → 1<br/>0"]
  d21["2 → 1<br/>2"]
  d31["3 → 1<br/>∞"]
  d12["1 → 2<br/>4"]
  d22["2 → 2<br/>0"]
  d32["3 → 2<br/>−3"]
  d13["1 → 3<br/>5"]
  d23["2 → 3<br/>∞"]
  d33["3 → 3<br/>0"]
  h1 ~~~ d11
  d11 ~~~ d21
  d21 ~~~ d31
  h2 ~~~ d12
  d12 ~~~ d22
  d22 ~~~ d32
  h3 ~~~ d13
  d13 ~~~ d23
  d23 ~~~ d33
%% step: D(0) = W: 0 on the diagonal, the edge weight if there is an edge, ∞ otherwise. Read cell "i → j" as the shortest known distance from i to j.
  d11["1 → 1<br/>0"]
  d21["2 → 1<br/>2"]
  d31["3 → 1<br/>∞"]
  d12["1 → 2<br/>4"]
  d22["2 → 2<br/>0"]
  d32["3 → 2<br/>−3"]
  d13["1 → 3<br/>5"]
  d23["2 → 3<br/>∞"]
  d33["3 → 3<br/>0"]
%% step: k = 1 (paths may pass through vertex 1): only D[2,3] improves — min(∞, D[2,1] + D[1,3] = 2 + 5) = 7.
  d11["1 → 1<br/>0"]
  d21["2 → 1<br/>2"]
  d31["3 → 1<br/>∞"]
  d12["1 → 2<br/>4"]
  d22["2 → 2<br/>0"]
  d32["3 → 2<br/>−3"]
  d13["1 → 3<br/>5"]
  d23["2 → 3<br/>7"]
  d33["3 → 3<br/>0"]
  class d11,d12,d13,d21,d31 open
  class d23 now
%% step: k = 2: D[1,3] = min(5, 4 + 7) stays 5; D[3,1] = min(∞, −3 + 2) = −1.
  d11["1 → 1<br/>0"]
  d21["2 → 1<br/>2"]
  d31["3 → 1<br/>−1"]
  d12["1 → 2<br/>4"]
  d22["2 → 2<br/>0"]
  d32["3 → 2<br/>−3"]
  d13["1 → 3<br/>5"]
  d23["2 → 3<br/>7"]
  d33["3 → 3<br/>0"]
  class d12,d21,d22,d23,d32 open
  class d31 now
%% step: k = 3: D[1,2] = min(4, 5 + (−3)) = 2; D[2,1] = min(2, 7 + (−1)) stays 2. D(3) is the answer.
  d11["1 → 1<br/>0"]
  d21["2 → 1<br/>2"]
  d31["3 → 1<br/>−1"]
  d12["1 → 2<br/>2"]
  d22["2 → 2<br/>0"]
  d32["3 → 2<br/>−3"]
  d13["1 → 3<br/>5"]
  d23["2 → 3<br/>7"]
  d33["3 → 3<br/>0"]
  class d13,d23,d31,d32,d33 open
  class d12 now
```

```question q-ca-floyd-warshall-001
```

```question q-ca-floyd-warshall-002
```

> [!TIP]
> [Lab: Floyd-Warshall sandbox](/lab?tool=algo&algo=floyd): build the matrices D⁽⁰⁾ … D⁽ⁿ⁾ for your own graph and see which entries each k improves.

## Key points

- $D^{(k)}[i,j] = \min\{D^{(k-1)}[i,j],\ D^{(k-1)}[i,k] + D^{(k-1)}[k,j]\}$.
- Three nested loops, $k$ outermost: $O(V^3)$ time, $O(V^2)$ space.
- Negative edges are fine; negative cycles are not. $P[i,j]$ stores $k$ to rebuild paths.
