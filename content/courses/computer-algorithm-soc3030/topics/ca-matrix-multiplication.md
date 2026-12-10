---
id: ca-matrix-multiplication
title: 'Matrix-chain multiplication (DP) and Strassen''s method'
examStatus: likely
estMinutes: 30
summary:
  en: 'Multiplying a p×q matrix by a q×r matrix costs pqr scalar multiplications, so the order in which a chain is multiplied matters. Dynamic programming finds the best order: M[i, j] = min over k of M[i, k] + M[k+1, j] + p_(i−1)·p_k·p_j, in O(n³). Strassen''s method multiplies 2×2 blocks with 7 multiplications and 18 additions, giving O(n^2.807).'
  ru: 'Умножение матрицы p×q на матрицу q×r стоит pqr скалярных умножений, поэтому порядок перемножения цепочки важен. Динамическое программирование находит лучший порядок: M[i, j] = min по k от M[i, k] + M[k+1, j] + p_(i−1)·p_k·p_j, за O(n³). Метод Штрассена перемножает блоки 2×2 за 7 умножений и 18 сложений, что даёт O(n^2.807).'
  uz: 'p×q matritsani q×r matritsaga koʻpaytirish pqr skalyar koʻpaytirishga teng, shuning uchun zanjirni koʻpaytirish tartibi muhim. Dinamik dasturlash eng yaxshi tartibni topadi: M[i, j] = k boʻyicha min M[i, k] + M[k+1, j] + p_(i−1)·p_k·p_j, O(n³) da. Shtrassen usuli 2×2 bloklarni 7 ta koʻpaytirish va 18 ta qoʻshish bilan koʻpaytiradi, bu O(n^2.807) beradi.'
terms: [dynamic-programming, matrix-chain-multiplication, strassen-algorithm]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:605f0db599189df797a3658a1f56ec8d465da7cc5398ef5794c9ca6c730dafc5'
    pages: '2,17-20,22-27'
    note: 'Slides 21 — Matrix Multiplication. Slides 3–16 are images with no extractable text (no OCR available), so the derivation shown there was not read.'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '391-398'
    note: 'Textbook (CLRS, 3rd ed.), section 15.2 Matrix-chain multiplication. PDF pages 391-398'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '96-103'
    note: 'Textbook (CLRS, 3rd ed.), section 4.2 Strassen algorithm. PDF pages 96-103'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '199-202'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 3.7 Strassen matrix multiplication. PDF pages 199-202'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '222-227'
    note: 'Textbook (Alsuwaiyel), section 7.3 Matrix chain multiplication. PDF pages 222-228'
resources:
  - { title: "4.3 Matrix Chain Multiplication - Dynamic Programming", url: "https://www.youtube.com/watch?v=prx1psByp7U", kind: "video", author: "Abdul Bari" }
  - { title: "2.9 Strassens Matrix Multiplication", url: "https://www.youtube.com/watch?v=0oJyNmEbS4w", kind: "video", author: "Abdul Bari" }
---

## Why it matters for the exam

The slides end with exercises: find the cheapest order for a short chain, read the split points $k$ from a table, and compute the total cost of an optimal sequence. Strassen's formula counts (7 multiplications, 18 additions) and its complexity are easy short-answer questions.

> [!NOTE]
> Slides 3–16 of this deck are pictures, so their text could not be extracted. The recurrence below is the standard textbook form of matrix-chain DP; check it against the slides in class notes.

## Why the order matters

Multiplying a $p \times q$ matrix by a $q \times r$ matrix costs $p \cdot q \cdot r$ scalar multiplications, and the result is $p \times r$. Matrix multiplication is associative, so any parenthesization gives the same product — but very different costs.

> [!TIP]
> Slide 2: $A_{10\times100}$, $B_{100\times5}$, $C_{5\times50}$.
> - $(AB)C$: $10\cdot100\cdot5 + 10\cdot5\cdot50 = 5000 + 2500 = $ **7 500**
> - $A(BC)$: $100\cdot5\cdot50 + 10\cdot100\cdot50 = 25\,000 + 50\,000 = $ **75 000** — ten times worse.

```mermaid Slide example: the same product, different parenthesization — a 10× difference
xychart-beta
  x-axis ["(AB)C", "A(BC)"]
  y-axis "scalar multiplications" 0 --> 80000
  bar [7500, 75000]
```

```question q-ca-matrix-multiplication-001
```

## Matrix-chain [DP](term:dynamic-programming)

[Matrix-chain multiplication](term:matrix-chain-multiplication): matrix $A_i$ has size $p_{i-1} \times p_i$. Let $M[i, j]$ be the minimum cost of computing $A_i \cdots A_j$:

$$
M[i, j] = \begin{cases} 0 & i = j \\ \min\limits_{i \le k < j} \{ M[i, k] + M[k+1, j] + p_{i-1}\, p_k\, p_j \} & i < j \end{cases}
$$

The best split $k$ is stored in a second table $S[i, j]$, which rebuilds the parenthesization: split $A_i \cdots A_j$ into $(A_i \cdots A_k)(A_{k+1} \cdots A_j)$ and recurse. Fill the tables by increasing chain length: $O(n^3)$ time, $O(n^2)$ space.

> [!TIP]
> Slide exercise: $M[1,6]$ has $k = 4$, $M[1,4]$ has $k = 1$, $M[2,4]$ has $k = 3$.
> $(A_1 \cdots A_4)(A_5 A_6)$ → $(A_1 (A_2 \cdots A_4))(A_5 A_6)$ → $\big(A_1 ((A_2 A_3) A_4)\big)(A_5 A_6)$.
>
> With sizes $2{\times}3, 3{\times}2, 2{\times}2, 2{\times}3, 3{\times}2, 2{\times}2$: $A_2A_3$ = 12, $(A_2A_3)A_4$ = 18, $A_1(\dots)$ = 18, $A_5A_6$ = 12, final product = 12 → total **72**.

```mermaid-steps Optimal parenthesization from the exercise step by step: multiply inside out; each node shows the result size and cost. Total 72
flowchart BT
  A1["A1 · 2×3"]
  A2["A2 · 3×2"]
  A3["A3 · 2×2"]
  A4["A4 · 2×3"]
  A5["A5 · 3×2"]
  A6["A6 · 2×2"]
  m1["A2A3 · 3×2<br/>cost 12"]
  m2["(A2A3)A4 · 3×3<br/>cost 18"]
  m3["A1(…) · 2×3<br/>cost 18"]
  m4["A5A6 · 3×2<br/>cost 12"]
  top(["final · 2×2<br/>cost 12"])
  A1 e0@--> m3
  A2 e1@--> m1
  A3 e2@--> m1
  m1 e3@--> m2
  A4 e4@--> m2
  m2 e5@--> m3
  A5 e6@--> m4
  A6 e7@--> m4
  m3 e8@--> top
  m4 e9@--> top
%% step: The split table S gives k = 4 for M[1,6], k = 1 for M[1,4] and k = 3 for M[2,4], so the order is (A1((A2A3)A4))(A5A6). Multiply from the inside out.
  class m1,e1,e2,m2,e3,e4,m3,e0,e5,m4,e6,e7,top,e8,e9 ghost
%% step: A2A3: (3×2)(2×2) costs 3 · 2 · 2 = 12; the result is 3×2.
  class m1 now
  class e1,e2 hot
  class m2,e3,e4,m3,e0,e5,m4,e6,e7,top,e8,e9 ghost
%% step: (A2A3)A4: (3×2)(2×3) costs 3 · 2 · 3 = 18; the result is 3×3.
  class m1 done
  class m2 now
  class e3,e4 hot
  class m3,e0,e5,m4,e6,e7,top,e8,e9 ghost
%% step: A1(…): (2×3)(3×3) costs 2 · 3 · 3 = 18; the result is 2×3.
  class m1,m2 done
  class m3 now
  class e0,e5 hot
  class m4,e6,e7,top,e8,e9 ghost
%% step: A5A6: (3×2)(2×2) costs 3 · 2 · 2 = 12; the result is 3×2.
  class m1,m2,m3 done
  class m4 now
  class e6,e7 hot
  class top,e8,e9 ghost
%% step: Final product: (2×3)(3×2) costs 2 · 3 · 2 = 12. Total: 12 + 18 + 18 + 12 + 12 = **72**.
  class m1,m2,m3,m4 done
  class top now
  class e8,e9 hot
```

```question q-ca-matrix-multiplication-002
```

## Divide and conquer, and Strassen

- **Standard product** of two $n \times n$ matrices: $C(i, j) = \sum_k A(i, k)\,B(k, j)$ — $n^2$ entries × $n$ multiplications = $O(n^3)$.
- **Divide and conquer:** split each matrix into four $n/2 \times n/2$ blocks; $C_{11} = A_{11}B_{11} + A_{12}B_{21}$, etc. That is 8 block multiplications plus $O(n^2)$ additions: $T(n) = 8T(n/2) + cn^2 = O(n^3)$ — no gain.
- **[Strassen](term:strassen-algorithm):** multiplications are more expensive than additions, so rewrite the blocks with 7 products ($P, Q, R, S, T, U, V$) and **18 additions/subtractions**: $T(n) = 7T(n/2) + cn^2 = O(n^{\log_2 7}) \approx O(n^{2.807})$.

```question q-ca-matrix-multiplication-005
```

## Key points

- Cost of $(p\times q)(q\times r)$ is $pqr$; the order of a chain matters.
- $M[i,j] = \min_k \{M[i,k] + M[k+1,j] + p_{i-1}p_kp_j\}$; $O(n^3)$.
- Strassen: 7 multiplications, 18 additions, $O(n^{2.807})$.
