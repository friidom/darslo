---
id: ca-linear-sorting-amortized
title: 'Review: bucket sort, radix sort and amortized analysis'
examStatus: unverified
estMinutes: 20
summary:
  en: 'Bucket sort and radix sort run in linear time by restricting the input. Radix sort applies a stable sort digit by digit, starting from the rightmost digit (units, then tens). Amortized analysis bounds the average cost per operation over a worst-case sequence, by the aggregate, accounting or potential method; examples are a doubling array and a stack with PUSH, POP and MULTIPOP(k).'
  ru: 'Блочная и поразрядная сортировки работают за линейное время за счёт ограничений на входные данные. Поразрядная сортировка применяет устойчивую сортировку по цифрам, начиная с младшей (единицы, затем десятки). Амортизационный анализ оценивает среднюю стоимость операции на худшей последовательности методами группировки, бухгалтерского учёта или потенциалов; примеры — удваивающийся массив и стек с PUSH, POP и MULTIPOP(k).'
  uz: 'Chelaklar va razryadli saralash kiruvchi maʼlumotlarga cheklov qoʻyish hisobiga chiziqli vaqtda ishlaydi. Razryadli saralash barqaror saralashni eng oʻngdagi raqamdan boshlab (birliklar, soʻng oʻnliklar) har bir raqam boʻyicha qoʻllaydi. Amortizatsion tahlil eng yomon ketma-ketlikda bitta amalning oʻrtacha narxini yigʻindi, buxgalteriya yoki potensial usuli bilan baholaydi; misollar — ikki baravar kengayadigan massiv va PUSH, POP, MULTIPOP(k) amallariga ega stek.'
terms: [bucket-sort, radix-sort, stable-sort, amortized-analysis]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:fe30fa5dc672429dfa1a600b122ba1c625b32a4476d3a48029828c2773314e28'
    pages: '1-31'
    note: 'Slides 10 — Bucket sort and radix sort'
  - sourceId: 'sha256:ddb7f12ceaba9a8f025b44a245f9073eda5f05d2477f04c76344f5b14422a8b3'
    pages: '1-11'
    note: 'Slides 11 — Amortized analysis'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '212-233'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 8 Sorting in linear time (counting, radix, bucket sort). PDF pages 212-233'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '159-162'
    note: 'Textbook (Alsuwaiyel, Algorithms: Design Techniques and Analysis), section 5.3 Radix sort. PDF pages 159-161'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '472-504'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 17 Amortized analysis (aggregate, accounting, potential). PDF pages 472-504'
  - sourceId: 'sha256:1203e64a5f78d144300d347aaceeb5495cc9a9617a53532f7dd24d6813b97815'
    pages: '61-63'
    note: 'Textbook (Alsuwaiyel), section 1.13 Amortized analysis. PDF pages 61-63'
resources:
  - { title: "Linear Time Sorting:  Counting Sort, Radix Sort, and Bucket Sort", url: "https://www.youtube.com/watch?v=pJ1IQD5rv4o", kind: "video", author: "Algorithms with Attitude" }
  - { title: "5. Amortization: Amortized Analysis", url: "https://www.youtube.com/watch?v=3MpzavN3Mco", kind: "video", author: "MIT OpenCourseWare" }
  - { title: "VisuAlgo: sorting algorithms (incl. counting and radix sort)", url: "https://visualgo.net/en/sorting", kind: "interactive", author: "VisuAlgo" }
---

> [!NOTE]
> Midterm material (week 5). The final's scope has not been announced; this is a short review. Amortized analysis comes back in splay trees (week 9).

## Sorting in linear time

Comparison sorts need $\Omega(n \log n)$ in general. Bucket and radix sort are $O(n)$ only because they **restrict the input** (keys in a known small range).

- **[Bucket sort](term:bucket-sort):** keys in $0..m-1$; $m$ buckets; drop each element into bucket $s[i]$, then read the buckets in order. Time $O(m + n)$. For uniformly distributed reals in $[0, 1)$: bucket by the first digit, sort each small bucket.
- **[Radix sort](term:radix-sort):** bucket-sort repeatedly by one digit, **starting from the rightmost**; 10 buckets reused for every pass. With $p$ digits: $O(p \cdot n)$, i.e. $O(n)$ for fixed $p$. It also sorts words (pad short words with blanks).
- Each pass must be a **[stable sort](term:stable-sort)**: ties keep their previous relative order, otherwise the earlier passes are undone.

> [!TIP]
> Slide example: 12 58 37 64 52 36 99 63 18 9 20 88 47.
> After pass 1 (units digit): 20 12 52 63 64 36 37 47 58 18 88 99 9. (The slide prints 9 before 99; a stable pass keeps input order, where 99 comes first. Pass 2 sorts them either way.)
> After pass 2 (tens digit): 9 12 18 20 36 37 47 52 58 63 64 88 99.

```mermaid-steps Radix sort step by step on the slide example: two stable passes through 10 buckets — units first, then tens
flowchart TB
  inp["12 58 37 64 52 36 99 63 18 9 20 88 47"]
  o1["20 12 52 63 64 36 37 47 58 18 88 99 9"]
  o2(["9 12 18 20 36 37 47 52 58 63 64 88 99"])
  subgraph B1["Pass 1 · buckets by the units digit"]
    direction LR
    u0["0<br/>20"]
    u1["1<br/>—"]
    u2["2<br/>12<br/>52"]
    u3["3<br/>63"]
    u4["4<br/>64"]
    u5["5<br/>—"]
    u6["6<br/>36"]
    u7["7<br/>37<br/>47"]
    u8["8<br/>58<br/>18<br/>88"]
    u9["9<br/>99<br/>9"]
    u0 ~~~ u1 ~~~ u2 ~~~ u3 ~~~ u4 ~~~ u5 ~~~ u6 ~~~ u7 ~~~ u8 ~~~ u9
  end
  subgraph B2["Pass 2 · buckets by the tens digit"]
    direction LR
    t0["0<br/>9"]
    t1["1<br/>12<br/>18"]
    t2["2<br/>20"]
    t3["3<br/>36<br/>37"]
    t4["4<br/>47"]
    t5["5<br/>52<br/>58"]
    t6["6<br/>63<br/>64"]
    t7["7<br/>—"]
    t8["8<br/>88"]
    t9["9<br/>99"]
    t0 ~~~ t1 ~~~ t2 ~~~ t3 ~~~ t4 ~~~ t5 ~~~ t6 ~~~ t7 ~~~ t8 ~~~ t9
  end
  inp e0@--> B1
  B1 e1@--> o1
  o1 e2@--> B2
  B2 e3@--> o2
%% step: The input from the slide. All keys have at most two digits, so radix sort needs p = 2 passes.
  class u0,u1,u2,u3,u4,u5,u6,u7,u8,u9,t0,t1,t2,t3,t4,t5,t6,t7,t8,t9,o1,o2,e0,e1,e2,e3 ghost
%% step: Pass 1: drop every number, in input order, into the bucket of its **units** digit (rightmost digit first).
  class u0,u1,u2,u3,u4,u5,u6,u7,u8,u9 open
  class e0 hot
  class t0,t1,t2,t3,t4,t5,t6,t7,t8,t9,o1,o2,e1,e2,e3 ghost
%% step: Read the buckets 0 → 9: 20 12 52 63 64 36 37 47 58 18 88 99 9. The pass is stable — inside a bucket the input order is kept (99 before 9).
  class u0,u1,u2,u3,u4,u5,u6,u7,u8,u9 done
  class o1 now
  class e1 hot
  class t0,t1,t2,t3,t4,t5,t6,t7,t8,t9,o2,e2,e3 ghost
%% step: Pass 2: the same ten buckets, now by the **tens** digit (9 has tens digit 0).
  class u0,u1,u2,u3,u4,u5,u6,u7,u8,u9,o1 done
  class t0,t1,t2,t3,t4,t5,t6,t7,t8,t9 open
  class e2 hot
  class o2,e3 ghost
%% step: Read the buckets again: 9 12 18 20 36 37 47 52 58 63 64 88 99 — sorted. p passes over n keys: O(p · n), i.e. O(n) for a fixed number of digits.
  class u0,u1,u2,u3,u4,u5,u6,u7,u8,u9,t0,t1,t2,t3,t4,t5,t6,t7,t8,t9,o1 done
  class o2 now
  class e3 hot
```

```question q-ca-linear-sorting-amortized-001
```

## [Amortized analysis](term:amortized-analysis)

The average cost per operation over a **worst-case sequence** of operations. Unlike average-case analysis, no probability is involved. Methods: **aggregate** ($T(n)/n$), **accounting** (charge cheap operations extra credit), **potential**. The amortized costs must cover the actual cost: $\sum \text{amortized} \ge \sum \text{actual}$.

Examples from the slides:

- **Doubling an array:** most inserts cost $O(1)$; when full, copy into a $2\times$ array. The rare expensive copy is spread over the many cheap inserts → $O(1)$ amortized.
- **Stack with PUSH, POP, MULTIPOP(k):** actual costs 1, 1, $\min(s, k)$. Charge PUSH 2 and the others 0: $n$ operations cost at most $2n$, so $O(1)$ per operation.

```mermaid Doubling array (illustrative: initial capacity 1, copying costs the number of elements). Bars — cost of each insert, line — average cost: it stays flat, i.e. O(1) amortized
xychart-beta
  x-axis "insert number" [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
  y-axis "cost" 0 --> 10
  bar [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1]
  line [1, 1.5, 2, 1.75, 2.4, 2.17, 2, 1.88, 2.67, 2.5, 2.36, 2.25, 2.15, 2.07, 2, 1.94]
```

```question q-ca-linear-sorting-amortized-003
```
