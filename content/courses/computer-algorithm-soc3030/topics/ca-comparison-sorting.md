---
id: ca-comparison-sorting
title: 'Review: insertion sort, quicksort, merge sort, heapsort'
examStatus: unverified
estMinutes: 25
summary:
  en: 'A review of comparison sorts. Insertion sort is simple but Θ(n²) in the worst case. Quicksort partitions around a pivot: Θ(n log n) on average, Θ(n²) in the worst case. Merge sort divides, sorts the halves and merges them in Θ(n log n). Heapsort builds a max-heap and repeatedly extracts the maximum, also in Θ(n log n). Quicksort and merge sort are examples of divide and conquer.'
  ru: 'Повторение сортировок сравнением. Сортировка вставками проста, но в худшем случае Θ(n²). Быстрая сортировка разбивает массив вокруг опорного элемента: в среднем Θ(n log n), в худшем Θ(n²). Сортировка слиянием делит массив, сортирует половины и сливает их за Θ(n log n). Пирамидальная сортировка строит max-кучу и многократно извлекает максимум, тоже за Θ(n log n). Быстрая сортировка и слияние — примеры подхода «разделяй и властвуй».'
  uz: 'Taqqoslash orqali saralashlarni takrorlash. Qoʻyish orqali saralash oddiy, lekin eng yomon holatda Θ(n²). Tez saralash massivni tayanch element atrofida boʻladi: oʻrtacha Θ(n log n), eng yomon holatda Θ(n²). Birlashtirib saralash massivni boʻladi, yarmlarini saralaydi va Θ(n log n) da birlashtiradi. Uyum boʻyicha saralash max-uyum quradi va maksimumni qayta-qayta oladi, bu ham Θ(n log n). Tez saralash va birlashtirib saralash — «boʻlib tashla va hukmronlik qil» usuliga misollar.'
terms: [divide-and-conquer, quicksort, merge-sort, heapsort]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:542e420a9c1602a9210bc97c1f1070673ef5e698bf92efb96fd119e8e59e47a9'
    pages: '1-10'
    note: 'Slides 06 — Insertion sort'
  - sourceId: 'sha256:3f5dba715262655e5d9bd9c204be3d6c8937e62a707ad3af31db0029d97318d7'
    pages: '1-22'
    note: 'Slides 07 — Quicksort analysis'
  - sourceId: 'sha256:f9a38dc657c05413412552aac76f69f0b7419d44bd5c5a26d57c01527dcc0565'
    pages: '1-20'
    note: 'Slides 08 — Merge sort analysis'
  - sourceId: 'sha256:bd319e162faf022b7cf6c03bda07ea67e5f636d7324020d094d48caeede4ab55'
    pages: '1-24'
    note: 'Slides 09 — Heap and heapsort'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '40-43'
    note: 'Textbook (CLRS, 3rd ed.), section 2.1 Insertion sort. PDF pages 40-43'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '50-59'
    note: 'Textbook (CLRS, 3rd ed.), section 2.3 Designing algorithms (merge sort). PDF pages 50-59'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '172-190'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 6 Heapsort. PDF pages 172-190'
  - sourceId: 'sha256:bb1b7bbb20b70d898076fe14dc221f58eb2809873a3b28bacdb09107617ed35d'
    pages: '191-211'
    note: 'Textbook (CLRS, 3rd ed.), Chapter 7 Quicksort. PDF pages 191-211'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '119-121'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 2.4.2 Heapsort. PDF pages 119-121'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '165-173'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 3.4 Merge sort. PDF pages 165-173'
  - sourceId: 'sha256:1074f5a12b4bff80f02428e29f011425cebee49f2dbef582ff297c31fa82c3b6'
    pages: '174-184'
    note: 'Textbook (Horowitz, Sahni, Rajasekaran), section 3.5 Quicksort. PDF pages 174-184'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '44-46'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), section 1.4 Mergesort. PDF pages 44-46'
  - sourceId: 'sha256:00295b82ff725c52a71351a0bb1ee1bdb1584e594a62395d3fb382aefd0f4d42'
    pages: '47-48'
    note: 'Textbook (Erickson, Algorithms, 2019; CC BY 4.0), section 1.5 Quicksort. PDF pages 47-48'
resources:
  - { title: "2.7.2.  Merge Sort Algorithm", url: "https://www.youtube.com/watch?v=mB5HXBb_HY8", kind: "video", author: "Abdul Bari" }
  - { title: "2.6.3 Heap - Heap Sort - Heapify - Priority Queues", url: "https://www.youtube.com/watch?v=HqPJF2L5h9U", kind: "video", author: "Abdul Bari" }
  - { title: "VisuAlgo: sorting algorithms step by step", url: "https://visualgo.net/en/sorting", kind: "interactive", author: "VisuAlgo" }
---

> [!NOTE]
> Midterm material (weeks 3–4). The final's scope has not been announced; this is a short review.

| Algorithm | Best | Average | Worst | Extra space |
|---|---|---|---|---|
| Insertion sort | $\Omega(n)$ (already sorted) | $O(n^2)$ | $O(n^2)$ (reversed) | $O(1)$ |
| [Quicksort](term:quicksort) | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $\Theta(n^2)$ | $O(\log n)$ balanced, $O(n)$ unbalanced |
| [Merge sort](term:merge-sort) | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $O(n)$ |
| [Heapsort](term:heapsort) | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(1)$ |

## [Divide and conquer](term:divide-and-conquer)

Divide the problem into smaller instances of the same problem, solve them recursively, combine.

- **Quicksort:** `PARTITION` around the pivot $x = A[r]$, then sort both sides. Unbalanced split ($n-1$ and $0$): $T(n) = T(n-1) + \Theta(n) = \Theta(n^2)$ — e.g. already sorted input with the last element as pivot. Balanced or any constant-ratio split: $\Theta(n \log n)$. Randomized pivot and median-of-3 make the worst case unlikely; a median found in $O(n)$ as pivot guarantees $\Theta(n \log n)$.
- **Merge sort:** split at $q = \lfloor (p+r)/2 \rfloor$, sort halves, `MERGE` in $O(n)$: $T(n) = 2T(n/2) + O(n) = \Theta(n \log n)$.

```mermaid-steps Merge sort step by step on an illustrative array: top-down halving, then bottom-up merging of sorted halves
flowchart TD
  a["5 2 4 7 1 3 2 6"]
  b1["5 2 4 7"]
  b2["1 3 2 6"]
  c1["5 | 2"]
  c2["4 | 7"]
  c3["1 | 3"]
  c4["2 | 6"]
  m1["2 5"]
  m2["4 7"]
  m3["1 3"]
  m4["2 6"]
  n1["2 4 5 7"]
  n2["1 2 3 6"]
  z(["1 2 2 3 4 5 6 7"])
  a e0@--> b1
  a e1@--> b2
  b1 e2@--> c1
  b1 e3@--> c2
  b2 e4@--> c3
  b2 e5@--> c4
  c1 e6@--> m1
  c2 e7@--> m2
  c3 e8@--> m3
  c4 e9@--> m4
  m1 e10@--> n1
  m2 e11@--> n1
  m3 e12@--> n2
  m4 e13@--> n2
  n1 e14@--> z
  n2 e15@--> z
  classDef merge fill:#eaf6f2,stroke:#237b69,color:#173b70
  class m1,m2,m3,m4,n1,n2,z merge
%% step: A conditional array of 8 numbers.
  class a now
  class b1,b2,e0,e1,c1,c2,c3,c4,e2,e3,e4,e5,m1,m2,m3,m4,e6,e7,e8,e9,n1,n2,e10,e11,e12,e13,z,e14,e15 ghost
%% step: Divide: split at q = ⌊(p + r)/2⌋ into two halves.
  class b1,b2 now
  class e0,e1 hot
  class c1,c2,c3,c4,e2,e3,e4,e5,m1,m2,m3,m4,e6,e7,e8,e9,n1,n2,e10,e11,e12,e13,z,e14,e15 ghost
%% step: Split again, down to pieces of one element — a single element is already sorted.
  class c1,c2,c3,c4 now
  class e2,e3,e4,e5 hot
  class m1,m2,m3,m4,e6,e7,e8,e9,n1,n2,e10,e11,e12,e13,z,e14,e15 ghost
%% step: Combine: MERGE neighbouring pieces into sorted pairs.
  class m1,m2,m3,m4 now
  class e6,e7,e8,e9 hot
  class n1,n2,e10,e11,e12,e13,z,e14,e15 ghost
%% step: MERGE the sorted pairs into sorted halves of four. Merging two sorted lists takes linear time.
  class n1,n2 now
  class e10,e11,e12,e13 hot
  class z,e14,e15 ghost
%% step: The last MERGE gives the sorted array. log₂ 8 = 3 levels of merging, each O(n) in total → T(n) = 2T(n/2) + O(n) = **Θ(n log n)**.
  class z now
  class e14,e15 hot
```

```question q-ca-comparison-sorting-001
```

## Heaps and heapsort

A max-heap is a complete binary tree where every parent ≥ its children; stored in an array with children $2i$ and $2i+1$; height $\Theta(\log n)$.

- `MAX-HEAPIFY(A, i)`: swap $A[i]$ with its largest child and recurse — $O(\log n)$.
- `BUILD-MAX-HEAP`: call `MAX-HEAPIFY` for $i = \lfloor n/2 \rfloor$ down to 1 — $O(n)$ in total (most nodes are low in the tree).
- `HEAP-SORT`: build the heap, then $n-1$ times swap the root with the last element, shrink the heap and heapify — $O(n \log n)$.

```mermaid Illustrative max-heap and its array [16, 14, 10, 8, 7, 9, 3]: children of node i are at 2i and 2i+1, parent ≥ children
flowchart TD
  r["16 · i = 1"] --> a["14 · i = 2"] & b["10 · i = 3"]
  a --> c["8 · i = 4"] & d["7 · i = 5"]
  b --> e["9 · i = 6"] & f["3 · i = 7"]
```

```question q-ca-comparison-sorting-003
```

> [!TIP]
> [Lab: sorting sandbox](/lab?tool=algo&algo=sort): enter your own array and step through insertion sort, quicksort (Lomuto PARTITION, pivot A[r]), merge sort and heapsort one operation at a time.
