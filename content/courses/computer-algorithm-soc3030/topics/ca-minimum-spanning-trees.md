---
id: ca-minimum-spanning-trees
title: 'Graphs and minimum spanning trees: Kruskal and Prim'
examStatus: likely
estMinutes: 35
summary:
  en: 'A minimum spanning tree connects all vertices of a connected undirected graph with minimum total weight. Both algorithms are greedy: the best local choice is never undone. Kruskal sorts the edges and adds each one unless it closes a cycle (union-find), in O(E log V). Prim grows a single tree using a priority queue of keys, much like Dijkstra.'
  ru: 'Минимальное остовное дерево соединяет все вершины связного неориентированного графа с минимальным суммарным весом. Оба алгоритма жадные: лучший локальный выбор никогда не отменяется. Краскал сортирует рёбра и добавляет каждое, если оно не замыкает цикл (union-find), за O(E log V). Прим растит одно дерево с очередью с приоритетами по ключам, почти как Дейкстра.'
  uz: 'Minimal qamrovchi daraxt bogʻlangan yoʻnaltirilmagan grafning barcha choʻqqilarini eng kichik umumiy vazn bilan bogʻlaydi. Ikkala algoritm ham ochkoʻz: eng yaxshi mahalliy tanlov hech qachon bekor qilinmaydi. Kruskal qirralarni saralaydi va sikl hosil qilmasa, har birini qoʻshadi (union-find), O(E log V) da. Prim kalitlar boʻyicha ustuvor navbat yordamida bitta daraxtni oʻstiradi, xuddi Deykstra kabi.'
terms: [greedy-algorithm, minimum-spanning-tree, kruskal-algorithm, prim-algorithm]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:1b79f5592847b8502b498fee1813d8b9922baf95e8475e7021ad7c1caa0ca478'
    pages: '1-31'
    note: 'Slides 16 — Graphs, representations, greedy algorithms, MST, Kruskal, Prim, worked tables'
  - sourceId: 'sha256:51e5f304f5798d2b95d241a6133dff6a0621a658cc30195c1c2f435c14f0a851'
    pages: '1'
    note: 'Syllabus week 10: greedy algorithms, MST, Prim, Kruskal (strongly connected components are listed but not in the uploaded slides)'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '645-663'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 23 Minimum spanning trees (Kruskal, Prim). PDF pages 645-663'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '232-244'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 4.5 Minimum-cost spanning trees (Prim 4.5.1, Kruskal 4.5.2). PDF pages 232-244'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '253-262'
    note: 'Textbook (Alsuwaiyel, Algorithms: Design Techniques and Analysis), Chapter 8 The greedy approach: Kruskal and Prim minimum spanning tree algorithms. PDF pages 253-262'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '281-285'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), chapter 7 Minimum Spanning Trees: 7.4 Jarnik (Prim) algorithm and 7.5 Kruskal algorithm. PDF pages 281-285'
resources:
  - { title: "3.5 Prims and Kruskals Algorithms - Greedy Method", url: "https://www.youtube.com/watch?v=4ZlRH0eK-qQ", kind: "video", author: "Abdul Bari" }
  - { title: "VisuAlgo: minimum spanning tree", url: "https://visualgo.net/en/mst", kind: "interactive", author: "VisuAlgo" }
---

## Why it matters for the exam

The slides end with "Find the MST using Kruskal / Prim" tables — a typical numerical exam task. Know both algorithms step by step, their running times, and why they are greedy.

> [!NOTE]
> The syllabus also lists *strongly connected components* for week 10, but the uploaded slides do not cover them.

## Graph basics

- **Directed graph** $G = (V, E)$: $E$ is a set of ordered pairs $(v, w)$ — tail $v$, head $w$.
- **Undirected graph**: $E$ contains unordered pairs $\{v, w\}$.
- **Weighted graph** $(V, E, W)$: $W$ assigns a real weight to each edge.
- Representations: **adjacency matrix** ($n \times n$, holds weights for a weighted graph) or **array of adjacency lists** (each list stores neighbours and weights).
- Traversals: breadth-first search and depth-first search.

## Greedy algorithms

A [greedy algorithm](term:greedy-algorithm) makes a sequence of choices, each the best by a short-term criterion; **a choice is never undone**. It is cheap and sometimes optimal (MST, Dijkstra, fractional knapsack), but small short-term costs can force large costs later.

## Minimum spanning tree

A spanning tree of a connected undirected graph is a subgraph that is a tree and contains all vertices. An [MST](term:minimum-spanning-tree) is a spanning tree with minimum total edge weight. Uses: network design, airline routes, routing, approximations for travelling salesman.

### Kruskal's algorithm (works on edges)

```text
KRUSKAL(G, w)
  A = ∅
  for each v in V: MAKE-SET(v)
  sort E by weight, non-decreasing
  for each (u, v) in that order:
      if FIND-SET(u) != FIND-SET(v):
          A = A ∪ {(u, v)}
          UNION(u, v)
  return A
```

[Kruskal](term:kruskal-algorithm) keeps a **forest** and adds the cheapest edge that joins two different trees (skipping edges that would form a cycle).

**Running time:** sorting $O(E \log E)$ + disjoint-set operations $O(E \log V)$ → $O(E \log E) = O(E \log V)$.

### Prim's algorithm (grows one tree)

```text
MST-PRIM(G, w, r)
  for each u in V: key[u] = ∞, π[u] = NIL
  key[r] = 0
  Q = V
  while Q != ∅:
      u = EXTRACT-MIN(Q)
      for each v in Adj[u]:
          if v in Q and w(u, v) < key[v]:
              π[v] = u
              key[v] = w(u, v)
```

[Prim](term:prim-algorithm) starts from a root and always adds the cheapest edge leaving the current tree; the edges in $A$ always form a **single tree**. `key[v]` is the cheapest edge connecting $v$ to the tree, `π[v]` its tree neighbour. Vertices are *tree*, *fringe* (adjacent to the tree) or *unseen*. It is very similar to Dijkstra's algorithm.

> [!TIP]
> Slide exercise (6 vertices, edges 1–2:6, 1–3:1, 1–4:5, 2–3:5, 2–5:3, 3–4:5, 3–5:6, 3–6:4, 4–6:2, 5–6:6). Prim from vertex 1 extracts 1, 3, 6, 4, 2, 5. Final keys: 2→5, 3→1, 4→2, 5→3, 6→4; parents π: 2←3, 3←1, 4←6, 5←2, 6←3. **MST weight = 15.** Kruskal picks 1, 2, 3, 4, then skips 1–4 and 3–4 (cycles) and takes 2–3 (5): the same weight.

```mermaid-steps Prim step by step from vertex 1 (exercise graph): orange — just added to the tree, green — already in the tree, blue dashed — fringe with its current key
flowchart LR
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>∞"))
  v3(("⠀⠀3⠀⠀<br/>∞"))
  v4(("⠀⠀4⠀⠀<br/>∞"))
  v5(("⠀⠀5⠀⠀<br/>∞"))
  v6(("⠀⠀6⠀⠀<br/>∞"))
  v1 e0@---|6| v2
  v1 e1@---|1| v3
  v1 e2@---|5| v4
  v2 e3@---|5| v3
  v2 e4@---|3| v5
  v3 e5@---|5| v4
  v3 e6@---|6| v5
  v3 e7@---|4| v6
  v4 e8@---|2| v6
  v5 e9@---|6| v6
%% step: Start from vertex 1: key[1] = 0, every other key is ∞. key[v] is the cheapest edge connecting v to the tree.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>∞"))
  v3(("⠀⠀3⠀⠀<br/>∞"))
  v4(("⠀⠀4⠀⠀<br/>∞"))
  v5(("⠀⠀5⠀⠀<br/>∞"))
  v6(("⠀⠀6⠀⠀<br/>∞"))
  class v1 open
%% step: EXTRACT-MIN takes 1 (key 0) into the tree. Update fringe: 2: 6 < ∞, key = 6, π = 1; 3: 1 < ∞, key = 1, π = 1; 4: 5 < ∞, key = 5, π = 1.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>6"))
  v3(("⠀⠀3⠀⠀<br/>1"))
  v4(("⠀⠀4⠀⠀<br/>5"))
  v5(("⠀⠀5⠀⠀<br/>∞"))
  v6(("⠀⠀6⠀⠀<br/>∞"))
  class v1 now
  class v2,v3,v4 open
  class e0,e1,e2 hot
%% step: EXTRACT-MIN takes 3 (key 1) into the tree via edge 1–3. Update fringe: 2: 5 < 6, key = 5, π = 3; 4: 5 is not cheaper than 5; 5: 6 < ∞, key = 6, π = 3; 6: 4 < ∞, key = 4, π = 3.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>5"))
  v3(("⠀⠀3⠀⠀<br/>1"))
  v4(("⠀⠀4⠀⠀<br/>5"))
  v5(("⠀⠀5⠀⠀<br/>6"))
  v6(("⠀⠀6⠀⠀<br/>4"))
  class v1 done
  class v3 now
  class v2,v4,v5,v6 open
  class e1 path
  class e3,e6,e7 hot
%% step: EXTRACT-MIN takes 6 (key 4) into the tree via edge 3–6. Update fringe: 4: 2 < 5, key = 2, π = 6; 5: 6 is not cheaper than 6.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>5"))
  v3(("⠀⠀3⠀⠀<br/>1"))
  v4(("⠀⠀4⠀⠀<br/>2"))
  v5(("⠀⠀5⠀⠀<br/>6"))
  v6(("⠀⠀6⠀⠀<br/>4"))
  class v1,v3 done
  class v6 now
  class v2,v4,v5 open
  class e1,e7 path
  class e8 hot
%% step: EXTRACT-MIN takes 4 (key 2) into the tree via edge 6–4. All its neighbours are already in the tree.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>5"))
  v3(("⠀⠀3⠀⠀<br/>1"))
  v4(("⠀⠀4⠀⠀<br/>2"))
  v5(("⠀⠀5⠀⠀<br/>6"))
  v6(("⠀⠀6⠀⠀<br/>4"))
  class v1,v3,v6 done
  class v4 now
  class v2,v5 open
  class e1,e7,e8 path
%% step: EXTRACT-MIN takes 2 (key 5) into the tree via edge 3–2. Update fringe: 5: 3 < 6, key = 3, π = 2.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>5"))
  v3(("⠀⠀3⠀⠀<br/>1"))
  v4(("⠀⠀4⠀⠀<br/>2"))
  v5(("⠀⠀5⠀⠀<br/>3"))
  v6(("⠀⠀6⠀⠀<br/>4"))
  class v1,v3,v6,v4 done
  class v2 now
  class v5 open
  class e1,e7,e8,e3 path
  class e4 hot
%% step: EXTRACT-MIN takes 5 (key 3) into the tree via edge 2–5. All its neighbours are already in the tree.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>5"))
  v3(("⠀⠀3⠀⠀<br/>1"))
  v4(("⠀⠀4⠀⠀<br/>2"))
  v5(("⠀⠀5⠀⠀<br/>3"))
  v6(("⠀⠀6⠀⠀<br/>4"))
  class v1,v3,v6,v4,v2 done
  class v5 now
  class e1,e7,e8,e3,e4 path
%% step: Prim extracted 1, 3, 6, 4, 2, 5. Green edges are the MST: 1 + 4 + 2 + 5 + 3 = 15.
  v1(("⠀⠀1⠀⠀<br/>0"))
  v2(("⠀⠀2⠀⠀<br/>5"))
  v3(("⠀⠀3⠀⠀<br/>1"))
  v4(("⠀⠀4⠀⠀<br/>2"))
  v5(("⠀⠀5⠀⠀<br/>3"))
  v6(("⠀⠀6⠀⠀<br/>4"))
  class v1,v2,v3,v4,v5,v6 done
  class e1,e3,e4,e7,e8 path
```

```mermaid-steps Kruskal step by step on the same graph: edges by increasing weight, orange — being considered, green — already in the forest
flowchart LR
  v1((1))
  v2((2))
  v3((3))
  v4((4))
  v5((5))
  v6((6))
  v1 e0@---|6| v2
  v1 e1@---|1| v3
  v1 e2@---|5| v4
  v2 e3@---|5| v3
  v2 e4@---|3| v5
  v3 e5@---|5| v4
  v3 e6@---|6| v5
  v3 e7@---|4| v6
  v4 e8@---|2| v6
  v5 e9@---|6| v6
%% step: Sort the edges by weight. Every vertex starts as its own tree: Kruskal keeps a forest.
%% step: Edge 1–3 (1) joins two different trees — take it.
  class v1,v3 done
  class e1 hot
%% step: Edge 4–6 (2) joins two different trees — take it.
  class v1,v3,v4,v6 done
  class e1 path
  class e8 hot
%% step: Edge 2–5 (3) joins two different trees — take it.
  class v1,v2,v3,v4,v5,v6 done
  class e1,e8 path
  class e4 hot
%% step: Edge 3–6 (4) joins two different trees — take it.
  class v1,v2,v3,v4,v5,v6 done
  class e1,e8,e4 path
  class e7 hot
%% step: Edge 1–4 (5): 1 and 4 are already in the same tree, so it would form a cycle — skip it.
  class v1,v2,v3,v4,v5,v6 done
  class e1,e8,e4,e7 path
  class e2 hot
%% step: Edge 3–4 (5): 3 and 4 are already in the same tree, so it would form a cycle — skip it.
  class v1,v2,v3,v4,v5,v6 done
  class e1,e8,e4,e7 path
  class e5 hot
%% step: Edge 2–3 (5) joins two different trees — take it. That is 5 = n − 1 edges: the MST is complete, weight 15.
  class v1,v2,v3,v4,v5,v6 done
  class e1,e8,e4,e7 path
  class e3 hot
%% step: Kruskal finds the same tree as Prim: weight 15.
  class v1,v2,v3,v4,v5,v6 done
  class e1,e8,e4,e7,e3 path
```

```question q-ca-minimum-spanning-trees-001
```

> [!CAUTION]
> Prim and Kruskal produce an MST for **connected, undirected** graphs. On a disconnected graph they can be adapted to produce a minimum spanning **forest**. Prim is not directly applicable to directed graphs: edge direction can leave vertices unreachable from the tree.

```question q-ca-minimum-spanning-trees-003
```

## Key points

- Greedy: best local choice, never undone.
- Kruskal: sort edges, union-find, skip cycles — $O(E \log V)$.
- Prim: grow one tree with a priority queue of keys; similar to Dijkstra.
- Both need a connected undirected graph.
