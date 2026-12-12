---
id: os-concurrency-bugs-deadlock
title: 'Concurrency bugs, deadlock and event-based servers'
examStatus: unverified
estMinutes: 30
summary:
  en: 'First ask: stopped, or wrong? Everybody asleep is a deadlock, one thread never served is starvation; a wrong value is a lost update, an atomicity violation (check and use need one lock) or an order violation (say "A first" with a semaphore at 0). Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait at once; one lock order for everybody removes the circle. Priority inheritance cures priority inversion. An event loop serves thousands of idle clients with one thread, but one slow call stops everybody.'
  ru: 'Сначала вопрос: программа встала или считает неправильно? Все спят — deadlock, кого-то никогда не обслуживают — starvation; неверное значение — lost update, atomicity violation (проверка и действие под одним замком) или order violation (порядок «сначала A» задаётся семафором с нулём). Deadlock требует сразу четырёх условий: взаимное исключение, удержание и ожидание, отсутствие вытеснения, круговое ожидание; единый порядок замков убирает круг. Priority inversion лечится наследованием приоритета. Event loop обслуживает тысячи простаивающих клиентов одним потоком, но один медленный вызов останавливает всех.'
  uz: 'Avval savol: dastur toʻxtadimi yoki notoʻgʻri hisoblayaptimi? Hamma uxlab qolgan — deadlock, kimdir hech qachon xizmat olmaydi — starvation; notoʻgʻri qiymat — lost update, atomicity violation (tekshirish va amal bitta qulf ostida boʻlishi kerak) yoki order violation («avval A» tartibi 0 dan boshlanuvchi semafor bilan beriladi). Deadlock uchun toʻrtta shart bir vaqtda kerak: oʻzaro istisno, ushlab turib kutish, tortib olinmaslik, aylana kutish; hamma uchun yagona qulf tartibi aylanani yoʻq qiladi. Priority inversion ustuvorlikni meros qilib olish bilan davolanadi. Event loop minglab boʻsh mijozlarga bitta oqim bilan xizmat qiladi, lekin bitta sekin chaqiruv hammani toʻxtatadi.'
terms: [atomicity-violation, order-violation, deadlock, lock-ordering, livelock, priority-inversion, event-loop]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:361e0d347b785e2614493a129443b9a8242ac05e75e661f13f4666a0a35397ba'
    pages: '7-13'
    note: 'Slide 19: atomicity and order violations, name the bug, the four conditions'
  - sourceId: 'sha256:9a2cfba764581a2900bcb8f844accdf0fe35eb0d5c1fdd60286f6d4f13990b27'
    pages: '2-13'
    note: 'Slide 20: two keys, lock ordering, lock-order arrows, gdb, priority inversion, event loop (week 11)'
resources:
  - { title: 'OSTEP Ch. 32 — Common Concurrency Problems', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 33 — Event-based Concurrency', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-events.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

The scope of the final is **not announced**. These slides are built as exam-style exercises: name the bug in a short program, fill a four-step table that ends in a deadlock, draw lock-order arrows and find which threads can stop, read a priority-inversion timeline. The syllabus describes the week as "find, explain and repair the data races planted in a supplied program".

## Stopped, or wrong? That is the first question

| its name | what you see | the fix |
| --- | --- | --- |
| lost update | `tips = tips + 1` is three steps; the total ends too low, a different number each run | a lock around the one line |
| [atomicity violation](term:atomicity-violation) | two lines that must happen together, and another thread gets in between | one lock around the check **and** the use |
| [order violation](term:order-violation) | the code assumes A happens before B, and nothing makes it so | a semaphore at 0: post after A, wait before B |
| [deadlock](term:deadlock) | the program stops: everybody asleep, 0 % CPU | one lock order for everybody |
| starvation | the program runs, but one thread is never served | a fair rule (queue, turn) |
| not a bug at all | e.g. two keys taken in the **same** order by both threads: the second one just waits, holding nothing | nothing to fix |

How to sort them: does anything stop? Everybody asleep → deadlock; one never served → starvation. Nothing stops but a value is wrong → ask whether two threads changed one thing (lost update), one thread was interrupted between two lines (atomicity), or something ran too early (order).

## Atomicity violation: check and use under one lock

```text
order = the ticket on the rail (or none)
Waiter:                         Cook:
  if order != none:               order = none
      read order.table
```

The waiter's two lines look like one step. They are two: the check and the use. Between them he can lose the CPU, the cook takes the ticket, and `read order.table` crashes. **A lock does not fix it by itself:** a lock around *each* line leaves the gap between them open. Measured on the slides: no lock — crashed in 101 of 101 runs; a lock around each line — crashed in 101 of 101 too (and sooner); one lock around the pair — every run finished.

## Order violation: if A must come first, say so with a signal

```text
kitchen = none                       kitchen = none; opened = Semaphore(0)
Main:              Cook:             Main:                     Cook:
  start(cook)        use kitchen       start(cook)               wait(opened)
  kitchen = open_kitchen()             kitchen = open_kitchen()  use kitchen
                                       post(opened)
```

Usually `main` is faster; one day it is not. The bug version crashed in 20 of 20 runs (`Segmentation fault`, exit 139); with the semaphore at 0 — week 4's fix — 20 of 20 finished. A flag `ready` and a condition variable work too.

```question q-os-concurrency-bugs-deadlock-001
```

## Deadlock needs four things at once

A deadlock is a group of threads (or processes) in which **each one waits for something only another one of the group can give**. Nobody is wrong, nobody crashes, and nobody will ever move.

| the condition | in plain words | how to take it away |
| --- | --- | --- |
| 1. mutual exclusion | a key has one holder at a time | it must stay: that is what a key is for |
| 2. hold and wait | you keep what you have while you wait for the next | take both keys in one step, or none |
| 3. no preemption | nobody takes it out of your hand | try the second key; if it is taken, put the first one back |
| 4. circular wait | each waits for the next, round a circle | one order for everybody |

All four at once, or no deadlock: take one away and it cannot happen.

## Two keys, find the stop

```text
transfer(a, b):                 Teller 0:              Teller 1:
  lock(a.key)                     repeat:                repeat:
  lock(b.key)                       transfer(x, y)         transfer(y, x)
  a.money = a.money - 1
  b.money = b.money + 1
  unlock(b.key); unlock(a.key)
```

```mermaid-steps Two tellers, two keys: four steps after which nobody can ever move (solid arrow: key → its holder; dotted: teller → the key he waits for)
flowchart LR
  X["key x"] e1@--> T0(["Teller 0<br/>transfer(x, y)"])
  T0 e3@-.-> Y["key y"]
  Y e2@--> T1(["Teller 1<br/>transfer(y, x)"])
  T1 e4@-.-> X
%% step: Start: both keys are free. Teller 0 will lock x then y; teller 1 will lock y then x.
  class e1,e2,e3,e4 ghost
  class X,Y open
%% step: Step 1: T0 runs lock(x.key) and gets it — x is held by T0.
  class e2,e3,e4 ghost
  class Y open
  class T0 now
  class X done
  class e1 hot
%% step: Step 2: the scheduler switches; T1 runs lock(y.key) and gets it — y is held by T1.
  class e3,e4 ghost
  class T1 now
  class X,Y done
  class e2 hot
%% step: Step 3: T0 runs lock(y.key): y is held by T1, so T0 sleeps holding x — T0 waits for T1.
  class e4 ghost
  class T0 hot
  class X,Y done
  class e3 hot
%% step: Step 4: T1 runs lock(x.key): x is held by T0, so T1 sleeps holding y. Follow the arrows: x → T0 ⇢ y → T1 ⇢ x — a circle. No error, no crash, no CPU: a deadlock is silent.
  class T0,T1 hot
  class X,Y done
  class e1,e2,e3,e4 path
```

On the slides the transfer count stopped at 2 420 and never moved again; it froze in all 56 runs, after anything from 2 to 1 673 680 transfers. `ps -L` showed every thread `Sl` at 0.0 % — asleep, not busy.

**Which leg to saw off?** The cheapest is **circular wait**. Mutual exclusion must stay: a till with two hands in it loses money.

## Lock ordering

```text
transfer(a, b):
  first  = the till with the lower number
  second = the other till
  lock(first.key); lock(second.key)
  a.money = a.money - 1; b.money = b.money + 1
  unlock(second.key); unlock(first.key)
```

[Lock ordering](term:lock-ordering): give every lock a number and make every thread take locks in that order. A circle needs somebody who holds a higher key and wants a lower one; nobody ever does. Whoever holds the highest key taken waits for nobody, so he finishes and gives his keys back. In real code, order by a number inside the object or by the address of the lock, and write the order down — it is a rule every function must keep. (Week 7's fix for the philosophers — number the forks — is the same rule.)

Three other ways out:

- **Put it back:** try the second key; if it is taken, put the first one back and start again. If everybody retries in step, nobody gets through: [livelock](term:livelock).
- **Give up after a time:** wait only so long for the second key, then give back what you hold.
- **Let someone look for the circle:** databases such as PostgreSQL and MySQL's InnoDB detect the circle themselves and cancel one transaction. The OS does not do it for you: nobody watches your locks.

```question q-os-concurrency-bugs-deadlock-002
```

## Can these functions stop? Lock-order arrows

- **Lock-order arrows:** draw `A → B` whenever a function holds lock A while it takes lock B. A circle of arrows means a deadlock is **possible**, even if it has never happened.
- **Wait-for graph:** the picture of a frozen moment — an arrow from each thread to the thread it waits for. A circle there means those threads **are** stuck.

```text
f: lock(A) lock(B) work …    g: lock(B) lock(C) work …    h: lock(C) lock(A) lock(B) work …
```

Arrows: f gives A → B; g gives B → C; h gives C → A, C → B and A → B. Two circles: B → C → B and A → B → C → A.

| threads | can they stop? | why |
| --- | --- | --- |
| f and g | no | they share only B: f takes it last, g takes it first |
| f and h | no | both take A before B, so they cannot cross |
| g and h | **yes** | g holds B and wants C; h holds C and wants B |
| f, g and h | **yes** | f holds A wants B; g holds B wants C; h holds C wants A |

Changing h to take A, B, C (every arrow runs A → B → C) breaks both circles; so does making g take C, then B. Changing f cannot fix it: the circle B, C does not touch f.

```question q-os-concurrency-bugs-deadlock-003
```

## Reading a frozen program

No error, no crash, 0 % CPU. A frozen program is still there: ask it where each thread stopped.

1. `ps -L -p <pid>` — every row `Sl`, 0.0 %: asleep, not busy;
2. `sudo gdb -p <pid>` — walk into the frozen program (compile with `-g` so gdb can name your lines);
3. `thread apply all bt` — the backtrace of every thread: where did each one stop? Both tellers sit in `futex_wait` (the OS call a sleeping thread sits in) inside `transfer`, line 12;
4. `print x.key.__data.__owner` — the thread that holds this key.

## Priority inversion

Three tasks, one CPU, one lock R; the highest priority that is ready runs. Low L takes R; High H arrives, preempts L, and then needs R — it must wait for L. Medium M arrives and, being higher than L, runs for as long as it likes. M never touched the lock, yet H waits for M. This is [priority inversion](term:priority-inversion). On the slide's timeline H, blocked at time 3, finishes at 9.

**Priority inheritance:** the holder borrows the waiter's priority until it gives the lock back. L then runs ahead of M, releases R, and H finishes at time 5, not 9. The low-priority holder of a lock runs at the priority of whoever waits for it.

> [!NOTE]
> Mars Pathfinder, 1997: days after landing, the spacecraft's computer kept resetting. A low-priority weather task held a lock a high-priority task needed, medium tasks kept the weather task off the CPU, and a watchdog saw the high task finish late. Priority inheritance had been left off; engineers turned it on and sent the change to Mars.

```question q-os-concurrency-bugs-deadlock-004
```

## One operator, many phones: the event loop

Design 1: one operator, one client at a time. Design 2: a new operator for every call (a process per client). Design 3: a fixed team (a pool). **Design 4: one operator, many phones.**

```text
Operator:
  loop {
      ready = which lines are lit      /* ask the OS which connections are ready */
      for each line in ready:
          serve it a little
  }
```

An [event loop](term:event-loop) is one thread that asks the OS which connections are ready and serves each one a little. Each connection keeps its own note of what has arrived so far — a client can send half a line now and the rest later — and that note is called a **state machine**.

Measured with 1 000 clients that say one word and stay on the line: the thread-per-client server had 1 001 threads and 10 556 KB; the event loop 1 thread and 1 260 KB. An idle client costs a thread in one design and a line in a table in the other (the "C10K problem": can one server handle ten thousand clients at once?).

**One slow call stops everybody.** A *blocking call* — `sleep`, a slow disk read, a lock someone holds — makes the operator walk away from the board, and every line waits. Three callers, only the first says "slow" (its handler calls `sleep(3)`): on the event loop they waited 3, 3, 3 s; with a thread per client 3, 0, 0 s. The fix: a pool of threads **behind** the loop — the operator puts slow work on a shelf and goes back to the board; a worker that sleeps stops only himself.

| design | good for | an idle client costs | what a bug costs | who uses it |
| --- | --- | --- | --- | --- |
| a process per client | strong walls between clients | one process | that client only | PostgreSQL; Apache *prefork* |
| a thread per client | simple code, shared data | one thread | the whole server | MySQL; Apache *worker* |
| one event loop | many idle clients, short work | a line in a table | the whole server; one slow call stops all | Redis; Node.js |
| several event loops | the same, on several CPUs | a line in a table | one worker's clients | nginx |

Real servers mix. Many idle clients: events. Heavy work: threads or processes.

```question q-os-concurrency-bugs-deadlock-005
```

## Key points

- Stopped or wrong? Stopped: deadlock (all asleep) or starvation (one never served). Wrong: lost update, atomicity violation, order violation.
- Atomicity: the check and the use under the **same** lock. Order: a semaphore at 0 — post after A, wait before B.
- Deadlock needs all four: mutual exclusion, hold and wait, no preemption, circular wait. Lock ordering removes the circle.
- Lock-order arrows show a *possible* deadlock; a wait-for graph shows threads that *are* stuck.
- Priority inversion: H waits for L while M runs. Priority inheritance lets L borrow H's priority.
- Event loop: one thread, many idle clients, cheap — but one blocking call stops everybody; put slow work on a pool behind the loop.
