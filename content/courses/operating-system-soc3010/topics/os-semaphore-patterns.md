---
id: os-semaphore-patterns
title: 'Semaphore patterns: limit, rendezvous, barrier, bounded buffer'
examStatus: unverified
estMinutes: 35
summary:
  en: 'Synchronisation makes the result independent of the interleaving: the OS supplies the mechanism (an atomic counter, sleep, wake one), you supply the pattern. Start value 1 = a lock, 0 = a signal, N = a limit (multiplex), two at 0 = a rendezvous (each posts its own flag, then waits for the other''s), a shadow counter under a mutex + a gate at 0 with wait-then-post = a barrier. The bounded buffer (producer–consumer) needs three semaphores: empty = N, full = 0, mutex = 1; wait for a place first, then for the key; post in the mirror order. Classic mistakes: wrong wait order (deadlock), a forgotten post, two posts for one wait, sleeping inside the critical section, dying with the key, reading the value. On paper: a key keeps lines apart, a signal puts them in order; in a cycle exactly one semaphore starts at 1.'
  ru: 'Синхронизация делает результат независимым от чередования: ОС даёт механизм (атомарный счётчик, сон, разбудить одного), вы — паттерн. Начальное 1 = замок, 0 = сигнал, N = лимит (multiplex), два по 0 = рандеву (каждый ставит свой флажок, потом ждёт чужой), теневой счётчик под мьютексом + ворота с 0 и «wait, затем post» = барьер. Ограниченный буфер (производитель–потребитель) требует трёх семафоров: empty = N, full = 0, mutex = 1; сначала ждать место, потом ключ; post в зеркальном порядке. Классические ошибки: неверный порядок wait (взаимная блокировка), забытый post, два post на один wait, сон в критической секции, смерть с ключом, чтение значения. На бумаге: ключ не даёт строкам перемешаться, сигнал задаёт порядок; в цикле ровно один семафор начинается с 1.'
  uz: 'Sinxronizatsiya natijani almashinish tartibiga bogʻliq qilmaydi: OT mexanizmni beradi (atomar hisoblagich, uxlash, bittasini uygʻotish), siz — andozani. Boshlangʻich 1 = qulf, 0 = signal, N = cheklov (multiplex), ikkitasi 0 da = uchrashuv (har biri oʻz bayroqchasini qoʻyadi, keyin boshqasinikini kutadi), mutex ostidagi soya hisoblagich + 0 dagi darvoza va «wait, keyin post» = toʻsiq (barrier). Cheklangan bufer (ishlab chiqaruvchi–isteʼmolchi) uchta semafor talab qiladi: empty = N, full = 0, mutex = 1; avval joyni, keyin kalitni kutish; post teskari tartibda. Klassik xatolar: wait tartibi notoʻgʻri (oʻzaro bloklanish), unutilgan post, bitta wait ga ikkita post, kritik boʻlimda uxlash, kalit bilan oʻlish, qiymatni oʻqish. Qogʻozda: kalit qatorlarni ajratadi, signal tartibni beradi; tsiklda aynan bitta semafor 1 dan boshlanadi.'
terms: [semaphore, multiplex, rendezvous, barrier, bounded-buffer, deadlock]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:e55c87f0026c8465d59899b93f6ed27799e6cd352e99744dad625af9dde8c4e3'
    pages: '2-14'
    note: 'Slide 12 Synchronisation I: Semaphore Patterns (week 6)'
  - sourceId: 'sha256:ef6d63fc8b4b4444fb6214418dec197467f4d536fa5201111cc3faca478cbd94'
    pages: '2-16'
    note: 'Slide 13 Synchronisation I: Examples on Paper (week 6) — outputs re-enumerated by script'
resources:
  - { title: 'The Little Book of Semaphores (Downey) — multiplex, rendezvous, barrier', url: 'https://greenteapress.com/wp/semaphores/', kind: 'article', author: 'Allen B. Downey' }
  - { title: 'OSTEP Ch. 31 — Semaphores (producer/consumer)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

Week 4 gave you one counter with two operations; week 6 teaches it five jobs — "enough to run a whole café". The exam skills are the paper ones: trace a semaphore table, fill in the blanks with `wait(…)`/`post(…)` and start values, and list **every possible output**. The final's scope is **not announced**; all outputs in this lesson were re-checked by trying every interleaving.

## What synchronisation is

Synchronisation is the set of rules that decide who may do what, and when, when several processes share something — so that the result **no longer depends on the order the scheduler happens to choose**. The OS supplies the **mechanism** (an atomic counter, sleep, wake exactly one); you supply the **pattern**: which process waits, which posts, and in what order.

| start value | the job | in the café |
| --- | --- | --- |
| 1 | a lock: one process inside at a time | one key to the toilet (week 4) |
| 0 | a signal: "A must happen before B" | "call me when the coffee is ready" (week 4) |
| N | a limit: at most N inside at once | three stools at the counter |
| 0 and 0 | a rendezvous: two processes wait for each other | two friends agree to leave together |
| N, 0 and 1 | a bounded buffer between two kinds of process | the pass shelf between kitchen and waiters |

`wait` and `post` never change; what changes is the start value — and which process waits and which posts.

## Pattern 1 — the limit (multiplex)

```text
stools = Semaphore(3)      /* 3 free stools */
Customer:
    wait(stools)           /* sit down, or sleep by the door */
    eat
    post(stools)           /* free the stool */
```

[Multiplex](term:multiplex) is Downey's name for a limit: several inside at the same time, never more than N. A lock is a limit of 1. Who gets the free stool? `post` hands it straight to **one** sleeper — you cannot choose which, and a correct program never needs to. The two lines are a pair: one missing `post` and the café has a stool fewer, for ever. Five customers, three stools:

| # | operation | S after | sleeping | inside |
| --- | --- | --- | --- | --- |
| 0 | (start) | 3 | — | — |
| 1–3 | C1, C2, C3: wait(S) | 0 | — | C1, C2, C3 |
| 4 | C4: wait(S) | 0 | C4 | C1, C2, C3 |
| 5 | C1: post(S) | 0 (flag goes to C4) | — | C2, C3, C4 |
| 6 | C5: wait(S) | 0 | C5 | C2, C3, C4 |
| 7 | C3: post(S) | 0 (flag goes to C5) | — | C2, C4, C5 |
| 8–10 | C2, C4, C5: post(S), one by one | 1, 2, 3 | — | C4, C5 → C5 → — |

Never four inside; every `wait` matched by one `post` — flags are never made or destroyed, only moved. (Week 5's pool of N and the listen queue are limits too.)

```question q-os-semaphore-patterns-001
```

## Pattern 2 — the rendezvous

```text
doneP1 = Semaphore(0)          doneP2 = Semaphore(0)
Process P1:                    Process P2:
    print("drink1")                print("drink2")
    post(doneP1)                   post(doneP2)
    wait(doneP2)                   wait(doneP1)
    print("leave1")                print("leave2")
```

A [rendezvous](term:rendezvous) (French: a meeting point): two processes wait for each other at one place in their code, and **neither passes it until both have arrived**. `post(doneP1)` says "I have finished my coffee"; `wait(doneP2)` says "I do not leave before you have finished yours". **Each announces first, then waits** — both drinks are printed before either leave.

```question q-os-semaphore-patterns-002
```

## Pattern 3 — the barrier (non-reusable)

```text
N = 4; arrived = 0
mutex = Semaphore(1)       /* guards arrived */
gate  = Semaphore(0)       /* closed */
Tourist:
    wait(mutex)
    arrived = arrived + 1
    if arrived == N: post(gate)     /* the last one opens the gate */
    post(mutex)
    wait(gate)                      /* pass ... */
    post(gate)                      /* ... and let the next one in */
    leave
```

A [barrier](term:barrier): N processes wait at one point until all N have arrived, then all go on — nobody leaves the café until the whole tour group is there. `arrived` is a **shadow counter**: an ordinary integer that counts what you may not read from a semaphore; it is shared data, so it is guarded by `mutex` like any other. `wait(gate); post(gate)` lets exactly one through and re-opens the gate for the next — a **turnstile**, like at a metro station. You may not read a semaphore — so keep your own count, under a lock.

## Pattern 4 — the pass shelf: producers and consumers

Cooks put plates on a shelf with N places; waiters take them. Three things must never happen: (1) a plate put on a **full** shelf (it lands on another plate, which is lost); (2) a waiter taking from an **empty** shelf; (3) two waiters taking **the same** plate — week 4's lost update, with plates.

- **Attempt 1 — one semaphore** `full = 0` (count plates): the waiter is safe, but nothing stops the cook from putting a 5th plate on a 4-place shelf. Counting plates is not enough: somebody must count the free places too.
- **Attempt 2 — count places and plates** (`empty = N`, `full = 0`): no overflow, no taking from an empty shelf — but two cooks can read the same `in` index and put two plates into one place.
- **Attempt 3 — add the key: the trio.** This is the [bounded buffer](term:bounded-buffer):

```text
empty = Semaphore(N)    /* free places */
full  = Semaphore(0)    /* plates */
mutex = Semaphore(1)    /* the key */

Cook:                        Waiter:
  loop {                       loop {
    cook a plate                 wait(full)
    wait(empty)                  wait(mutex)
    wait(mutex)                  take a plate
    put the plate                post(mutex)
    post(mutex)                  post(empty)
    post(full)                   serve it
  }                            }
```

**The order of the lines: wait for a place first, then take the key; post in the mirror order** — give the key back, then announce the plate. Cooking and serving stay **outside** the key. With 3 cooks and 2 waiters one `mutex` is still enough (more cooks only means a longer queue at the key); two keys — `cookKey` guarding `in`, `waiterKey` guarding `out` — are also correct and faster, because cooks and waiters touch different places.

**Swap two lines and the café dies.** If the cook does `wait(mutex)` **before** `wait(empty)` and the shelf is full:

```mermaid-steps The deadlocked shelf: the cook waits for a place while holding the key
flowchart LR
  Cook["Cook"] e1@-->|"holds"| M(("mutex"))
  Cook e2@-.->|"waits for"| E(("empty"))
  W["Waiter"] e3@-.->|"waits for"| M
  W e4@-->|"would post"| E
%% step: The shelf is full: empty = 0, full = 1, mutex = 1.
  class e1,e2,e3,e4 ghost
  class Cook,W,M,E now
%% step: The cook takes the key first: wait(mutex) → mutex = 0.
  class e2,e3,e4 ghost
  class Cook now
  class e1 hot
%% step: Then wait(empty): no free place — the cook sleeps, HOLDING the key.
  class e3,e4 ghost
  class Cook hot
  class e1,e2 hot
%% step: The waiter: wait(full) → 0, then wait(mutex) → sleeps. Only the waiter could post empty, and only the cook can give the key back: a circle of waiting — a deadlock. Never go to sleep while holding the key.
  class Cook,W hot
  class e1,e2,e3 hot
  class e4 dim
```

Had the waiter moved first, the café would have survived — that is why such bugs pass tests. The OS did nothing wrong: both asked to sleep, and they sleep using no CPU (`TIME 00:00:00` in `ps`).

```question q-os-semaphore-patterns-005
```

## The classic mistakes

| mistake | what you see | fix |
| --- | --- | --- |
| wrong wait order: `wait(mutex)` before `wait(empty)` | runs for a while, then the whole café is asleep — a [deadlock](term:deadlock) | wait for a place first, then for the key |
| a forgotten post on an error path (an early return between wait and post) | one bad order, and then one by one everybody sleeps | every way out of the critical section posts |
| post twice for one wait | the limit grows: four customers on three stools | exactly one post per wait |
| a long sleep inside the critical section | everyone queues at the key; correct and slow | a lock protects data, not time: work outside it |
| a process exits or is killed while holding the key | everyone who needs the key sleeps for ever | no cure inside the program: never die holding it |
| reading the value ("if S > 0 then …") | works in every test, fails under load | only wait and post; if you need a number, count it yourself under a lock |

**Three broken shelves** (each semaphore has one job — count places, count plates, or guard the shelf):

| bug | what you see | fix |
| --- | --- | --- |
| X — the waiter never posts `empty` | `cooked 1` … `cooked 4`, `served 1` … `served 4`, then silence: the cook used up the free places and nobody gave one back | `post(empty)` after taking the plate |
| Y — the waiter waits on `empty`, not `full` | plates served that were never cooked (or served twice), real plates lost; then both sleep on `empty` | `wait(full)` |
| Z — `mutex` starts at 0 | nothing at all: the cook passes `wait(empty)` and sleeps on the key; the waiter sleeps on `full` | `mutex = Semaphore(1)` |

## On paper: a key and a signal together

```text
mutex = Semaphore(1)        s = Semaphore(0)
P1: wait(mutex); print A; print B; post(mutex)
P2: wait(mutex); print C; post(mutex); post(s)
P3: wait(s); print D
```

Exactly **four** of the 24 orders are possible: **A B C D, C A B D, C A D B, C D A B**. Rule 1 — the key: nothing between A and B except D (A C B D is impossible). Rule 2 — the signal: D only after C. **The trap:** D *can* fall between A and B (C A D B) — P3 never takes the key, so the key cannot keep it out. A lock keeps out only those who also use it. Method: write both rules down, then list what survives.

```question q-os-semaphore-patterns-004
```

## Cycles: the start values are the whole puzzle

**Ping-pong for ever** — `ping`, `pong`; P1: `wait(ping); print PING; post(pong)`, P2: `wait(pong); print PONG; post(ping)`:

| ping, pong | result |
| --- | --- |
| 1 and 0 | PING PONG PING PONG … for ever: strict turns, PING first |
| 1 and 1 | the order is no longer forced: each process can run ahead by one; two PINGs in a row — yes; three — never (each PING uses a flag only a PONG gives back) |
| 0 and 0 | nothing is printed: both sleep in their first wait — a deadlock |

**ABCDE for ever** with P1 printing A and D, P2 printing B and E, P3 printing C: one semaphore per arrow (sAB, sBC, sCD, sDE, and sEA which closes the cycle). Before printing, wait on every arrow coming in; after printing, post on every arrow going out. **Exactly one flag exists at the start — `sEA = 1`** — it says A goes first; all others start at 0, so each letter's only flag is posted by the letter before it.

```text
sAB = sBC = sCD = sDE = Semaphore(0);   sEA = Semaphore(1)
P1: loop { wait(sEA); print A; post(sAB); wait(sCD); print D; post(sDE) }
P2: loop { wait(sAB); print B; post(sBC); wait(sDE); print E; post(sEA) }
P3: loop { wait(sBC); print C; post(sCD) }
```

Can two arrows share one semaphore? A→B and D→E **may share**: both go from P1 to P2, and the second is posted only after the first was taken. A→B and B→C **never**: different receivers — P3 could take the flag meant for P2. C→D and E→A: same receiver (P1), different senders — a flag does not say who posted it; here the order saves you, but that needs a proof. **A semaphore per arrow always works; fewer is an optimisation you must prove.**

```question q-os-semaphore-patterns-007
```

## In C: the shelf in shared memory

```c
#define N 4
struct shelf {
    sem_t empty, full, mutex;
    int   plate[N];
    int   in, out;            /* next place to put / to take */
};
struct shelf *s = shared_alloc(sizeof *s);
sem_init(&s->empty, 1, N);    /* all places free */
sem_init(&s->full,  1, 0);    /* no plates */
sem_init(&s->mutex, 1, 1);    /* the key */
/* cook:   sem_wait(&s->empty); sem_wait(&s->mutex);
           s->plate[s->in] = p; s->in = (s->in + 1) % N;
           sem_post(&s->mutex); sem_post(&s->full);
   waiter: sem_wait(&s->full);  sem_wait(&s->mutex);
           p = s->plate[s->out]; s->out = (s->out + 1) % N;
           sem_post(&s->mutex); sem_post(&s->empty);              */
```

## Key points

- Mechanism from the OS, pattern from you. Start 1 = lock, 0 = signal, N = limit, 0 + 0 = rendezvous, shadow counter + turnstile = barrier, N/0/1 = bounded buffer.
- Rendezvous: post your own flag first, then wait for the other's (waiting first = deadlock).
- Barrier: `arrived` counted under a mutex; the last opens the gate; `wait(gate); post(gate)`.
- Bounded buffer: `empty = N, full = 0, mutex = 1`; wait for a place, then the key; post the key, then the plate; work outside the key.
- Mistakes: wrong wait order, missing post, double post, sleeping with the key, dying with the key, reading the value.
- Paper: a key keeps lines apart, a signal puts them in order — a lock keeps out only those who use it. In a cycle exactly one semaphore starts at 1; one semaphore per arrow always works.
