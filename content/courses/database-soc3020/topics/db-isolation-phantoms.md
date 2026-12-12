---
id: db-isolation-phantoms
title: 'Phantom reads, index locks and the four isolation levels'
examStatus: unverified
estMinutes: 25
summary:
  en: 'Conflict serializability on individual items guarantees serializability only when the set of objects is fixed. A phantom read happens when a transaction scans a range twice and another transaction inserts or deletes a matching tuple in between. Three remedies: re-execute the scans at commit (rare), predicate locks on the WHERE clause (very rare, hard to implement), and index locks on keys and gaps (common: key-value, gap and key-range locks). Isolation levels trade concurrency for anomalies: SERIALIZABLE allows none; REPEATABLE READS allows phantoms; READ COMMITTED also allows unrepeatable reads and lost updates; READ UNCOMMITTED allows dirty reads too.'
  ru: 'Конфликтная сериализуемость отдельных объектов гарантирует сериализуемость только тогда, когда набор объектов фиксирован. Фантомное чтение возникает, когда транзакция дважды сканирует диапазон, а другая транзакция вставляет или удаляет подходящий кортеж между сканированиями. Три способа решения: повторно выполнить сканирование при фиксации (редко), предикатные блокировки по условию WHERE (очень редко, сложно реализовать), блокировки индекса по ключам и промежуткам (часто: блокировки ключа-значения, промежутка и диапазона ключей). Уровни изоляции обменивают параллелизм на аномалии: SERIALIZABLE не допускает ничего; REPEATABLE READS допускает фантомы; READ COMMITTED также допускает неповторяемое чтение и потерянные обновления; READ UNCOMMITTED допускает и грязное чтение.'
  uz: 'Alohida obyektlar boʻyicha konfliktli ketma-ketlik faqat obyektlar toʻplami oʻzgarmas boʻlganda ketma-ketlikni kafolatlaydi. Fantom oʻqish tranzaksiya diapazonni ikki marta skanerlaganda va boshqa tranzaksiya shu oraliqda mos kortejni qoʻshsa yoki oʻchirsa yuz beradi. Uch yechim: skanerlashni fiksatsiyada qayta bajarish (kam), WHERE shartiga predikat qulflari (juda kam, amalga oshirish qiyin) va kalit hamda oraliqlar boʻyicha indeks qulflari (keng tarqalgan: kalit-qiymat, oraliq va kalitlar diapazoni qulflari). Izolyatsiya darajalari parallellikni anomaliyalarga almashtiradi: SERIALIZABLE hech qaysisiga yoʻl qoʻymaydi; REPEATABLE READS fantomlarga yoʻl qoʻyadi; READ COMMITTED takroriy boʻlmagan oʻqish va yoʻqolgan yangilanishlarga ham; READ UNCOMMITTED esa xom oʻqishga ham yoʻl qoʻyadi.'
terms: [phantom-read, predicate-locking, gap-lock, key-range-lock, isolation-level, dirty-read, unrepeatable-read, lost-update]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:0a9725dbe8e8895ad8535d44a5f423baec3e6365e50fdaf2ee9943a991f9cb7b'
    pages: '54-80'
    note: 'Lecture 13 "Timestamp Ordering and Multi-Version Concurrency Control" (slides 54–80: the phantom problem and its solutions, index locks, weaker isolation levels, SQL-92 levels). Some slides are animation steps with no extra text.'
---

## Why it matters for the exam

Transactions and concurrency control are the core of weeks 11–12, and the syllabus stresses transactions for the final. Expect three things: name the anomaly a scenario shows, say which isolation level allows it, and explain why locking only existing rows is not enough. The 2PL lesson defers phantoms to later; this is where they are treated.

## Phantoms: why conflict serializability is not enough

Conflict serializability on reads and writes of individual items guarantees serializability **only if the set of objects is fixed**. Consider T1, which scans the rows matching a condition, and T2, which inserts a new row that matches it between T1's two scans. T1 locked only the rows that existed, so the second scan sees a row nobody had locked. This is a **phantom read**: a transaction scans a range more than once, and another transaction inserts or removes tuples in that range in between.

## Three remedies

| approach | how it works | how common |
| --- | --- | --- |
| re-execute scans | at commit, run each range query's WHERE clause again and compare results | rare |
| predicate locking | shared lock on a SELECT's predicate, exclusive lock on the predicate of an UPDATE, INSERT or DELETE (the System R proposal) | very rare: hard to implement efficiently |
| index locking | use the keys of an index to lock ranges | common |

Predicate locking is difficult to implement efficiently, so some systems approximate it with precision locking.

### Index locking schemes

- **Key-value lock:** covers a single key value in an index. For values that do not exist yet, use a "virtual" key.
- **Gap lock:** take a key-value lock on the key you access, then a gap lock on the gap to the next key.
- **Key-range lock:** covers one key value and the gap up to the next key value in one index. Use a virtual key for artificial values such as infinity.
- **Hierarchical locking:** hold wider key-range locks in different modes, which reduces the number of visits to the lock manager.
- **Without an index:** lock every page of the table, or take one lock on the whole table.

> [!NOTE]
> A key-value lock protects one existing key. Only a gap or key-range lock protects the empty space where a new matching row would be inserted, which is exactly what a phantom needs.

## Isolation levels

Serializability lets programmers ignore concurrency, but enforcing it can limit concurrency and performance. An **isolation level** controls how far a transaction is exposed to the actions of concurrent transactions. Weaker levels allow more concurrency at the cost of four anomalies:

- **dirty read:** reading a value written by a transaction that has not committed;
- **unrepeatable read:** reading the same row twice and getting different values;
- **lost update:** two transactions read the same value and both write, so one update disappears;
- **phantom read:** a repeated range scan returns a new row.

| level | dirty read | unrepeatable read | lost update | phantom read |
| --- | --- | --- | --- | --- |
| SERIALIZABLE | no | no | no | no |
| REPEATABLE READS | no | no | no | **may happen** |
| READ COMMITTED | no | **may happen** | **may happen** | **may happen** |
| READ UNCOMMITTED | **may happen** | **may happen** | **may happen** | **may happen** |

The lecture states it as: SERIALIZABLE allows no phantoms, repeatable reads and no dirty reads; REPEATABLE READS allows phantoms; READ COMMITTED allows phantoms, unrepeatable reads and lost updates; READ UNCOMMITTED allows all anomalies.

**How the levels are implemented with 2PL** (lecture slide 77):

- SERIALIZABLE: strong strict 2PL with phantom protection (for example, index locks);
- REPEATABLE READS: the same, without phantom protection;
- READ COMMITTED: the same, but shared locks are released immediately;
- READ UNCOMMITTED: the same, but it allows dirty reads (no shared locks for reads).

In SQL-92 the application sets a transaction's isolation level before it runs its first query. Not every DBMS supports every level in every setting (for example, in replicated environments), and the default depends on the implementation.

> [!CAUTION]
> Write skew is not a phantom and is not covered here: it is an anomaly of snapshot isolation, covered in the MVCC lesson.

```question q-db-isolation-phantoms-001
```

```question q-db-isolation-phantoms-002
```

```question q-db-isolation-phantoms-003
```

```question q-db-isolation-phantoms-004
```

## Key points

- A phantom is a new row that appears inside a range that a transaction scans twice; locking the existing rows does not prevent it.
- Remedies: re-execute the scans (rare), predicate locks (very rare), index locks (common): key-value, gap and key-range locks.
- Serializable allows none of the four anomalies; repeatable reads allow phantoms; read committed also allows unrepeatable reads and lost updates; read uncommitted allows dirty reads.
- Lower levels are faster because they release read locks early or skip them.
