---
id: ca-red-black-trees
title: 'Review: red-black trees (properties, insertion, deletion)'
examStatus: unverified
estMinutes: 25
summary:
  en: 'A red-black tree is a binary search tree whose nodes are red or black: the root and the NIL leaves are black, a red node has only black children, and every path from a node down to its leaves has the same black height, so the height is O(lg n). Insertion colours the new node red and fixes violations by recolouring (red uncle) or by rotations (black uncle, "triangle" or "line"). Deletion may create a "double black" that is pushed up or removed.'
  ru: 'Красно-чёрное дерево — двоичное дерево поиска с красными и чёрными узлами: корень и листья NIL чёрные, у красного узла только чёрные дети, и любой путь от узла к листьям имеет одинаковую чёрную высоту, поэтому высота O(lg n). Вставка красит новый узел в красный и исправляет нарушения перекраской (красный дядя) или поворотами (чёрный дядя, «треугольник» или «линия»). Удаление может создать «двойной чёрный», который поднимают вверх или устраняют.'
  uz: 'Qizil-qora daraxt — tugunlari qizil yoki qora boʻlgan ikkilik qidiruv daraxti: ildiz va NIL barglar qora, qizil tugunning faqat qora bolalari bor, tugundan barglarga boʻlgan har bir yoʻl bir xil qora balandlikka ega, shuning uchun balandlik O(lg n). Qoʻshish yangi tugunni qizilga boʻyaydi va buzilishlarni qayta boʻyash (amaki qizil) yoki burishlar (amaki qora, «uchburchak» yoki «chiziq») bilan tuzatadi. Oʻchirish «ikki karra qora» holatini yaratishi mumkin, u yuqoriga koʻtariladi yoki yoʻqotiladi.'
terms: [red-black-tree, black-height, tree-rotation]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:a2398e051f0543ee22b8895e1cf14f7bfd8c5a1997349df11a2999d65a818bb4'
    pages: '1-27'
    note: 'Slides 12 — Red-black trees (properties, AVL vs RB vs B-tree, rotations, insertion)'
  - sourceId: 'sha256:ea498a3cba37fcb1899fb38e34709584402d8492cb47034c8a6bd2c37a4a3654'
    pages: '1-20'
    note: 'Slides 13 — RB tree deletion'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '329-359'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 13 Red-black trees (properties, rotations, insertion, deletion in 13.4). PDF pages 329-359'
resources:
  - { title: "Red-black trees in 4 minutes — Intro", url: "https://www.youtube.com/watch?v=qvZGUFHWChY", kind: "video", author: "Michael Sambol" }
  - { title: "Red-black trees in 5 minutes — Insertions (examples)", url: "https://www.youtube.com/watch?v=A3JZinzkMpk", kind: "video", author: "Michael Sambol" }
  - { title: "Red–black tree", url: "https://en.wikipedia.org/wiki/Red%E2%80%93black_tree", kind: "article", author: "Wikipedia" }
---

> [!NOTE]
> Midterm material (weeks 6–7). The final's scope has not been announced; this is a short review. Week 9 (augmenting data structures) builds on red-black trees.

## Properties

A [red-black tree](term:red-black-tree) is a self-balancing BST (Bayer, 1972, "symmetric binary B-trees"). Every node is red or black and:

1. The root is black.
2. NIL leaves count as black (every real node has two children).
3. **Black-children rule:** both children of a red node are black (no two reds in a row).
4. **Black-height rule:** every downward path from a node $v$ to a NIL has the same number $bh(v)$ of black nodes ([black height](term:black-height)).

So the height is $O(\log n)$ and search, insert and delete are $O(\log n)$. AVL trees are more strictly balanced (better for read-heavy work); RB trees need fewer rotations on insert/delete.

**[Rotations](term:tree-rotation)** (left / right) restructure the tree locally and keep the BST order.

## Insertion

Insert as in a BST and colour the new node $x$ **red**. If $x$ is the root, colour it black. While $x$'s parent is red:

- **Uncle red:** recolour parent and uncle black, grandparent red; continue from the grandparent.
- **Uncle black, "triangle"** (LR / RL): rotate at the parent to make it a line; the parent becomes the new $x$.
- **Uncle black, "line"** (LL / RR): rotate at the grandparent and swap the colours of parent and grandparent. At most one or two rotations per insertion.

```mermaid Insertion: red x under a red parent — look at the uncle
flowchart TD
  x["New node x is red"] --> p{"Is x's parent red?"}
  p -- no --> ok(["done · root stays black"])
  p -- yes --> u{"Uncle colour?"}
  u -- red --> rc["Recolour: parent, uncle → black,<br/>grandparent → red; continue from the grandparent"]
  rc --> p
  u -- "black, triangle (LR / RL)" --> tri["Rotate at the parent → it becomes a line"]
  tri --> line
  u -- "black, line (LL / RR)" --> line["Rotate at the grandparent,<br/>swap colours of parent and grandparent"]
  line --> ok
```

Slide exercise: insert 41, 38, 31, 12, 19, 8 into an empty tree.

```mermaid Result of the exercise after inserting 41, 38, 31, 12, 19, 8 — check yourself after solving. Every path to NIL has two black nodes
flowchart TD
  n38((38)) --> n19((19)) & n41((41))
  n19 --> n12((12)) & n31((31))
  n12 --> n8((8)) & nil1[NIL]
  classDef black fill:#202d3d,stroke:#202d3d,color:#ffffff
  classDef red fill:#b42318,stroke:#b42318,color:#ffffff
  classDef nil fill:#f4f6f8,stroke:#8a95a3,color:#5a6474
  class n38,n41,n12,n31 black
  class n19,n8 red
  class nil1 nil
```

```mermaid-steps The exercise step by step (try it yourself first): which branch of the insertion chart fires for 41, 38, 31, 12, 19, 8
flowchart TD
  x["New node x is red"]
  p{"Is x's parent red?"}
  ok(["done · root stays black"])
  u{"Uncle colour?"}
  rc["Recolour: parent, uncle → black,<br/>grandparent → red; continue from the grandparent"]
  tri["Rotate at the parent → it becomes a line"]
  line["Rotate at the grandparent,<br/>swap colours of parent and grandparent"]
  x e0@--> p
  p e1@-->|no| ok
  p e2@-->|yes| u
  u e3@-->|red| rc
  rc e4@--> p
  u e5@-->|"black, triangle (LR / RL)"| tri
  tri e6@--> line
  u e7@-->|"black, line (LL / RR)"| line
  line e8@--> ok
%% step: Insert 41 into the empty tree: x is the root, so it is coloured black.
  class x now
  class u,rc,tri,line dim
  class e2,e3,e4,e5,e6,e7,e8 dim
  class e0,e1 hot
%% step: Insert 38 as the left child of 41. Its parent is black — nothing to fix.
  class x now
  class u,rc,tri,line dim
  class e2,e3,e4,e5,e6,e7,e8 dim
  class e0,e1 hot
%% step: Insert 31 under 38: the parent 38 is red, the uncle (right of 41) is NIL = black, and 31–38–41 is a line (LL). Rotate right at 41 and swap colours: 38 becomes the black root, 31 and 41 are red.
  class x now
  class rc,tri dim
  class e1,e3,e4,e5,e6 dim
  class e0,e2,e7,e8 hot
%% step: Insert 12 under 31: parent 31 and uncle 41 are both red → recolour 31 and 41 black, 38 red, and continue from 38. 38 is the root, so it turns black again.
  class x now
  class tri,line dim
  class e5,e6,e7,e8 dim
  class e0,e2,e3,e4,e1 hot
%% step: Insert 19 as the right child of 12: the parent 12 is red, the uncle (right of 31) is NIL = black, and 19–12–31 is a triangle (LR). Rotate left at 12 to make a line, then rotate right at 31 and swap colours: 19 is black with red children 12 and 31.
  class x now
  class rc dim
  class e1,e3,e4,e7 dim
  class e0,e2,e5,e6,e8 hot
%% step: Insert 8 under 12: parent 12 and uncle 31 are both red → recolour them black and 19 red; continue from 19, whose parent 38 is black — done. The result is the tree above.
  class x now
  class tri,line dim
  class e5,e6,e7,e8 dim
  class e0,e2,e3,e4,e1 hot
```

```question q-ca-red-black-trees-001
```

> [!TIP]
> [Lab: red-black tree sandbox](/lab?tool=algo&algo=rb): insert your own keys and see which fix-up case (red uncle, triangle, line) applies at each step. The sandbox covers insertion only.

## Deletion

Do the BST deletion first (a node with two children is replaced by its in-order predecessor or successor), then:

- Deleted node is **red** → done.
- Deleted node is black with a red child → replace it by the child, colour the child black.
- Otherwise a **double black (DB)** appears. Cases from the slides: DB at the root → remove it; DB's sibling red → swap parent/sibling colours, rotate the parent towards DB, repeat; sibling black with two black children → push the extra black to the parent and colour the sibling red; sibling black with a red near child → swap colours of sibling and near child, rotate the sibling away from DB; sibling black with a red far child → swap parent and sibling colours, rotate the parent towards DB, colour the far child black, remove DB.

```question q-ca-red-black-trees-003
```
