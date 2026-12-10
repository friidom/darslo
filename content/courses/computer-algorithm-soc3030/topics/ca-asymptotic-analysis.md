---
id: ca-asymptotic-analysis
title: 'Review: asymptotic notation, recurrences and the master theorem'
examStatus: unverified
estMinutes: 25
summary:
  en: 'Asymptotic notation describes running time by its growth rate for large n: O is an upper bound, Ω a lower bound, Θ a tight bound. Recurrences are written straight from recursive code, for example T(n) = 2T(n/2) + n. The master theorem solves T(n) = aT(n/b) + f(n) by comparing f(n) with n^(log_b a).'
  ru: 'Асимптотическая нотация описывает время работы по скорости роста при больших n: O — верхняя граница, Ω — нижняя, Θ — точная. Рекуррентные соотношения записываются прямо по рекурсивному коду, например T(n) = 2T(n/2) + n. Основная теорема решает T(n) = aT(n/b) + f(n), сравнивая f(n) с n^(log_b a).'
  uz: 'Asimptotik notatsiya ishlash vaqtini katta n uchun oʻsish tezligi orqali ifodalaydi: O — yuqori chegara, Ω — quyi chegara, Θ — aniq chegara. Rekurrent munosabatlar rekursiv koddan bevosita yoziladi, masalan T(n) = 2T(n/2) + n. Asosiy teorema T(n) = aT(n/b) + f(n) ni f(n) ni n^(log_b a) bilan solishtirib yechadi.'
terms: [asymptotic-notation, big-o-notation, master-theorem]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:d7f6f5668e8c723f3c92b0b291366182771d94f16d3c121d9e6dee5230223481'
    pages: '1-29'
    note: 'Slides 03 — Asymptotic notations (v2)'
  - sourceId: 'sha256:7ec78ad43df86eb0cdd0972fefcbd8225ee7eed987f123f393af43f00a39b926'
    pages: '1-14'
    note: 'Slides 04 — Analyzing running times of recursive programs'
  - sourceId: 'sha256:6798f5f55e63bf111a1c786c913ef7f86ecbd4a57ade24b9cbfa6d5364e88bc5'
    pages: '1-7'
    note: 'Slides 05 — Master''s theorem'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '64-85'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 3 Growth of Functions: asymptotic notation. PDF pages 64-85'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '86-134'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 4 Divide-and-Conquer: recurrences and the master method (4.5). PDF pages 86-134'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '51-58'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 1.3.3 Asymptotic notation. PDF pages 51-58'
resources:
  - { title: "1.8.1 Asymptotic Notations Big Oh - Omega - Theta #1", url: "https://www.youtube.com/watch?v=A03oI0znAoc", kind: "video", author: "Abdul Bari" }
  - { title: "2.4.1 Masters Theorem in Algorithms for Dividing Function #1", url: "https://www.youtube.com/watch?v=OynWkEj0S-s", kind: "video", author: "Abdul Bari" }
  - { title: "VisuAlgo: recursion tree visualization", url: "https://visualgo.net/en/recursion", kind: "interactive", author: "VisuAlgo" }
---

> [!NOTE]
> Midterm material (weeks 1–2). The final's scope has not been announced; this is a short review because every later topic uses these tools.

## Asymptotic notation

[Asymptotic notation](term:asymptotic-notation) keeps only the highest-order term of the running time, for large $n$.

| Notation | Meaning | Definition (∃ $c, n_0$, ∀ $n \ge n_0$) |
|---|---|---|
| [$O(g)$](term:big-o-notation) | upper bound | $0 \le f(n) \le c\,g(n)$ |
| $\Omega(g)$ | lower bound | $0 \le c\,g(n) \le f(n)$ |
| $\Theta(g)$ | tight bound | $c_1 g(n) \le f(n) \le c_2 g(n)$ |
| $o(g)$, $\omega(g)$ | strictly smaller / larger growth | |

$f = \Theta(g)$ iff $f = O(g)$ and $f = \Omega(g)$. "Running time is $O(f)$" bounds the worst case; "$\Omega(f)$" bounds the best case. Wrong bounds from the slides: $7n + 5 \ne O(1)$, $27n^2 + 16n + 25 \ne O(n)$, $7n + 5 \ne \Omega(n^2)$.

```mermaid How many steps at n = 1024: each tier grows incomparably faster than the one before
flowchart LR
  c["O(1)<br/>1"] --> l["O(log n)<br/>10"] --> n["O(n)<br/>1 024"] --> nl["O(n log n)<br/>10 240"] --> sq["O(n²)<br/>1 048 576"] --> ex["O(2ⁿ)<br/>≈ 1.8 · 10³⁰⁸"]
  classDef g1 fill:#eaf6f2,stroke:#237b69,color:#173b70
  classDef g2 fill:#dcebf8,stroke:#1d5fb8,color:#173b70
  classDef g3 fill:#fef3e7,stroke:#b54708,color:#202d3d
  classDef g4 fill:#fdeceb,stroke:#b42318,color:#202d3d
  class c,l g1
  class n,nl g2
  class sq g3
  class ex g4
```

```question q-ca-asymptotic-analysis-001
```

## Recurrences from code

| Recurrence | Result |
|---|---|
| $T(n) = T(n-1) + c$ | $O(n)$ |
| $T(n) = T(n-1) + n$ | $O(n^2)$ |
| $T(n) = 2T(n-1) + c$ | $O(2^n)$ |
| $T(n) = T(n/2) + c$ | $O(\log n)$ |
| $T(n) = T(n/2) + n$ | $O(n)$ |
| $T(n) = 2T(n/2) + c$ | $O(n)$ |
| $T(n) = 2T(n/2) + n$ | $O(n \log n)$ |

```mermaid-steps Recursion tree for T(n) = 2T(n/2) + n, level by level: n work per level, log₂ n levels → n log n
flowchart TD
  a["n"]
  b1["n/2"]
  b2["n/2"]
  c1["n/4"]
  c2["n/4"]
  c3["n/4"]
  c4["n/4"]
  d["… down to size 1"]
  s0["level 0: n"]
  s1["level 1: 2 · n/2 = n"]
  s2["level 2: 4 · n/4 = n"]
  s3["log₂ n levels · n<br/>= Θ(n log n)"]
  a e0@--> b1
  a e1@--> b2
  b1 e2@--> c1
  b1 e3@--> c2
  b2 e4@--> c3
  b2 e5@--> c4
  c1 e6@--> d
  c2 e7@--> d
  c3 e8@--> d
  c4 e9@--> d
  s0 e10@--> s1
  s1 e11@--> s2
  s2 e12@--> s3
  b2 ~~~ s1
  classDef sum fill:#eaf6f2,stroke:#237b69,color:#173b70
  class s0,s1,s2,s3 sum
%% step: T(n) = 2T(n/2) + n: the root does n work outside the recursive calls and makes two calls of size n/2.
  class a now
  class b1,b2,s1,e0,e1,e10,c1,c2,c3,c4,s2,e2,e3,e4,e5,e11,d,e6,e7,e8,e9,s3,e12 ghost
%% step: Level 1: two subproblems of size n/2 — together 2 · n/2 = n.
  class b1,b2 now
  class e0,e1,e10 hot
  class c1,c2,c3,c4,s2,e2,e3,e4,e5,e11,d,e6,e7,e8,e9,s3,e12 ghost
%% step: Level 2: four subproblems of size n/4 — again 4 · n/4 = n. Every level of the tree costs n.
  class c1,c2,c3,c4 now
  class e2,e3,e4,e5,e11 hot
  class d,e6,e7,e8,e9,s3,e12 ghost
%% step: The size halves on every level until it reaches 1, so there are log₂ n levels.
  class d now
  class s3,e12 ghost
%% step: log₂ n levels × n per level = **Θ(n log n)**. The master theorem agrees: a = 2 = b^k = 2¹ → Θ(n log n).
  class s3 now
  class e12 hot
```

Methods: back substitution, recursion tree, master theorem.

## [Master theorem](term:master-theorem) (dividing form)

$T(n) = a\,T(n/b) + \Theta(n^k \log^p n)$ with $a \ge 1$, $b > 1$, $k \ge 0$. Compare $a$ with $b^k$:

1. $a > b^k$: $T(n) = \Theta(n^{\log_b a})$.
2. $a = b^k$: if $p > -1$, $\Theta(n^{\log_b a} \log^{p+1} n)$; if $p = -1$, $\Theta(n^{\log_b a} \log\log n)$; if $p < -1$, $\Theta(n^{\log_b a})$.
3. $a < b^k$: if $p \ge 0$, $\Theta(n^k \log^p n)$; if $p < 0$, $\Theta(n^k)$.

```mermaid Master theorem as a decision tree. Example: merge sort, T(n) = 2T(n/2) + n → a = 2 = b^k = 2¹ → Θ(n log n)
flowchart TD
  T["T(n) = a · T(n/b) + Θ(n^k · log^p n)"] --> Q{"compare a with b^k"}
  Q -- "a > b^k" --> C1["Θ(n^(log_b a))"]
  Q -- "a = b^k" --> C2["p > −1: Θ(n^(log_b a) · log^(p+1) n)<br/>p = −1: Θ(n^(log_b a) · log log n)<br/>p < −1: Θ(n^(log_b a))"]
  Q -- "a < b^k" --> C3["p ≥ 0: Θ(n^k · log^p n)<br/>p < 0: Θ(n^k)"]
```

Decreasing form $T(n) = aT(n-b) + O(n^k)$: $a = 1$ gives $O(n^{k+1})$; $a > 1$ gives $O(n^k a^{n/b})$.

```question q-ca-asymptotic-analysis-002
```
