---
id: ca-bellman-ford
title: 'Bellman-Ford: negative edges and negative cycles'
examStatus: likely
estMinutes: 25
summary:
  en: 'Bellman-Ford finds single-source shortest paths even with negative edge weights. It relaxes every edge |V| − 1 times; one extra pass detects a negative cycle reachable from the source. It runs in O(VE), which is O(V³) on a complete graph. It fails only when a negative cycle exists.'
  ru: 'Алгоритм Беллмана — Форда находит кратчайшие пути из одной вершины даже при отрицательных весах рёбер. Он релаксирует все рёбра |V| − 1 раз; ещё один проход обнаруживает достижимый цикл отрицательного веса. Время работы O(VE), то есть O(V³) на полном графе. Алгоритм не работает только при наличии отрицательного цикла.'
  uz: 'Bellman — Ford algoritmi manfiy vaznli qirralar boʻlsa ham bitta manbadan eng qisqa yoʻllarni topadi. U barcha qirralarni |V| − 1 marta relaksatsiya qiladi; yana bir oʻtish manbadan yetib boriladigan manfiy siklni aniqlaydi. Ishlash vaqti O(VE), toʻliq grafda O(V³). Algoritm faqat manfiy sikl mavjud boʻlganda ishlamaydi.'
terms: [relaxation, bellman-ford-algorithm, negative-cycle]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:390a4615b0bba0dff8894e5a412e715606b3f3bec7e8572067abcf29754a2d93'
    pages: '1-22'
    note: 'Slides 19 — Bellman Ford Algorithm (negative cycles, steps, examples, complexity)'
  - sourceId: 'sha256:354e3de278bede585a657510d305627c90ac50d7f1aa4c1dfde38d10776dad3b'
    pages: '1'
    note: 'Syllabus week 12 lists the Bellman-Ford algorithm'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '672-675'
    note: 'Textbook (CLRS, 3rd ed.), section 24.1 The Bellman-Ford algorithm. PDF pages 672-675'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '286-290'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 5.4 Single-source shortest paths with general weights. PDF pages 286-290'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '307-314'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), section 8.7 Relax all the edges: Bellman-Ford. PDF pages 307-314'
resources:
  - { title: "4.4 Bellman Ford Algorithm - Single Source Shortest Path - Dynamic Programming", url: "https://www.youtube.com/watch?v=FtN3BYH2Zes", kind: "video", author: "Abdul Bari" }
  - { title: "VisuAlgo: single-source shortest paths", url: "https://visualgo.net/en/sssp", kind: "interactive", author: "VisuAlgo" }
  - { title: "Bellman–Ford algorithm", url: "https://en.wikipedia.org/wiki/Bellman%E2%80%93Ford_algorithm", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

The slides give iteration tables ("Itr-1 … Itr-4, check cycle") to fill. Know the number of iterations, how to detect a negative cycle, and the running time.

## Negative cycles

A [negative cycle](term:negative-cycle) is a cycle whose total weight is negative, e.g. $3 + 2 + (-6) = -1$. If one is reachable from the source, shortest paths are undefined — you can keep going around it and lower the cost forever.

## Algorithm

[Bellman-Ford](term:bellman-ford-algorithm) finds single-source shortest paths **even with negative edge weights** and detects negative cycles.

1. $d[\text{source}] = 0$, all other $d = \infty$; all predecessors NIL.
2. **Relax every edge**, and repeat this $|V| - 1$ times.
3. Do one more ($|V|$-th) pass: if any $d$ still decreases, the graph has a **negative cycle** and there is no shortest path. Otherwise the $d$ values are final.

Why $|V| - 1$ passes: a shortest path without cycles has at most $|V| - 1$ edges, and pass $i$ fixes all shortest paths with $i$ edges.

**Running time:** $O(VE)$. For a complete graph $E = V(V-1)/2$, so $O(V^3)$. Slower than Dijkstra, but it allows negative weights.

> [!TIP]
> Slide exercise (from A): A→D 8, A→B 4, A→C 5, B→C −3, C→E 4, D→E 2, E→D 1. Five vertices → 4 iterations.
> Final: A = 0, B = 4, C = 1 (via B), E = 5 (via C), D = 6 (via E). The 5th check changes nothing → no negative cycle.

```mermaid-steps Bellman-Ford pass by pass on the slide exercise (edges in lesson order): orange — d decreased in this pass
flowchart LR
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>∞"))
  C(("⠀⠀C⠀⠀<br/>∞"))
  D(("⠀⠀D⠀⠀<br/>∞"))
  E(("⠀⠀E⠀⠀<br/>∞"))
  A e0@-->|"8"| D
  A e1@-->|"4"| B
  A e2@-->|"5"| C
  B e3@-->|"−3"| C
  C e4@-->|"4"| E
  D e5@-->|"2"| E
  E e6@-->|"1"| D
%% step: d[A] = 0, every other d = ∞. Five vertices → |V| − 1 = 4 passes over all seven edges, then one check pass.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>∞"))
  C(("⠀⠀C⠀⠀<br/>∞"))
  D(("⠀⠀D⠀⠀<br/>∞"))
  E(("⠀⠀E⠀⠀<br/>∞"))
  class A done
%% step: Pass 1, edge A→D (8): 0 + 8 = 8 < ∞, so d[D] = 8.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>∞"))
  C(("⠀⠀C⠀⠀<br/>∞"))
  D(("⠀⠀D⠀⠀<br/>8"))
  E(("⠀⠀E⠀⠀<br/>∞"))
  class D now
  class A done
  class e0 hot
%% step: Pass 1, edge A→B (4): 0 + 4 = 4 < ∞, so d[B] = 4.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>∞"))
  D(("⠀⠀D⠀⠀<br/>8"))
  E(("⠀⠀E⠀⠀<br/>∞"))
  class B now
  class A,D done
  class e1 hot
%% step: Pass 1, edge A→C (5): 0 + 5 = 5 < ∞, so d[C] = 5.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>5"))
  D(("⠀⠀D⠀⠀<br/>8"))
  E(("⠀⠀E⠀⠀<br/>∞"))
  class C now
  class A,B,D done
  class e2 hot
%% step: Pass 1, edge B→C (−3): 4 − 3 = 1 < 5, so d[C] = 1.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>1"))
  D(("⠀⠀D⠀⠀<br/>8"))
  E(("⠀⠀E⠀⠀<br/>∞"))
  class C now
  class A,B,D done
  class e3 hot
%% step: Pass 1, edge C→E (4): 1 + 4 = 5 < ∞, so d[E] = 5.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>1"))
  D(("⠀⠀D⠀⠀<br/>8"))
  E(("⠀⠀E⠀⠀<br/>5"))
  class E now
  class A,B,C,D done
  class e4 hot
%% step: Pass 1, edge D→E (2): 8 + 2 = 10 is not better than 5.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>1"))
  D(("⠀⠀D⠀⠀<br/>8"))
  E(("⠀⠀E⠀⠀<br/>5"))
  class A,B,C,D,E done
  class e5 hot
%% step: Pass 1, edge E→D (1): 5 + 1 = 6 < 8, so d[D] = 6.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>1"))
  D(("⠀⠀D⠀⠀<br/>6"))
  E(("⠀⠀E⠀⠀<br/>5"))
  class D now
  class A,B,C,E done
  class e6 hot
%% step: Passes 2–4 change nothing: with this edge order every shortest path was already found in pass 1. The algorithm still runs all |V| − 1 passes.
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>1"))
  D(("⠀⠀D⠀⠀<br/>6"))
  E(("⠀⠀E⠀⠀<br/>5"))
  class A,B,C,D,E done
%% step: The 5th (check) pass changes nothing → no negative cycle. Final: A = 0, B = 4, C = 1 (via B), D = 6 (via E), E = 5 (via C).
  A(("⠀⠀A⠀⠀<br/>0"))
  B(("⠀⠀B⠀⠀<br/>4"))
  C(("⠀⠀C⠀⠀<br/>1"))
  D(("⠀⠀D⠀⠀<br/>6"))
  E(("⠀⠀E⠀⠀<br/>5"))
  class A,B,C,D,E done
```

```question q-ca-bellman-ford-001
```

> [!CAUTION]
> Slide example with edges 0→1 5, 0→2 4, 1→3 3, 2→1 −6, 3→2 2: the cycle 1 → 3 → 2 → 1 weighs $3 + 2 - 6 = -1$. After the $N - 1 = 3$ passes the $N$-th pass still changes $d$, so a negative cycle is reported and no shortest paths exist.

```mermaid-steps Negative cycle pass by pass (slide example): 1 → 3 → 2 → 1 weighs 3 + 2 − 6 = −1, and every lap lowers d again
flowchart LR
  n0(("⠀⠀0⠀⠀<br/>0"))
  n1(("⠀⠀1⠀⠀<br/>∞"))
  n2(("⠀⠀2⠀⠀<br/>∞"))
  n3(("⠀⠀3⠀⠀<br/>∞"))
  n0 e0@-->|"5"| n1
  n0 e1@-->|"4"| n2
  n1 e2@-->|"3"| n3
  n2 e3@-->|"−6"| n1
  n3 e4@-->|"2"| n2
%% step: d[0] = 0, every other d = ∞. N = 4 vertices → 3 passes, then the N-th pass as a check.
  n0(("⠀⠀0⠀⠀<br/>0"))
  n1(("⠀⠀1⠀⠀<br/>∞"))
  n2(("⠀⠀2⠀⠀<br/>∞"))
  n3(("⠀⠀3⠀⠀<br/>∞"))
  class n0 done
%% step: Pass 1: relax every edge in the order listed. 0→1: 0 + 5 = 5 < ∞; 0→2: 0 + 4 = 4 < ∞; 1→3: 5 + 3 = 8 < ∞; 2→1: 4 − 6 = −2 < 5.
  n0(("⠀⠀0⠀⠀<br/>0"))
  n1(("⠀⠀1⠀⠀<br/>−2"))
  n2(("⠀⠀2⠀⠀<br/>4"))
  n3(("⠀⠀3⠀⠀<br/>8"))
  class n1,n2,n3,n1 now
  class n0 done
  class e0,e1,e2,e3 hot
%% step: Pass 2: relax every edge in the order listed. 1→3: −2 + 3 = 1 < 8; 3→2: 1 + 2 = 3 < 4.
  n0(("⠀⠀0⠀⠀<br/>0"))
  n1(("⠀⠀1⠀⠀<br/>−2"))
  n2(("⠀⠀2⠀⠀<br/>3"))
  n3(("⠀⠀3⠀⠀<br/>1"))
  class n3,n2 now
  class n0,n1 done
  class e2,e4 hot
%% step: Pass 3: relax every edge in the order listed. 2→1: 3 − 6 = −3 < −2.
  n0(("⠀⠀0⠀⠀<br/>0"))
  n1(("⠀⠀1⠀⠀<br/>−3"))
  n2(("⠀⠀2⠀⠀<br/>3"))
  n3(("⠀⠀3⠀⠀<br/>1"))
  class n1 now
  class n0,n2,n3 done
  class e3 hot
%% step: The N-th pass still lowers d: 1→3: −3 + 3 = 0 < 1; 3→2: 0 + 2 = 2 < 3. So the graph has a **negative cycle** (1 → 3 → 2 → 1 = −1) and no shortest paths exist.
  n0(("⠀⠀0⠀⠀<br/>0"))
  n1(("⠀⠀1⠀⠀<br/>−3"))
  n2(("⠀⠀2⠀⠀<br/>2"))
  n3(("⠀⠀3⠀⠀<br/>0"))
  class n3,n2 now
  class n0,n1 done
  class e2,e4 hot
```

```question q-ca-bellman-ford-002
```

## Dijkstra vs Bellman-Ford

| | Dijkstra | Bellman-Ford |
|---|---|---|
| Negative edges | not allowed | allowed |
| Negative-cycle detection | no | yes (extra pass) |
| Relaxations | each edge once, in greedy order | every edge, $\lvert V \rvert - 1$ times |
| Time | $O(V^2)$ array / $O((V+E)\log V)$ heap | $O(VE)$ |

> [!TIP]
> [Lab: Bellman-Ford sandbox](/lab?tool=algo&algo=bellman): run the |V| − 1 passes and the negative-cycle check on your own graph, negative edges included.

## Key points

- Relax all edges $|V| - 1$ times; one extra pass detects negative cycles.
- $O(VE)$, $O(V^3)$ on a complete graph.
- Works with negative edges; fails only with negative cycles.
