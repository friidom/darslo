---
id: ca-augmenting-ds
title: 'Augmenting data structures: order-statistic and interval trees'
examStatus: likely
estMinutes: 30
summary:
  en: 'Augmenting a data structure takes four steps: choose a base structure, add extra information, maintain it during updates, and build new operations. An order-statistic tree stores size[x] = size[left] + size[right] + 1 and answers OS-SELECT and OS-RANK in O(lg n). An interval tree is keyed on the low endpoint with an extra max field; the search goes left if and only if max[left] ≥ low[i].'
  ru: 'Расширение структуры данных — четыре шага: выбрать базовую структуру, добавить дополнительную информацию, поддерживать её при изменениях и построить новые операции. Дерево порядковой статистики хранит size[x] = size[left] + size[right] + 1 и выполняет OS-SELECT и OS-RANK за O(lg n). Дерево интервалов упорядочено по левому концу и хранит поле max; поиск идёт влево тогда и только тогда, когда max[left] ≥ low[i].'
  uz: 'Maʼlumotlar tuzilmasini kengaytirish toʻrt bosqichdan iborat: asosiy tuzilmani tanlash, qoʻshimcha maʼlumot qoʻshish, uni oʻzgarishlarda saqlab turish va yangi amallar yaratish. Tartib statistikasi daraxti size[x] = size[left] + size[right] + 1 ni saqlaydi va OS-SELECT hamda OS-RANK ni O(lg n) da bajaradi. Intervallar daraxti chap uch boʻyicha tartiblanadi va max maydonini saqlaydi; qidiruv faqat max[left] ≥ low[i] boʻlganda chapga ketadi.'
terms: [augmenting-data-structure, order-statistic-tree, interval-tree]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:b2020442ee1be12bcce041614d2d480798748e542bfa01d48a33b4c981f2a202'
    pages: '1-30'
    note: 'Slides 15 — Augmenting Data Structures (OS-SELECT, OS-RANK, size maintenance, interval trees)'
  - sourceId: 'sha256:354e3de278bede585a657510d305627c90ac50d7f1aa4c1dfde38d10776dad3b'
    pages: '1'
    note: 'Syllabus week 9: principles of augmenting DS, order statistic trees, rank of a node, splay trees'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '360-379'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 14 Augmenting data structures (14.1 order statistics, 14.2 augmentation, 14.3 interval trees). PDF pages 360-379'
resources:
  - { title: "Interval trees   An example of RB Tree Augmentation", url: "https://www.youtube.com/watch?v=iaOVnU2NhYg", kind: "video", author: "Expertvision" }
  - { title: "Order statistic tree", url: "https://en.wikipedia.org/wiki/Order_statistic_tree", kind: "article", author: "Wikipedia" }
  - { title: "Interval tree", url: "https://en.wikipedia.org/wiki/Interval_tree", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Week 9 is the first lecture after the midterm. The slides are full of "trace OS-SELECT / OS-RANK / INTERVAL-SEARCH on this tree" exercises, so practise traces by hand.

## How to augment a data structure

[Augmenting](term:augmenting-data-structure) means adding information to an existing structure to support new operations. Four steps:

1. Choose an underlying data structure (here: a red-black tree).
2. Decide what extra information to store.
3. Verify that the extra information can be **maintained** by the basic modifying operations (insert, delete, rotations) without hurting their running time.
4. Develop the new operations.

> [!TIP]
> Why store subtree **sizes** and not each node's **rank**? Ranks would make OS-SELECT trivial, but inserting a new minimum would change the rank of every node — $O(n)$ per insert. Sizes change only along one root-to-leaf path.

## Order-statistic tree

An [order-statistic tree](term:order-statistic-tree) is a red-black tree where every node $x$ also stores

$$\text{size}[x] = \text{size}[\text{left}[x]] + \text{size}[\text{right}[x]] + 1, \qquad \text{size}[\text{NIL}] = 0.$$

$\text{size}[\text{left}[x]] + 1$ is the rank of $x$ **within its own subtree**.

### OS-SELECT(x, i) — find the i-th smallest key

```text
OS-SELECT(x, i)
  r = size[left[x]] + 1
  if i == r: return x
  elif i < r: return OS-SELECT(left[x], i)
  else:       return OS-SELECT(right[x], i - r)
```

Each call goes one level down → $O(\lg n)$.

> [!TIP]
> Slide example (17th smallest): root 26 has a left subtree of size 12, so its rank is 13; go right with $i = 17 - 13 = 4$. At 41 the left subtree has size 5 → rank 6, go left with $i = 4$. At 30 the rank is 2 → go right with $i = 4 - 2 = 2$. At 38 the rank is 2 = $i$ → **38** is the answer.

```mermaid-steps OS-SELECT step by step (slide example, 17th smallest): r = size[left] + 1 is the rank of the node within its subtree
flowchart LR
  a["26<br/>r = 12 + 1 = 13"]
  b["41<br/>r = 5 + 1 = 6"]
  c["30<br/>r = 2"]
  d(["38<br/>r = 2 = i → answer"])
  a e0@-->|"i = 17 > 13 → right, i = 4"| b
  b e1@-->|"i = 4 < 6 → left"| c
  c e2@-->|"i = 4 > 2 → right, i = 2"| d
%% step: Find the 17th smallest key. At the root 26 the left subtree has size 12, so 26 has rank r = 13 in its subtree.
  class a now
  class b,c,d,e0,e1,e2 ghost
%% step: i = 17 > 13 → go right with i = 17 − 13 = 4. At 41 the left subtree has size 5 → r = 6.
  class a done
  class b now
  class e0 hot
  class c,d,e1,e2 ghost
%% step: i = 4 < 6 → go left; i stays 4. At 30 the rank is 2.
  class a,b done
  class c now
  class e1 hot
  class d,e2 ghost
%% step: i = 4 > 2 → go right with i = 4 − 2 = 2. At 38 the rank is 2 = i, so **38** is the answer.
  class a,b,c done
  class d now
  class e2 hot
%% step: Each call goes one level down, so OS-SELECT takes O(lg n).
  class a,b,c,d done
  class e0,e1,e2 path
```

```question q-ca-augmenting-ds-001
```

### OS-RANK(T, x) — position of node x

```text
OS-RANK(T, x)
  r = size[left[x]] + 1
  y = x
  while y != root[T]:
      if y == right[p[y]]:
          r = r + size[left[p[y]]] + 1
      y = p[y]
  return r
```

Walk up to the root; each time you come **from a right child**, add the parent and its left subtree. $O(\lg n)$. (Slide example: the rank of 38 is 17.)

### Maintaining sizes

- **Insert:** on the way down increment `size` of every node on the path; the new node gets size 1. Then at most **2 rotations**, each fixed in $O(1)$.
- **Delete:** decrement `size` along the path from the spliced-out node to the root; at most **3 rotations**.
- Rotation update (LEFT-ROTATE(T, x), y = right child): `size[y] = size[x]`, then `size[x] = size[left[x]] + size[left[y]] + 1`.

So insert and delete stay $O(\lg n)$.

```question q-ca-augmenting-ds-003
```

## Interval trees

An [interval tree](term:interval-tree) stores closed intervals $[low, high]$:

1. **Underlying structure:** red-black tree keyed by the **low** endpoint.
2. **Extra information:** $\max[x]$ = the largest high endpoint in $x$'s subtree.
3. **Maintenance:** $\max[x] = \max(high[int[x]],\ \max[left[x]],\ \max[right[x]])$ — $O(1)$ per rotation, so insert/delete stay $O(\lg n)$.
4. **New operation:** INTERVAL-SEARCH.

Two intervals $i, i'$ satisfy the **interval trichotomy**: they overlap, or $high[i] < low[i']$, or $high[i'] < low[i]$.

```text
INTERVAL-SEARCH(T, i)
  x = root[T]
  while x != NIL and i does not overlap int[x]:
      if left[x] != NIL and max[left[x]] >= low[i]: x = left[x]
      else: x = right[x]
  return x
```

Runs in $O(\lg n)$. Rule of thumb: **go left if the left subtree's max reaches low[i]**, otherwise go right.

> [!TIP]
> Slide example, $i = [22, 24]$: root $[16, 21]$ does not overlap; $\max[\text{left}] = 23 \ge 22$ → go left to $[8, 9]$; no overlap and its left max 10 < 22 → go right to $[15, 23]$, which overlaps → return it. For $i = [11, 14]$ the same path ends at NIL.

```mermaid-steps INTERVAL-SEARCH step by step for i = [22, 24] (slide example): go left only if max of the left subtree reaches low[i]
flowchart LR
  a["[16, 21]"]
  b["[8, 9]"]
  c(["[15, 23]"])
  a e0@-->|"max[left] = 23 ≥ 22 → left"| b
  b e1@-->|"max[left] = 10 < 22 → right"| c
%% step: Search for an interval overlapping i = [22, 24]. The root [16, 21] does not overlap it: 21 < 22.
  class a now
  class b,c,e0,e1 ghost
%% step: The left subtree's max is 23 ≥ low[i] = 22, so an overlap may be there: go left to [8, 9]. No overlap.
  class a done
  class b now
  class e0 hot
  class c,e1 ghost
%% step: Its left max is 10 < 22 — nothing on the left can reach 22, so go right to [15, 23]. It overlaps [22, 24] → return it.
  class a,b done
  class c now
  class e1 hot
%% step: Rule of thumb: go left if the left subtree's max reaches low[i], otherwise go right. One path from the root: O(lg n).
  class a,b,c done
  class e0,e1 path
```

```question q-ca-augmenting-ds-004
```

## Key points

- Four steps: base structure → extra info → maintain it → new operations.
- size[x] = size[left] + size[right] + 1; OS-SELECT and OS-RANK in $O(\lg n)$.
- Interval tree: key = low endpoint, extra field max; go left iff max[left] ≥ low[i].
