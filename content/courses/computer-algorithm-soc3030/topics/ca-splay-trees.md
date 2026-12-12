---
id: ca-splay-trees
title: 'Splay trees'
examStatus: likely
estMinutes: 25
summary:
  en: 'In a splay tree every access splays the node to the root by rotations: zig when the parent is the root, zig-zig (rotate the grandparent, then the parent) and zig-zag (rotate the parent, then the grandparent). A single operation can cost O(n), but the amortized cost is O(lg n). Deletion uses join: splay the maximum of the left subtree and hang the right subtree under it.'
  ru: 'В splay-дереве каждое обращение поднимает узел в корень поворотами: zig, когда родитель — корень, zig-zig (поворот деда, затем родителя) и zig-zag (поворот родителя, затем деда). Одна операция может стоить O(n), но амортизированная стоимость — O(lg n). Удаление использует join: максимум левого поддерева поднимается в корень, и к нему подвешивается правое поддерево.'
  uz: 'Splay daraxtida har bir murojaat tugunni burishlar orqali ildizga koʻtaradi: ota-ona ildiz boʻlsa zig, zig-zig (avval bobo, soʻng ota-ona buriladi) va zig-zag (avval ota-ona, soʻng bobo buriladi). Bitta amal O(n) turishi mumkin, lekin amortizatsion narx O(lg n). Oʻchirishda join ishlatiladi: chap qism daraxtning maksimumi ildizga koʻtariladi va oʻng qism daraxt unga osiladi.'
terms: [splay-tree, splaying, amortized-analysis]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:0408e07dad226267ca9a77d0c86a595fe725839df8758cfec762405877831166'
    pages: '1-34'
    note: 'Slides 14 — Splay Trees (rotations, splay vs move-to-root, operations, split/join); several slides are images'
  - sourceId: 'sha256:51e5f304f5798d2b95d241a6133dff6a0621a658cc30195c1c2f435c14f0a851'
    pages: '1'
    note: 'Syllabus week 9 lists splay trees'
resources:
  - { title: "5.19 Splay Tree Introduction | Data structure & Algorithm", url: "https://www.youtube.com/watch?v=qMmqOHr75b8", kind: "video", author: "Jenny's Lectures CS IT" }
  - { title: "Splay tree", url: "https://en.wikipedia.org/wiki/Splay_tree", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Splay trees close week 9. The slides drill "search / insert / delete these keys and draw the tree after each splay", so practise the three rotation cases on paper. Some slides of the deck are pictures only; the rules below are from the text slides.

## Idea

A plain BST is $O(\log n)$ on average but $O(n)$ when skewed. AVL and red-black trees keep strict balance. A [splay tree](term:splay-tree) is a **self-adjusting** BST: every access moves the accessed node to the root ([splaying](term:splaying)), without breaking the BST order.

- Frequently used keys stay near the top → good **locality of reference** (caches, network routing, adaptive Huffman coding, dynamic order statistics).
- No balance information is stored.
- [Amortized](term:amortized-analysis) cost $O(\lg n)$: a sequence of $M$ operations on an $n$-node tree takes $O(M \lg n)$ time. A single operation can still take $O(n)$.

## The three splay steps

Let $x$ be the node being splayed, $P$ its parent, $G$ its grandparent.

| Case | Situation | Rotations |
|---|---|---|
| **Zig** (simple) | $P$ is the root | one rotation at $P$ |
| **Zig-zig / zag-zag** | $x$ and $P$ are both left children (or both right) | rotate at **G first, then at P** |
| **Zig-zag** | $x$ is a left child of a right child (or vice versa) | rotate at $P$, then at $G$ (the subtree gets shorter) |

Repeat until $x$ is the root.

```mermaid-steps Zig-zig step by step: first rotate at G, then at P. A, B, C, D are subtrees; key order is preserved
flowchart LR
  subgraph S1["1 · Before"]
    direction TB
    G1((G))
    P1((P))
    x1((x))
    A1[A]
    B1[B]
    C1[C]
    D1[D]
    G1 e10@--> P1
    G1 e11@--> D1
    P1 e12@--> x1
    P1 e13@--> C1
    x1 e14@--> A1
    x1 e15@--> B1
  end
  subgraph S2["2 · Rotate at G"]
    direction TB
    G2((G))
    P2((P))
    x2((x))
    A2[A]
    B2[B]
    C2[C]
    D2[D]
    P2 e20@--> x2
    P2 e21@--> G2
    x2 e22@--> A2
    x2 e23@--> B2
    G2 e24@--> C2
    G2 e25@--> D2
  end
  subgraph S3["3 · Rotate at P"]
    direction TB
    G3((G))
    P3((P))
    x3((x))
    A3[A]
    B3[B]
    C3[C]
    D3[D]
    x3 e30@--> A3
    x3 e31@--> P3
    P3 e32@--> B3
    P3 e33@--> G3
    G3 e34@--> C3
    G3 e35@--> D3
  end
  S1 ==> S2
  S2 ==> S3
%% step: Zig-zig: x and its parent P are both left children (G is the grandparent; A, B, C, D are subtrees).
  class x1 now
  class G2,P2,x2,A2,B2,C2,D2,e20,e21,e22,e23,e24,e25,G3,P3,x3,A3,B3,C3,D3,e30,e31,e32,e33,e34,e35 dim
%% step: Rotate at the grandparent G **first**: P moves up, G becomes P's right child and takes P's old right subtree C.
  class P2,G2 now
  class G1,P1,x1,A1,B1,C1,D1,e10,e11,e12,e13,e14,e15,G3,P3,x3,A3,B3,C3,D3,e30,e31,e32,e33,e34,e35 dim
%% step: Then rotate at P: x becomes the root. A, B, C, D keep their left-to-right order, so the BST order is preserved.
  class x3 now
  class G1,P1,x1,A1,B1,C1,D1,e10,e11,e12,e13,e14,e15,G2,P2,x2,A2,B2,C2,D2,e20,e21,e22,e23,e24,e25 dim
%% step: Move-to-root would rotate x with its parent twice instead. Rotating G first roughly halves the depth of the nodes on the access path — this gives the amortized O(lg n) bound.
  class x1 open
  class x3 done
  class G2,P2,x2,A2,B2,C2,D2,e20,e21,e22,e23,e24,e25 dim
```

> [!CAUTION]
> **Splay ≠ move-to-root.** Move-to-root just rotates $x$ with its parent again and again. In the zig-zig case splaying rotates the **grandparent first**; this is what roughly halves the depth of the nodes on the access path and gives the amortized bound.

```question q-ca-splay-trees-001
```

## Operations

| Operation | What to splay |
|---|---|
| **Search** | the found node; if the key is absent, the last node on the search path |
| **Insert** | insert at a leaf as in a BST, then splay the new node |
| **Delete** | delete as in a BST, then splay the parent (or the replacing node); if the key is absent, splay the last node reached |

Example from the slides: deleting the missing key 53 splays node 54, where the search stopped.

### Insert and delete with split / join

- **Split(T, k)**: splay $k$ (or its neighbour) to the root and cut the tree into $L$ (keys $\le k$) and $R$ (keys $> k$).
- **Insert k**: split around $k$, make $k$ the new root with $L$ and $R$ as its subtrees.
- **Delete k**: splay $k$ to the root and remove it, leaving $L$ and $R$; splay the **maximum of L** to its root (it then has no right child) and attach $R$ as its right subtree.

```question q-ca-splay-trees-003
```

## Key points

- Every access splays the node to the root.
- Zig (parent is root), zig-zig (rotate G then P), zig-zag (rotate P then G).
- Amortized $O(\lg n)$ per operation; one operation can be $O(n)$.
- Delete via join: splay max of the left tree, hang the right tree under it.
