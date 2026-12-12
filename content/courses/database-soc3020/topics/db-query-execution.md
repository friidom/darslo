---
id: db-query-execution
title: 'Query execution: processing models, access methods, parallelism'
examStatus: confirmed
estMinutes: 30
summary:
  en: 'Processing models: the iterator model returns one tuple per Next() call, the vectorized model a batch, and the materialization model everything at once. Pull is the usual direction; push allows operator fusion. Access methods: zone maps skip pages without losing results, and multi-index scans intersect or union sets of record IDs. Updates must track modified record IDs to avoid the Halloween problem. Parallel plans use exchange operators: Gather, Distribute and Repartition.'
  ru: 'Модели обработки: итераторная модель возвращает один кортеж за вызов Next(), векторизованная — пакет, модель материализации — всё сразу. Обычное направление — pull; push позволяет сливать операторы. Методы доступа: zone maps пропускают страницы без потери результатов, а сканирование по нескольким индексам пересекает или объединяет множества идентификаторов записей. При обновлениях нужно отслеживать изменённые идентификаторы записей, чтобы избежать «проблемы Хэллоуина». Параллельные планы используют операторы обмена: Gather, Distribute и Repartition.'
  uz: 'Qayta ishlash modellari: iterator modeli har bir Next() chaqiruvida bitta kortej, vektorlashgan model paket, materializatsiya modeli esa hammasini birdaniga qaytaradi. Odatiy yoʻnalish — pull; push operatorlarni birlashtirishga imkon beradi. Kirish usullari: zone maps natijani yoʻqotmasdan sahifalarni oʻtkazib yuboradi, bir nechta indeks boʻyicha skanerlash esa yozuv identifikatorlari toʻplamlarini kesishtiradi yoki birlashtiradi. Yangilashda «Halloween muammosi»dan qochish uchun oʻzgartirilgan yozuv identifikatorlarini kuzatish kerak. Parallel rejalar almashinuv operatorlaridan foydalanadi: Gather, Distribute va Repartition.'
terms: [pipeline-breaker, iterator-model, vectorized-model, zone-map, halloween-problem, exchange-operator]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:4fba93eb338905b77c38ef4b06065dbdf7e77202d2f83d8bb2c2aac7a46bf2a2'
    pages: '1-204'
    note: 'Lecture 10: Query Execution I (pp. 1–130) and Parallel Query Execution (pp. 131–203)'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus: final emphasises query execution (weeks 8–14)'
resources:
  - { title: "#13 - Query Execution Part 1 (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=HNtlew7mCc4", kind: "video", author: "CMU Database Group" }
  - { title: "#14 - Query Execution Part 2 ✸ ClickHouse Database Talk (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=Vy2t_wZx4Is", kind: "video", author: "CMU Database Group" }
---

## Why it matters for the exam

The syllabus names **query execution** as a final-exam emphasis. Expect "compare the processing models", "what is the Halloween problem", and "which parallelism / exchange operator is used here" questions.

## Query plans and pipelines

A query plan is a DAG of operators; data flows from the leaves up to the root.

- A **pipeline** is a sequence of operators where tuples flow continuously without intermediate storage.
- A [pipeline breaker](term:pipeline-breaker) cannot finish until its children have emitted all their tuples: the **build side of a join**, subqueries, `ORDER BY`.

```mermaid-steps Step by step: a hash join in the plan — the build side is a pipeline breaker, so the plan splits into two pipelines (data flows bottom-up)
flowchart BT
  subgraph P1["Pipeline 1"]
    sr["Scan R"]
    build["Hash join: build"]
  end
  subgraph P2["Pipeline 2"]
    ss["Scan S"]
    probe["Hash join: probe"]
    proj["Projection"]
    out(["Result"])
  end
  sr e0@--> build
  ss e1@--> probe
  probe e2@--> proj
  proj e3@--> out
  build e4@-. "probe starts only after the build is done" .-> probe
%% step: A query plan is a DAG of operators: here a hash join of R and S with a projection on top. Data flows from the leaves up to the root.
%% step: Pipeline 1: Scan R hands its tuples one by one to the build side of the hash join, which inserts them into the hash table.
  class sr done
  class build now
  class e0 hot
  class ss,probe,proj,out dim
%% step: The build side is a **pipeline breaker**: it cannot finish until Scan R has emitted all its tuples, so the probe cannot start before that.
  class sr,build done
  class e4 hot
  class ss,probe,proj,out dim
%% step: Pipeline 2: tuples of S flow continuously through probe → projection → result, without intermediate storage.
  class sr,build done
  class ss,probe,proj,out open
  class e1,e2,e3 hot
%% step: So the plan falls apart into two pipelines, and the pipeline breaker is the boundary between them.
  class sr,build,ss,probe,proj,out done
```

## Processing models

A processing model defines how the DBMS invokes operators (control flow) and how operators pass results (data flow).

| Model | How it works | Best for | Usage |
|---|---|---|---|
| [Iterator](term:iterator-model) (Volcano / pipeline) | Every operator has `Open()`, `Next()`, `Close()`; `Next()` returns **one tuple** or EOF | General; easy to implement, output control (`LIMIT`) | Most common |
| Materialization | Operator processes all input at once and emits **all output at once**; hints like `LIMIT` can be pushed down | OLTP (few tuples, fewer function calls) | Rare |
| [Vectorized / batch](term:vectorized-model) | Like iterator, but `Next()` returns a **batch** of tuples | OLAP (fewer invocations, tight loops, SIMD-friendly) | Common |

```question q-db-query-execution-001
```

### Plan processing direction

- **Top-to-bottom (pull)** — start at the root and pull from children. Easy `LIMIT` control, but parent blocks on child, virtual-call and branching overhead on every `Next()`. *Most common.*
- **Bottom-to-top (push)** — leaves push data to parents; operators can be fused in one loop, better cache/register use, but less control over intermediate sizes and hard for some operators (sort-merge join). *Rare.*

## Access methods

How the DBMS reads a table (not part of relational algebra):

1. **Sequential scan** — for each page, fetch from the buffer pool and check every tuple. Optimizations include prefetching, scan sharing, late materialization, data skipping, and more.
   - **Data skipping**: approximate queries on samples (lossy), or [zone maps](term:zone-map) (lossless) — per-page precomputed aggregates (min, max, avg…) checked before reading the page.
2. **Index scan** — choose one index; the choice depends on the attributes the index contains and the query references, value domains, predicate composition, and key uniqueness.
3. **Multi-index scan** — compute record-ID sets from several indexes, combine them (intersection for `AND`, union for `OR`) using bitmaps or hash tables, then fetch records and apply remaining predicates (PostgreSQL Bitmap Scan, MySQL Index Merge).

```question q-db-query-execution-004
```

## Modification queries

`INSERT`, `UPDATE`, `DELETE` modify the target table **and its indexes**. Constraint checks may run immediately or be deferred.

> [!CAUTION]
> **[Halloween problem](term:halloween-problem)**: an update changes the physical location of a tuple, so the scan meets the same tuple again and updates it twice (found by IBM System R researchers on Halloween 1976). Possible on clustered tables or index scans. **Fix: track the record IDs already modified by the query.**

```question q-db-query-execution-002
```

## Expression evaluation

A `WHERE` clause is an expression tree (comparisons, AND/OR, arithmetic, constants, attribute references, functions). Walking the tree per tuple is slow; better to evaluate directly, vectorize, or JIT-compile. Optimizations:

- **Constant folding** — compute a constant sub-expression once.
- **Common sub-expression elimination** — compute a repeated sub-expression once and reuse it.

## Parallel query execution

**Parallel vs distributed:** parallel nodes are close with fast, reliable interconnect; distributed nodes are far apart and communication costs cannot be ignored.

**Process models** (how workers are organised):

- Process per worker — OS processes + shared memory; a crash does not kill everything (Postgres, DB2, Oracle).
- **Thread per worker** — one process, many threads; the DBMS schedules itself. *Most common* (almost every DBMS from the last 20 years).
- Embedded — DBMS runs inside the application's address space (SQLite, RocksDB, DuckDB).

**Execution parallelism:**

- **Inter-query** — different queries run at the same time (easy if read-only).
- **Intra-query** — one query's operators run in parallel:
  - *Intra-operator (horizontal)* — same operator on different data subsets. *Most common.*
  - *Inter-operator (vertical, pipelined)* — different operators run concurrently, streaming to each other.
  - *Bushy* — a mix of both.

An [exchange operator](term:exchange-operator) moves data between parallel parts of the plan:

| Type | Inputs → outputs |
|---|---|
| Gather | many → one |
| Distribute | one → many |
| Repartition | many → many (shuffle) |

```mermaid Three kinds of exchange operator
flowchart TB
  subgraph G["Gather · many → one"]
    direction LR
    g1[Worker 1] --> gx{{Exchange}}
    g2[Worker 2] --> gx
    g3[Worker 3] --> gx
    gx --> go[One output]
  end
  subgraph D["Distribute · one → many"]
    direction LR
    di[One input] --> dx{{Exchange}}
    dx --> d1[Worker 1]
    dx --> d2[Worker 2]
    dx --> d3[Worker 3]
  end
  subgraph RP["Repartition · many → many"]
    direction LR
    r1[Worker 1] --> rx{{Exchange}}
    r2[Worker 2] --> rx
    rx --> ra[Worker A]
    rx --> rb[Worker B]
    rx --> rc[Worker C]
  end
```

```question q-db-query-execution-005
```

**I/O parallelism**: more threads do not help if the disk is the bottleneck. Split data across devices (RAID or software erasure codes), place databases on separate disks, or **partition** tables into disjoint physical segments (transparent to the application).

## Key points

- Iterator = 1 tuple per `Next()`; vectorized = a batch per `Next()`; materialization = everything at once.
- Pull is the common direction; push allows operator fusion.
- Zone maps skip pages losslessly; multi-index scans intersect/union record-ID sets.
- Halloween problem → track modified record IDs.
- Gather / Distribute / Repartition exchange operators.
