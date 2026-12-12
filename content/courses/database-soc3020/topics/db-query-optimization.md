---
id: db-query-optimization
title: 'Query planning and optimization'
examStatus: confirmed
estMinutes: 30
summary:
  en: 'A query goes from SQL to a logical plan and then to a physical plan; sub-queries are flattened first. Rule-based rewrites such as predicate pushdown need no data, while cost-based search needs statistics. System R uses bottom-up dynamic programming over left-deep join trees; Cascades searches top-down with enforcers. Selectivity estimates assume uniformity, independence and inclusion, so correlated columns make them wrong.'
  ru: 'Запрос проходит путь от SQL к логическому плану, а затем к физическому; подзапросы сначала «уплощаются». Правила переписывания, например проталкивание предикатов, не требуют данных, а поиск по стоимости требует статистики. System R использует восходящее динамическое программирование по левосторонним деревьям соединений; Cascades ищет сверху вниз с операторами-enforcer. Оценки селективности предполагают равномерность, независимость и включение, поэтому коррелированные столбцы делают их неверными.'
  uz: 'Soʻrov SQL dan mantiqiy rejaga, soʻng fizik rejaga oʻtadi; ichki soʻrovlar avval tekislanadi. Predikatlarni pastga surish kabi qoidaga asoslangan qayta yozishlar maʼlumot talab qilmaydi, narxga asoslangan qidiruv esa statistikani talab qiladi. System R chapga chuqur birlashtirish daraxtlari ustida pastdan yuqoriga dinamik dasturlashdan foydalanadi; Cascades enforcer operatorlari bilan yuqoridan pastga qidiradi. Selektivlik baholari bir xillik, mustaqillik va qamrab olinish farazlariga tayanadi, shuning uchun oʻzaro bogʻliq ustunlar ularni notoʻgʻri qiladi.'
terms: [predicate-pushdown, left-deep-join-tree, selectivity, equi-depth-histogram]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:10bafad977e218df6c6e0d04661e3a41bd0f93023170161702fbfeab4a4edb03'
    pages: '1-162'
    note: 'Lecture 11: Query Planning and Optimization'
  - sourceId: 'sha256:7de0970ad40d3336265a67dceac8d988f29ff0ad74d6191fc303f35eaa8d4d05'
    pages: '1'
    note: 'Syllabus: final emphasises optimization (weeks 8–14)'
resources:
  - { title: "#15 - Query Planning & Optimization (CMU Intro to Database Systems)", url: "https://www.youtube.com/watch?v=X8EHO8VLeG0", kind: "video", author: "CMU Database Group" }
  - { title: "Query optimization", url: "https://en.wikipedia.org/wiki/Query_optimization", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Optimization is one of the named final-exam emphases. Know the difference between rule-based and cost-based optimization, how System R picks a join order, and how selectivity is estimated (and why the estimate goes wrong).

## From SQL to a plan

- A **logical plan** is relational algebra (what to compute). A **physical plan** picks a concrete algorithm and access path for each operator (how). The mapping is not always 1:1.
- Finding the best plan is **NP-hard**, so optimizers search only a subset of the plans.

```mermaid The path of a query through the optimizer
flowchart LR
  sql["SQL query"] --> rw["Rewrite<br/>rules, heuristics"] --> lp["Logical plan<br/>what to compute"] --> cb["Cost-based search<br/>statistics + cost model"] --> pp(["Physical plan<br/>algorithms, access paths"])
```

Two families of techniques:

1. **Heuristics / rules** — rewrite the query to remove obvious inefficiencies. They may look at the catalog but never at the data, and cannot compare plans by cost.
2. **Cost-based search** — enumerate equivalent plans, estimate each one's cost with a model, keep the cheapest.

## Rule-based (logical) rewrites

- [Predicate pushdown](term:predicate-pushdown) — apply selections as early as possible (below joins).
- **Replace Cartesian product** — a product followed by a join predicate becomes a join.
- **Projection pushdown** — drop unneeded columns early.
- **Expression rewriting** — remove impossible/unnecessary predicates (`WHERE 1 = 0` → `FALSE`) and merge predicates (`val BETWEEN 1 AND 100 OR val BETWEEN 50 AND 150` → `val BETWEEN 1 AND 150`).

```mermaid-steps Predicate pushdown step by step on the sailors/reserves example: the filter moves below the join, so fewer rows reach the join
flowchart BT
  s[(Sailors)]
  r[(Reserves)]
  fl["σ R.day = …"]
  j["⋈ S.sid = R.sid"]
  ft["σ R.day = …"]
  p["π"]
  s e0@--> j
  r e1@--> j
  r e2@--> fl
  fl e3@--> j
  j e4@--> ft
  ft e5@--> p
  j e6@--> p
%% step: The logical plan as written: join Sailors with Reserves, then filter by R.day, then project.
  class fl,e2,e3,e6 ghost
%% step: Every row of Reserves goes into the join — even the rows the filter throws away right after it.
  class j now
  class e0,e1 hot
  class fl,e2,e3,e6 ghost
%% step: Predicate pushdown: the filter needs only Reserves columns, so it is applied as early as possible — **below the join**.
  class fl now
  class ft,e4,e5 dim
  class e2,e3 hot
  class e1,e6 ghost
%% step: Now only the Reserves rows of that day reach the join: fewer rows are joined. This is a rule — it needs no data and no cost estimate.
  class ft,e1,e4,e5 ghost
  class fl,j,p done
  class e2,e3,e6 path
```

## Cost-based search

**Single relation:** pick the best access method (sequential scan, binary search on a clustered index, index scan) and order the predicates; simple heuristics are usually enough.

**Multiple relations:**

| Approach | Idea | Examples |
|---|---|---|
| Bottom-up (generative) | static rules first, then **dynamic programming** builds the best join order from smaller pieces | IBM System R, DB2, MySQL, Postgres |
| Top-down (transformation) | start from the desired result; branch-and-bound search applies rules (logical→logical, logical→physical); "enforcer" rules require properties such as sort order | Volcano, Cascades, MSSQL, CockroachDB |

**System R optimizer** steps:

1. Choose the best access path for each table (e.g. sequential scan, index look-up on `ALBUM.NAME`).
2. Enumerate all join orderings.
3. Pick the ordering with the lowest estimated cost, building a [left-deep join tree](term:left-deep-join-tree).

```mermaid Left-deep join tree: the right input of every join is a base table; System R enumerates only such trees
flowchart BT
  A[(A)] --> j1["⋈"]
  B[(B)] --> j1
  j1 --> j2["⋈"]
  C[(C)] --> j2
  j2 --> j3["⋈"]
  D[(D)] --> j3
```

```question q-db-query-optimization-003
```

## Nested sub-queries

The DBMS treats a sub-query in `WHERE` like a function that returns a value or set. Two approaches:

1. **Rewrite** — de-correlate / flatten into a join. Example: `WHERE EXISTS (SELECT * FROM reserves R WHERE S.sid = R.sid AND R.day = …)` becomes `FROM sailors S, reserves R WHERE S.sid = R.sid AND R.day = …`.
2. **Decompose** — run the inner block separately, store its result in a temporary table, then optimize the outer block (e.g. compute `SELECT MAX(rating) FROM sailors` once).

## Cost models

- **Physical costs** — CPU cycles, I/O, cache misses, memory, network; depend heavily on hardware.
- **Logical costs** — estimated output size per operator, independent of the algorithm.
- Postgres mixes CPU and I/O costs with "magic" constants: by default processing a tuple in memory is 400× faster than reading it from disk, and sequential I/O is 4× faster than random I/O.
- Statistics live in the catalog and are refreshed by commands such as `ANALYZE` (Postgres/SQLite), `ANALYZE TABLE` (Oracle/MySQL), `UPDATE STATISTICS` (SQL Server), `RUNSTATS` (DB2).

### Selectivity

The [selectivity](term:selectivity) of a predicate is the fraction of tuples that satisfy it. For equality: $\text{sel}(A = c) = \dfrac{\#\text{occurrences of } c}{|R|}$ (lecture example: $\text{sel}(age = 9) = 4/45$).

Estimates rely on three assumptions:

1. **Uniform data** — values (except heavy hitters) are equally frequent.
2. **Independent predicates** — $\text{sel}(P_1 \wedge P_2) = \text{sel}(P_1)\cdot\text{sel}(P_2)$.
3. **Inclusion principle** — every join key in the inner table also exists in the outer table.

> [!CAUTION]
> Correlated attributes break assumption 2. With 10 makes and 100 models, `make = 'Honda' AND model = 'Accord'` is estimated as $1/10 \times 1/100 = 0.001$, but only Honda makes Accords, so the real selectivity is $1/100 = 0.01$ — **10× more rows than estimated**.

```mermaid make = 'Honda' AND model = 'Accord': estimate under the independence assumption vs reality — 10× fewer rows
xychart-beta
  x-axis ["Estimate: 1/10 × 1/100", "Reality: 1/100"]
  y-axis "selectivity" 0 --> 0.012
  bar [0.001, 0.01]
```

```question q-db-query-optimization-001
```

### Statistics structures

- **Histograms** — counts per value or range.
  - *Equi-width*: every bucket covers the same number of values.
  - [Equi-depth](term:equi-depth-histogram): bucket widths vary so each bucket holds roughly the same number of occurrences.
- **Sketches** — probabilistic approximations: Count-Min Sketch (frequency of an element), HyperLogLog (number of distinct elements).
- **Sampling** — keep a small sample of each table and evaluate predicates on it; refresh when the table changes significantly.

```question q-db-query-optimization-004
```

> [!TIP]
> [Lab: SQL sandbox](/lab?tool=sql): run queries on a small sailors / boats / reserves database in the browser. `EXPLAIN QUERY PLAN` shows the plan that SQLite chooses; it is SQLites own optimizer, so it will not match the lectures cost model one to one.

## Key points

- SQL → logical plan → physical plan; flatten sub-queries first.
- Rules (pushdowns, rewrites) need no data; cost-based search needs statistics.
- System R: bottom-up dynamic programming over left-deep trees. Cascades: top-down with enforcers.
- Selectivity estimates assume uniformity, independence and inclusion; correlation makes them wrong.
