---
id: os-condition-variables
title: 'Condition variables'
examStatus: unverified
estMinutes: 25
summary:
  en: 'A condition variable is a bench with a bell: wait(cv, L) gives the lock back and falls asleep in one step, and takes the lock again before it returns; signal wakes one sleeper, broadcast wakes all. A bell is not a flag: a signal with nobody on the bench is forgotten, so the state lives in your own variable, changed and checked under the lock. Always wait inside a while. Count things with a semaphore; ask a question with a condition variable.'
  ru: 'Условная переменная — скамейка с колокольчиком: wait(cv, L) за один шаг отдаёт замок и засыпает, а перед возвратом снова берёт замок; signal будит одного спящего, broadcast — всех. Колокольчик не флажок: signal, когда на скамейке никого нет, теряется, поэтому состояние хранится в вашей переменной и меняется/проверяется под замком. wait всегда внутри while. Считать — семафором, спрашивать о состоянии — условной переменной.'
  uz: 'Shartli oʻzgaruvchi (condition variable) — qoʻngʻiroqli skameyka: wait(cv, L) bitta qadamda qulfni qaytaradi va uxlaydi, qaytishdan oldin qulfni yana oladi; signal bitta uxlovchini, broadcast hammasini uygʻotadi. Qoʻngʻiroq bayroqcha emas: skameykada hech kim boʻlmaganda berilgan signal yoʻqoladi, shuning uchun holat oʻz oʻzgaruvchingizda saqlanadi va qulf ostida oʻzgartiriladi/tekshiriladi. wait doim while ichida. Sanash — semafor bilan, holat haqida soʻrash — shartli oʻzgaruvchi bilan.'
terms: [condition-variable, lost-wakeup, broadcast, readers-writers-lock]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:b08019e7212d4db5927cebf0955012cfe8056857050d05514b3141dee02cbac2'
    pages: '2-11'
    note: 'Slide 18 Condition Variables: the bench and the bell (week 10)'
  - sourceId: 'sha256:361e0d347b785e2614493a129443b9a8242ac05e75e661f13f4666a0a35397ba'
    pages: '2-6'
    note: 'Slide 19: the pool with a condition variable, readers–writers lock, which tool?'
resources:
  - { title: 'OSTEP Ch. 30 — Condition Variables', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 31 — Semaphores', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

The scope of the final is **not announced**. Week 10 continues the thread story with the instructor's typical exercises: trace a short program step by step ("who is on the bench?"), decide whether a pool goes home, and pick the right tool for a job. Three lines to keep from the slides: a bench with a bell gives the flag back and falls asleep in one step; a bell is not a flag; **while, never if**.

## The question from last week

Week 9 ended with a waiter who holds the key and finds the shelf empty. If he sleeps holding the key, nobody can bring a plate; if he gives the key back first, the plate can arrive before he is asleep. A semaphore answers "is there a plate?" — a **count**. But the question may be "the shelf is not empty **and** the oven is free": a question about shared data, asked while holding the key. This week the waiter gets a place to wait: a bench with a bell next to the pass shelf.

## A bench with a bell

A [condition variable](term:condition-variable) (`cv`) is the bench: a place to sleep until a condition about shared data holds, with the flag placed back in the hole while you sleep.

| pseudo-code | what it does |
| --- | --- |
| `wait(cv, L)` | put the flag back and sit on the bench, **in one step**; when the bell rings, stand up and take the flag again before you look at the shelf |
| `signal(cv)` | ring the bell once: one sitter stands up |
| `broadcast(cv)` | ring it for everyone: every sitter stands up and queues for the flag |

Two waits: `wait(S)` with one argument is the semaphore's, unchanged; `wait(cv, L)` with two arguments is the bench's — it needs the flag it puts in the hole.

## A bell is not a flag

| | semaphore (week 4's golf hole) | condition variable (the bench) |
| --- | --- | --- |
| nobody is waiting, and someone calls | `post(S)` leaves a flag in the hole: the value goes up, the next `wait(S)` takes it. **Remembered.** | `signal(cv)` rings to an empty room: nothing changes, nobody heard it. **Forgotten.** |
| what wait does | `wait(S)` takes a flag if there is one, sleeps only if there is none | `wait(cv, L)` **always** sits down: there is no flag to look for |
| what remembers what happened | the semaphore itself: its value | nothing in the bench — your own shared variable must: `plates`, `ready` |

A signal sent when nobody sits on the bench is lost; a thread that sits down a moment later sleeps for ever. This is the [lost wake-up](term:lost-wakeup).

```mermaid-steps The bell rung too early: Main signals at time 0, the cook sits down at time 1
flowchart LR
  m["Main:<br/>lock · signal · unlock"] e1@--> b[("the bench<br/>empty")]
  c["Cook:<br/>lock · wait(cv, L)"] e2@--> b
  b e3@--> z(["Cook asleep for ever<br/>timeout: exit 124"])
  f["fix: ready = 1 under the key;<br/>cook waits only while ready == 0"] e4@--> g(["go · exit 0"])
%% step: Step 0: the key is free, nobody is on the bench.
  class m,c,z,f,g ghost
  class e1,e2,e3,e4 ghost
  class b now
%% step: Step 1 (time 0): Main takes the key, rings the bell and gives the key back. Nobody sits on the bench — the bell is lost.
  class c,z,f,g ghost
  class e2,e3,e4 ghost
  class m now
  class e1 hot
  class b dim
%% step: Step 2 (time 1): the cook takes the key and calls wait(cv, L): he always sits down, because there is no flag to look for.
  class z,f,g ghost
  class e3,e4 ghost
  class m done
  class c now
  class e2 hot
%% step: Nobody will ever ring again: the cook sleeps for ever. With timeout 5 the program is killed: exit 124. A semaphore would have remembered the post and printed "go".
  class f,g ghost
  class e4 ghost
  class m,c done
  class z hot
  class e3 path
%% step: The fix: Main sets ready = 1 under the key before it rings; the cook sits down only while ready == 0. Now the order does not matter — wait for a condition, not for a bell.
  class m,c,b,z dim
  class e1,e2,e3 dim
  class f now
  class g done
  class e4 path
```

```text
ready = 0
Main:                     Cook:
  lock(L)                   lock(L)
  ready = 1                 while ready == 0:
  signal(cv)                    wait(cv, L)
  unlock(L)                 print "go"
                            unlock(L)
```

So the condition lives in a variable: keep the state in a **shared variable**, change it under the flag, and **check it under the flag** before you sit down. The bell only says: *look again*. Why a bench at all, then? Because it does the one thing the two bad answers of week 9 could not: put the flag back and fall asleep in one step.

```question q-os-condition-variables-001
```

## The while law

```text
lock(L)
if shelf is empty:          /* WRONG: look once */
    wait(notEmpty, L)
take a plate                /* maybe none! */
unlock(L)
```

When `wait` returns you hold the key again, but the plate may already be gone:

1. another waiter took the key first and took the plate — the bell only woke you, it did not reserve the plate;
2. `broadcast` stood up every sitter, and there was only one plate;
3. POSIX allows `pthread_cond_wait` to return without any signal (a *spurious wake-up*).

Put every `wait(cv, L)` inside a `while` that checks the condition: stand up, then look again — and sit down again if it is still not the way you need it. **While, never if.**

## In C: four calls

| pseudo-code | the real call | what it does |
| --- | --- | --- |
| `cv = a bench` | `pthread_cond_t cv = PTHREAD_COND_INITIALIZER;` | an empty bench, ready to use |
| `wait(cv, L)` | `pthread_cond_wait(&cv, &lock);` | puts the flag back and sleeps on `cv` in one step; takes the flag again before it returns |
| `signal(cv)` | `pthread_cond_signal(&cv);` | wakes **one** thread asleep on `cv` (if any) |
| `broadcast(cv)` | `pthread_cond_broadcast(&cv);` | wakes **every** thread asleep on `cv` |

```c
/* the waiter */                               /* the cook */
pthread_mutex_lock(&lock);                     pthread_mutex_lock(&lock);
while (plates == 0)                            plates = plates + 1;      /* put a plate */
    pthread_cond_wait(&notEmpty, &lock);       pthread_cond_signal(&notEmpty);
plates = plates - 1;      /* take a plate */   pthread_mutex_unlock(&lock);
pthread_mutex_unlock(&lock);
```

The lock in `wait` is always **the lock that guards the variable you check** (here `plates`); call `wait` only while you hold it. It is the same `pthread_mutex_t` as week 9; the compile line is unchanged: `gcc -pthread`.

## Producer–consumer: a lock and two benches

A cook waits while the shelf is **full**; a waiter waits while it is **empty**. Two reasons to wait, two benches: `notFull` (the cooks' bench) and `notEmpty` (the waiters' bench).

```text
plates = 0          /* a count, under the key */
L = a lock
notFull = a bench   notEmpty = a bench

Cook:                          Waiter:
  lock(L)                        lock(L)
  while plates == N:             while plates == 0:
      wait(notFull, L)               wait(notEmpty, L)
  put a plate                    take a plate
  plates = plates + 1            plates = plates - 1
  signal(notEmpty)               signal(notFull)
  unlock(L)                      unlock(L)
```

**Ring the other bench:** a cook who put a plate rings `notEmpty` — a waiter can use it; a waiter who took one rings `notFull` — a cook can use the free place. The count lives in an ordinary variable, changed and checked under the key; the benches only remember who sleeps.

| | week 6: the trio of semaphores | this week: a lock, two benches and a count |
| --- | --- | --- |
| what remembers the count | the semaphore itself: its value | **your** variable, `plates`, under the key |
| who checks the condition | the OS, inside `wait(S)` | **you**, in the `while` |
| what you can wait for | a count above 0 | any question about shared data: "not full and the oven is free" |
| natural for | a count of things: places, plates, stools | a question with several parts, or a state that is not a number |

Counting things: a semaphore. Asking a question: a condition variable.

```question q-os-condition-variables-002
```

## The pool with a condition variable

```text
queue = an empty list   closing = 0        Main:
L = a lock              work = a bench       start 3 workers
                                             for job = 1 to 10:
Worker (3 threads):                              lock(L); add the job to the queue
  loop:                                          signal(work); unlock(L)
    lock(L)                                  lock(L)
    while queue is empty and not closing:    closing = 1
        wait(work, L)                        broadcast(work)
    if queue is empty and closing:           unlock(L)
        unlock(L); go home                   join the 3 workers
    take a job from the queue
    unlock(L)
    do the job        /* outside the key */
```

- **One job, one bell:** main adds a job and rings once — `signal` is enough, because one job can use only one worker.
- **Do the job outside the key:** the worker gives the key back before the slow part, so the others can take jobs meanwhile.
- **Closing is a condition like any other:** broadcast it, and check it in the `while`.

All ten jobs are done and W1, W2, W3 sit on the bench when main closes. What happens?

| version | does `join` return? | still on the bench | went home |
| --- | --- | --- | --- |
| A: main uses `signal(work)` | no, never | W2, W3 | W1 — one bell, three sleepers |
| B: `broadcast`, but the loop is `while queue is empty` and never asks about `closing` | no, never | W1, W2, W3 — everybody wakes and sits down again | — |
| C: `broadcast`, and the loop asks about `closing` | yes | — | W1, W2, W3 |

```question q-os-condition-variables-003
```

## The chalkboard, the library's way

Week 7 built the readers–writers "lightswitch" by hand: a `readers` counter, a `mutex` that guards it, and a `board` semaphore that the first reader takes and the last one gives back. The pthread library has it built in — a [readers–writers lock](term:readers-writers-lock) lets **any number of readers** in together, or **one writer** alone, never both:

```c
pthread_rwlock_t rw = PTHREAD_RWLOCK_INITIALIZER;
pthread_rwlock_rdlock(&rw);  read the menu;    pthread_rwlock_unlock(&rw);   /* a reader: shares the board */
pthread_rwlock_wrlock(&rw);  rewrite the menu; pthread_rwlock_unlock(&rw);   /* the cook: alone at the board */
```

Three lines instead of eleven: rdlock to look, wrlock to change.

## Which tool?

| the job | the tool | why |
| --- | --- | --- |
| at most 3 downloads at the same time | a semaphore, 3 | a limit: three flags in the hole |
| count every request the server has served | a lock around `count = count + 1` | nobody waits for anything; only the lost update must not happen |
| a worker waits until the queue has a job **and** the printer is free | a condition variable | a question with two parts, not a count |
| many threads read the price list; one rewrites it every hour | a readers–writers lock | many readers together, the writer alone |
| a worker must wait until all 4 workers have finished phase 1 | a barrier | nobody goes on until everybody has arrived |
| the waiter waits for the next plate on a shelf of N places | the semaphore `full` — or a condition variable | a count of plates: both work |

| tool | it remembers | natural for |
| --- | --- | --- |
| lock | who holds it | a few lines that change shared data |
| semaphore | a count: the flags in the hole | limits, and counts of things |
| condition variable | nothing — your variable remembers | a question about shared data |
| readers–writers lock | the readers inside, or the writer | many readers, rare writers |
| barrier | how many have arrived | phases: all finish one before anyone starts the next |

Pick the tool by the question you are waiting on.

```question q-os-condition-variables-004
```

## Key points

- `wait(cv, L)` releases L and sleeps in one step, and re-acquires L before returning. `signal` wakes one sleeper, `broadcast` all.
- A signal to an empty bench is forgotten (lost wake-up); a semaphore post is remembered. Keep the state in a variable, change and check it under the lock.
- While, never if: when you wake up, look again.
- Producer–consumer: one lock, two benches (`notFull`, `notEmpty`), a count; ring the other bench.
- To close a pool: set `closing` under the key, `broadcast`, and check `closing` in the `while`.
- `pthread_rwlock_t`: many readers or one writer. Count → semaphore, question → condition variable.
