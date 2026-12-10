---
id: ca-string-matching
title: 'String matching: the naive algorithm and Knuth-Morris-Pratt (KMP)'
examStatus: unverified
estMinutes: 30
summary:
  en: 'String matching finds every valid shift s with T[s+1..s+m] = P. The naive algorithm tries all n − m + 1 shifts and compares up to m characters at each: O((n − m + 1)·m). KMP never moves back in the text: the prefix function π[q] (the longest prefix of P that is a proper suffix of P[1..q]) tells it where to continue after a mismatch. Building π takes Θ(m) and scanning the text Θ(n).'
  ru: 'Поиск подстроки находит все допустимые сдвиги s, при которых T[s+1..s+m] = P. Наивный алгоритм пробует все n − m + 1 сдвигов и на каждом сравнивает до m символов: O((n − m + 1)·m). KMP никогда не возвращается назад по тексту: префикс-функция π[q] (длина самого длинного префикса P, который является собственным суффиксом P[1..q]) подсказывает, с какого места продолжить после несовпадения. Построение π занимает Θ(m), проход по тексту — Θ(n).'
  uz: 'Satr ichidan qidirish T[s+1..s+m] = P boʻladigan barcha yaroqli siljishlar s ni topadi. Sodda algoritm barcha n − m + 1 siljishni sinaydi va har birida m tagacha belgini solishtiradi: O((n − m + 1)·m). KMP matn boʻyicha hech qachon orqaga qaytmaydi: prefiks funksiyasi π[q] (P ning P[1..q] uchun xos suffiks boʻlgan eng uzun prefiksi uzunligi) moslik buzilgandan keyin qayerdan davom etishni koʻrsatadi. π ni qurish Θ(m), matnni koʻrib chiqish Θ(n) vaqt oladi.'
terms: [string-matching, valid-shift, string-prefix-suffix, naive-string-matcher, prefix-function, kmp-algorithm]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:85a90bccacfeb460c597cb8274435703c68135c34f16f3eeb6b3b6237f4b1b33'
    pages: '1-27'
    note: 'Slides 23 — String matching: definitions, naive algorithm, KMP prefix function and matcher, analysis. Slides 20, 21 and 23 are pictures (pseudocode and the worked example); their content was read from the images.'
  - sourceId: 'sha256:354e3de278bede585a657510d305627c90ac50d7f1aa4c1dfde38d10776dad3b'
    pages: '1'
    note: 'Syllabus week 13: string matching scenarios, brute force, KMP, Boyer-Moore, comparison'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '1009-1010'
    note: 'Textbook (CLRS, 3rd ed.), section 32.1 The naive string-matching algorithm. PDF pages 1009-1010'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '1023-1034'
    note: 'Textbook (CLRS, 3rd ed.), section 32.4 The Knuth-Morris-Pratt algorithm. PDF pages 1023-1034'
resources:
  - { title: "Basics of String Matching & Naive String Matching Algorithm", url: "https://youtu.be/Icc_bmnV9kw", kind: "video" }
  - { title: "KMP String Matching Algorithm", url: "https://youtu.be/bsb_C_3bc4U", kind: "video" }
---

## Why it matters for the exam

These are the week 13 slides, uploaded on 2026-12-07. Expect to build the prefix table π for a short pattern and to trace KMP on a text, filling the same "mismatch tally" (i, q, π[q]) that the slides use, plus the running times of both algorithms.

> [!NOTE]
> Slide 2 and the syllabus also list the **Boyer-Moore** algorithm, but no slide in this deck covers it. This lesson does not teach it; ask the instructor whether it is in the final.

## The problem and its vocabulary

[String matching](term:string-matching): the text is an array $T[1..n]$, the pattern an array $P[1..m]$ with $m \le n$, both over a finite **alphabet** $\Sigma$ (for example $\{a, \dots, z\}$ or $\{0, 1\}$).

| idea | meaning |
| --- | --- |
| $\Sigma^*$ | the set of **all** finite strings over $\Sigma$, including the empty string $\varepsilon$ |
| $\lvert x \rvert$ | the length of string $x$ |
| concatenation $xy$ | the characters of $x$ followed by those of $y$; $\lvert xy \rvert = \lvert x \rvert + \lvert y \rvert$ |
| [shift](term:valid-shift) $s$ | $P$ is placed under $T[s+1..s+m]$. It is **valid** if $T[s+1..s+m] = P[1..m]$, otherwise **invalid** |
| [prefix](term:string-prefix-suffix) $w \sqsubset x$ | $x = wy$ for some string $y$: $w$ is the beginning of $x$ |
| suffix $w \sqsupset x$ | $x = yw$ for some string $y$: $w$ is the end of $x$ |

Example: for $x = \texttt{abba}$, $\texttt{ab} \sqsubset x$ and $\texttt{ba} \sqsupset x$; $\varepsilon$ is both a prefix and a suffix of every string.

> [!NOTE]
> Slide 7 writes "Σ* = {A, B, AB, BA}" for Σ = {A, B}. By the definition on slide 3, Σ* is infinite: it holds ε, A, B, AA, AB, BA, BB, AAA and so on. Use the slide 3 definition.

## The naive (brute-force) algorithm

The [naive matcher](term:naive-string-matcher) slides the pattern along the text one position at a time:

```text
NAIVE-STRING-MATCHER(T, P)
  n ← length[T]
  m ← length[P]
  for s ← 0 to n − m
      if P[1..m] = T[s+1..s+m]
          print "Pattern occurs with shift" s
```

It tries $n - m + 1$ shifts and compares up to $m$ characters at each: $O((n - m + 1)\,m)$. It is **not optimal**, because what it learns about the text at one shift is thrown away at the next.

The slides show the problem with $P = \texttt{ababc}$ and $T = \texttt{cabababcd}$: after matching `abab` and failing on the fifth character, the naive algorithm goes **back in the text** and starts again one position later, re-reading characters it has already seen. Can we avoid going back in $T$?

## The idea of KMP

After $q$ characters have matched and the next one fails, those $q$ text characters are exactly $P[1..q]$. So the pattern alone tells us which shifts cannot work, and we can jump straight to the next shift that might.

> [!TIP]
> The [prefix function](term:prefix-function): $\pi[q]$ is the length of the **longest prefix of $P$ that is a proper suffix of $P[1..q]$** ("proper" means shorter than $P[1..q]$ itself). After a mismatch with $q$ characters matched, KMP continues as if $\pi[q]$ characters had matched.

Prefix table for $P = \texttt{abacabab}$:

| q | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P[q] | a | b | a | c | a | b | a | b |
| π[q] | 0 | 0 | 1 | 0 | 1 | 2 | 3 | 2 |

How to read it: for $q = 7$, $P[1..7] = \texttt{abacaba}$; its longest proper suffix that is also a prefix of $P$ is `aba`, so $\pi[7] = 3$. For $q = 8$, `abacabab` ends with `ab`, which is a prefix, but `abab` is not a prefix (P starts with `abac`), so $\pi[8] = 2$.

### COMPUTE-PREFIX-FUNCTION

```text
COMPUTE-PREFIX-FUNCTION(P)
 1  m ← length[P]
 2  π[1] ← 0
 3  k ← 0
 4  for q ← 2 to m
 5      while k > 0 and P[k+1] ≠ P[q]
 6          k ← π[k]          // the prefix P[1..k] is not a suffix of P[1..q]: fall back
 7      if P[k+1] = P[q]
 8          k ← k + 1         // the longest prefix that is a proper suffix grows by one
 9      π[q] ← k
10  return π
```

The `for` loop runs $m$ times, so the running time is $\Theta(m)$.

## KMP-MATCHER

```text
KMP-MATCHER(T, P)
 1  n ← length[T]
 2  m ← length[P]
 3  π ← COMPUTE-PREFIX-FUNCTION(P)
 4  q ← 0                         // number of characters matched
 5  for i ← 1 to n                // scan the text from left to right, never back
 6      while q > 0 and P[q+1] ≠ T[i]
 7          q ← π[q]              // mismatch: fall back in the pattern, not in the text
 8      if P[q+1] = T[i]
 9          q ← q + 1             // the next character matches
10      if q = m                  // all of P matched
11          print "Pattern occurs with shift" i − m
12          q ← π[q]              // keep looking for the next occurrence
```

The `for` loop runs $n$ times, so matching takes $\Theta(n)$; with the prefix function the whole algorithm is $\Theta(m + n)$.

> [!NOTE]
> The slides show this pseudocode twice. The version on slide 20 stops at line 11; the one on slide 23 adds line 12, $q \leftarrow \pi[q]$. Without it, after a full match the next comparison would read $P[m+1]$, which does not exist, and overlapping occurrences would be missed. Use the slide 23 version.

```mermaid KMP-MATCHER for one text character T[i]
flowchart TB
  A["q characters matched,<br/>next text character T[i]"] --> B{"q > 0 and<br/>P[q+1] ≠ T[i]?"}
  B -->|"yes: mismatch"| C["q ← π[q]<br/>(stay at the same i)"]
  C --> B
  B -->|"no"| D{"P[q+1] = T[i]?"}
  D -->|"yes"| E["q ← q + 1"]
  D -->|"no (q = 0)"| G["next i"]
  E --> F{"q = m?"}
  F -->|"yes"| H["report shift i − m,<br/>q ← π[q]"]
  F -->|"no"| G
  H --> G
```

### A worked example

$T = \texttt{abaabacabaab}$ ($n = 12$), $P = \texttt{abaab}$ ($m = 5$), $\pi = [0, 0, 1, 1, 2]$.

```mermaid-steps KMP on T = abaabacabaab with P = abaab: green — matched characters; blue — the character being compared; orange — a mismatch
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 12, "padding": 6}}}%%
flowchart LR
  t1["1<br/>a"] ~~~ t2["2<br/>b"] ~~~ t3["3<br/>a"] ~~~ t4["4<br/>a"] ~~~ t5["5<br/>b"] ~~~ t6["6<br/>a"] ~~~ t7["7<br/>c"] ~~~ t8["8<br/>a"] ~~~ t9["9<br/>b"] ~~~ t10["10<br/>a"] ~~~ t11["11<br/>a"] ~~~ t12["12<br/>b"]
%% step: Start: q = 0. The text index i only moves forward.
%% step: i = 1 … 5: every character matches, q grows to 5 = m. Report shift i − m = 5 − 5 = 0, then q ← π[5] = 2: the last two text characters "ab" are already a match for P[1..2].
  class t1,t2,t3 ghost
  class t4,t5 done
%% step: i = 6: T[6] = a equals P[q+1] = P[3] = a, so q = 3. The text was not read again.
  class t1,t2,t3 ghost
  class t4,t5 done
  class t6 now
%% step: i = 7: T[7] = c ≠ P[4] = a → q ← π[3] = 1; c ≠ P[2] = b → q ← π[1] = 0; c ≠ P[1] = a, so q stays 0. Mismatch tally: (i = 7, q = 3, π = 1) and (i = 7, q = 1, π = 0).
  class t1,t2,t3,t4,t5,t6 ghost
  class t7 hot
%% step: i = 8 … 12: a, b, a, a, b match, q grows to 5 = m. Report shift 12 − 5 = 7. Valid shifts: 0 and 7.
  class t1,t2,t3,t4,t5,t6,t7 ghost
  class t8,t9,t10,t11,t12 path
```

## Comparison

| algorithm | preprocessing | matching | goes back in T? |
| --- | --- | --- | --- |
| naive (brute force) | none | $O((n - m + 1)\,m)$ | yes, after every mismatch |
| KMP | $\Theta(m)$ for π | $\Theta(n)$ | never |

```question q-ca-string-matching-001
```

```question q-ca-string-matching-002
```

```question q-ca-string-matching-005
```

```question q-ca-string-matching-007
```

## Key points

- A shift $s$ is valid when $T[s+1..s+m] = P$; the naive algorithm checks all $n - m + 1$ shifts: $O((n - m + 1)\,m)$.
- $\pi[q]$ = length of the longest prefix of $P$ that is a proper suffix of $P[1..q]$; $\pi[1] = 0$.
- On a mismatch KMP sets $q \leftarrow \pi[q]$ and stays at the same text position; after a full match it reports $i - m$ and sets $q \leftarrow \pi[q]$.
- COMPUTE-PREFIX-FUNCTION is $\Theta(m)$, KMP-MATCHER is $\Theta(n)$.
- Boyer-Moore is named in the syllabus but not covered by the slides.
