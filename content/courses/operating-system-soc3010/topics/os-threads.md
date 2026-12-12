---
id: os-threads
title: 'Threads and locks'
examStatus: unverified
estMinutes: 25
summary:
  en: 'A thread is a second cook in the same kitchen: its stack and registers are its own, while globals, the heap, open files, signal handlers, the current directory and the PID are shared. counter = counter + 1 is load–add–store, so threads lose updates; a pthread_mutex_t around the critical section fixes it. Fork gives the outputs 1 2 or 2 1, threads also 1 1 and 2 2. return ends one thread, exit or returning from main ends all of them — join first. Pass a value, never &i, and never busy-wait.'
  ru: 'Поток — второй повар на той же кухне: у него свой стек и регистры, а глобальные переменные, куча, открытые файлы и обработчики сигналов общие. `x = x + 1` — три машинных шага, поэтому два потока могут потерять обновление; mutex превращает критическую секцию в один шаг. Запуск — `pthread_create`, ожидание — `pthread_join`; не передавайте адрес меняющейся переменной цикла и не ждите в пустом цикле (busy-wait).'
  uz: 'Oqim (thread) — oʻsha oshxonadagi ikkinchi oshpaz: uning steki va registrlari oʻziniki, global oʻzgaruvchilar, heap, ochiq fayllar va signal ishlovchilari esa umumiy. `x = x + 1` uchta mashina qadami, shuning uchun ikki oqim yangilanishni yoʻqotishi mumkin; mutex kritik boʻlimni bitta qadamga aylantiradi. Ishga tushirish — `pthread_create`, kutish — `pthread_join`; oʻzgarib turgan sikl oʻzgaruvchisining manzilini bermang va boʻsh siklda kutmang (busy-wait).'
terms: [thread, race-condition, critical-section, mutex, busy-waiting, thread-pool]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:23b75f07efbc2ee1fb662bba35e35cd7e48444d16a3f5c8a2e9fb7f1b386cf71'
    pages: '1-17'
    note: 'Slide 16 Threads: one kitchen, no walls (week 9)'
  - sourceId: 'sha256:25bb9343fcaac4e8380d97c2899d1e275e51d245fa3a25bddff59fcfdb343bad'
    pages: '1-14'
    note: 'Slide 17 Thread Examples: visitor counter, pool, notepad trap, busy-wait'
  - sourceId: 'sha256:52682a2c4b401fdd742e90bf6b9ca301c4f702894ecb1ca8e4baf6d5c2eeae11'
    pages: '1'
    note: 'Syllabus week 9: threads and locks (OSTEP Ch 26–28)'
resources:
  - { title: 'OSTEP Ch. 26 — Concurrency: An Introduction', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 27 — Interlude: Thread API', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-api.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 28 — Locks', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

Week 9 is the first topic after the midterm. The scope of the final is **not announced**, but the syllabus tests this week with "find, explain and repair the data races planted in a supplied program", and the midterm asked "which outputs are possible?" for processes and semaphores. Expect the same questions with threads: what is shared, which outputs the scheduler can produce, where the lock goes, what breaks without `join`.

## A second cook in the same kitchen

Weeks 4–7 built every synchronisation tool with **processes**: `fork` builds a second kitchen, a copy of the first, and nothing is shared unless you cut a window on purpose (`shared_mem.h`). A [thread](term:thread) is a second cook walking into the **same** kitchen. What you learned keeps working; there is one new question — what is shared, and what is private?

| Private: one per cook | Shared: one copy, every cook uses it |
| --- | --- |
| the stack — every local variable ("his notepad") | every global variable |
| "where am I in the code?" — registers and the program counter | every `malloc` block |
| | every open file |
| | the signal handlers |
| | the current directory, the PID |

> [!IMPORTANT]
> Shared means **really one copy**: one `close` in one thread closes the file for all of them, a handler set by one cook is the handler of the whole kitchen, a `cd` in one thread moves every thread, and `getpid()` returns the same number in every cook.

| | processes (weeks 4–7) | threads (this week) |
| --- | --- | --- |
| make another one | `fork`: build a second kitchen, a copy of the first | start a thread: a second cook walks into the same kitchen |
| what is common | nothing, until a window is built on purpose | everything: every shelf, fridge and board |
| a cook's notes | his own, and so is everything else | his notepad (the stack) is his own |
| waiting for the end | `wait`: the owner waits for a kitchen to close | `join`: the owner waits for a cook to finish |
| a disaster | one kitchen burns down, the others cook on | one cook sets the kitchen on fire, everybody is out |
| a team | week 5's pool: operators, each in his own booth | a pool of threads: *k* cooks at one shelf of orders |

`ps -L` lists every thread of a process, one row each: all rows show the **same PID**, each has its own TID (thread ID).

## In C: three calls

```c
pthread_t t;                          /* the ticket, like a pid */
pthread_create(&t, NULL, cook, arg);  /* start a new cook: he runs cook(arg) */
/* ... main goes on with its own work ... */
pthread_join(t, NULL);                /* wait until that cook has finished */

void *cook(void *arg) {               /* the thread function: the cook's story */
    /* ... the cook's work ... */
    return NULL;
}
```

- `pthread_create` starts a thread that runs the **thread function** and ends when that function returns. `NULL` for the settings means the defaults — always, in this course.
- `void *` is a pointer to anything: the one argument you may hand to the new cook and the one value he may return.
- `pthread_join` waits like `wait` waits for a child; the second `NULL` says "I do not want his return value".
- Compile with `gcc -pthread prog.c -o prog` — the flag has been on every compile line since week 4, because `sem_t` needs it too.

The course gives you a header, **`thread.h`**, like `shared_mem.h` and `net.h`. It wraps the raw calls into two, and the `void *` casts live inside it:

```c
int orders = 0;                       /* a global: one copy for everybody */
void cook(int k) {                    /* a cook is an ordinary function that takes one int */
    printf("cook %d: pid %d, &orders = %p\n", k, getpid(), (void *)&orders);
    sleep(3);                         /* stay in the kitchen, so ps -L can see us */
}
int main(void) {
    thread_t a = thread_start(cook, 1);   /* cook 1 walks in */
    thread_t b = thread_start(cook, 2);   /* cook 2 walks in */
    thread_join(a);                       /* the owner waits for cook 1 ... */
    thread_join(b);                       /* ... and for cook 2 */
    printf("main: pid %d, &orders = %p\n", getpid(), (void *)&orders);
}
```

All three lines print the same PID and the same address of `orders`: two cooks, one PID, one address.

```question q-os-threads-001
```

## The lost update, without walls

Two threads each run `counter = counter + 1` a million times on a global `counter`; `main` starts both, joins both and prints `counter`. On the slides three runs printed 1 057 589, 1 048 011 and 1 041 047 instead of 2 000 000 — a different number every time.

Nothing new happened: `counter = counter + 1` is still three steps — **load** the number, **add** 1, **store** it back — and the scheduler can switch cooks between any two of them. That is a [race condition](term:race-condition). Only the plumbing is gone: no `shared_mem.h`, no `fork`.

```mermaid-steps Two threads run counter = counter + 1 once each, without a lock: the result is 6, not 7
flowchart TB
  s0[("counter = 5")] e1@--> s1["T1: load → reg = 5"]
  s1 e2@--> s2["T1: add → reg = 6<br/>⏱ the scheduler switches to T2"]
  s2 e3@--> s3["T2: load → reg = 5"]
  s3 e4@--> s4["T2: add, store → counter = 6"]
  s4 e5@--> s5["T1 resumes: store its reg → counter = 6"]
  s5 e6@--> s6(["two additions, counter = 6<br/>one update is lost"])
%% step: Start: counter = 5 in memory. Each thread will run the line once.
  class s1,s2,s3,s4,s5,s6 ghost
  class e1,e2,e3,e4,e5,e6 ghost
  class s0 now
%% step: T1 loads 5 into its own register (registers are private to each thread).
  class s2,s3,s4,s5,s6 ghost
  class e2,e3,e4,e5,e6 ghost
  class s0 done
  class s1 now
  class e1 hot
%% step: T1 adds 1 in its register — and the scheduler hands the CPU to T2 before the store.
  class s3,s4,s5,s6 ghost
  class e3,e4,e5,e6 ghost
  class s0,s1 done
  class s2 now
  class e2 hot
%% step: T2 loads counter from memory: it is still 5, because T1 has not stored yet.
  class s4,s5,s6 ghost
  class e4,e5,e6 ghost
  class s0,s1,s2 done
  class s3 now
  class e3 hot
%% step: T2 adds and stores: counter = 6.
  class s5,s6 ghost
  class e5,e6 ghost
  class s0,s1,s2,s3 done
  class s4 now
  class e4 hot
%% step: T1 continues where it stopped and stores the 6 from its register over T2's 6.
  class s6 ghost
  class e6 ghost
  class s0,s1,s2,s3,s4 done
  class s5 now
  class e5 hot
%% step: Two additions ran, the value grew by one. It happens only with this timing — that is why races are hard to reproduce.
  class s0,s1,s2,s3,s4,s5 done
  class s6 now
  class e1,e2,e3,e4,e5,e6 path
```

The lines that touch shared data and must not be interleaved are the [critical section](term:critical-section).

## The lock, with its own type

A [mutex](term:mutex) is week 4's `lock(L)` and `unlock(L)`, made real — a lock only threads use, so it has its own type:

| the pseudo-code | the real call |
| --- | --- |
| `L = a lock` | `pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;` |
| `lock(L)` | `pthread_mutex_lock(&lock);` |
| `unlock(L)` | `pthread_mutex_unlock(&lock);` |

With `lock(L)` / `unlock(L)` around `counter = counter + 1`, every run printed 2 000 000. The price: the run took 0.034 s instead of 0.003 s — about ten times longer, because every lock and unlock costs a little and the cooks now take turns. Same lock, same rule: one cook at the counter.

**The 0 you were told to ignore.** `sem_init(&s, 0, value)` — weeks 4–7 wrote 1 in the middle. That argument is *pshared*: 1 means the semaphore is shared between **processes**, so it must live in shared memory; 0 means it is shared by the **threads** of one process — an ordinary global is enough. Every pattern of weeks 6–7 runs on threads unchanged; from the process version only four things change: `shared_alloc` is gone (the shelf is a global), 1 becomes 0 in `sem_init`, `fork` becomes `thread_start`, `wait` becomes `thread_join`.

```question q-os-threads-002
```

## Fork or thread: which outputs?

```text
x = 0                      /* the fridge */
Cook 1:  x = 1             Cook 2:  x = 2
         print x                    print x
```

Each cook first puts his number in `x`, then prints `x`; between the two lines the other cook may run. Which two-line outputs are possible?

| | possible outputs | why |
| --- | --- | --- |
| (a) cook 2 is a **child process** (fork) | `1 2`, `2 1` | each process prints its own `x`: only which line comes first is open |
| (b) both are **threads** | `1 1`, `1 2`, `2 1`, `2 2` | `2 2`: cook 2 writes between cook 1's write and his print; `1 1`: the other way round |
| (c) threads, each cook's two lines between `lock(L)` and `unlock(L)` | `1 2`, `2 1` | each cook's two lines are one block: only the order of the blocks is open |

A copy cannot surprise you; a shared variable can. Note also **possible is not likely**: in 200 plain runs every version printed `1 2`, because the window is a few nanoseconds. Only with a short pause between the two lines did threads give `1 1` and `2 2`. An exam asks what is *possible*.

```question q-os-threads-003
```

## Join, return, exit

| | what happens |
| --- | --- |
| `join(t)` | main sleeps until cook `t` has finished, and can take the value he returned — a rendezvous with a cook |
| `return` from the thread function | ends **that cook only**; the others go on |
| `exit`, from any thread | ends the **whole process**: every other cook dies in the middle of his step |
| `main` returns | the same as `exit`: the owner locks up, whoever is still cooking |

So a `main` that starts two cooks (each sleeps 1 second, then prints "dish done") and returns without `join` prints only "closing time" — the kitchen closed first. With `join`, both "dish done" lines appear every time, then "closing time". The **blast radius** is different too: a process that crashes ends alone; a thread that crashes (or calls `exit`) ends every thread of its process.

```question q-os-threads-004
```

## The notepad trap

```text
Main:                              Cook (given a pointer p):
  for i = 0 to 3:                    sleep 1 second
    start(cook, the address of i)    return what p points to
  join the four cooks
  print what each cook saw
```

In 6 of 6 runs **all four cooks saw 4**: when the cooks looked, main's loop had long finished and left `i` at 4. Handing over the **value** of `i` gives `0 1 2 3`. The cure in C: pass the value, as `thread_start` does (it keeps a small box of its own for every cook), or give each cook one `malloc` box he owns — never the address of a variable that will change or be thrown away. The same goes for returning: a pointer to a local of the thread function points into a notepad that is gone.

## Three broken kitchens

| the bug | what you see | the fix |
| --- | --- | --- |
| no lock around `orders = orders + 1` | the lost update: a number below 2 000 000, different on every run | `lock(L)` … `unlock(L)` around the one line |
| `main` returns without `join` | the kitchen closes first: "closing time" and no "dish done" at all | `join` both cooks before `main` returns |
| a cook sleeps while he holds the lock | correct, and slow: three cooks take 3 × 5 = 15 seconds instead of 5 | sleep **outside** the lock: take the key, write, give it back, then simmer |

> [!TIP]
> A lock protects data, not time. Keep everything slow — `sleep`, waiting for the disk or the network — outside the lock; inside it, only the lines that touch the shared data. Each broken program "works for a moment", so a quick test can pass; only reading every line — who runs, who waits, when the process ends — finds the bug.

## Waiting for something: the busy-wait

```text
ready = 0                 /* a global flag */     ready = Semaphore(0)
Cook:                                              Cook:
  while ready == 0 { }                               wait(ready)
  print "ready after 3 s"                            print "ready after 3 s"
Main: sleep 3 seconds; ready = 1                   Main: sleep 3 seconds; post(ready)
```

Both versions print after 3.0 s on the clock, but the flag version used **3.005 s of CPU** — a whole CPU for three seconds, to learn nothing — and the semaphore version 0.001 s. In `ps -L` the spinning cook is `Rl` (running) at 100 % CPU, the sleeping one `Sl` at 0 %. That is [busy waiting](term:busy-waiting): checking in a loop instead of sleeping. Never check in a loop: sleep until someone posts.

**What a flag cannot do.** A waiter holds `lock(L)` and finds the shelf empty — what now? Sleeping right there keeps the key, so the cook can never put a plate on the shelf (both wait for ever). Giving the key back and then sleeping can miss a plate that arrives in between. When the condition is a **count** ("is there a plate?"), the semaphore `full` is the answer. When it is not a count ("the shelf is not empty *and* the oven is free"), we need a **condition variable** — next week.

## The pool, with threads

For three thousand clients we do not start three thousand cooks: we hire a fixed team, a [thread pool](term:thread-pool) — *k* threads that take orders from one shared shelf (the bounded buffer of week 6, with `empty`, `full` and `mutex`). The term project asks for this shape: the server serves at least 8 clients at the same time and keeps one queue of jobs.

```question q-os-threads-005
```

## Key points

- Private to a thread: its stack and registers. Shared: globals, the heap, open files, signal handlers, the current directory, the PID.
- `pthread_create` / `pthread_join` (course wrapper: `thread_start` / `thread_join`); compile with `-pthread`.
- `x = x + 1` is load–add–store: threads lose updates. A `pthread_mutex_t` around the critical section fixes it, at a cost.
- `sem_init(&s, 0, v)`: 0 = shared by threads, no shared memory needed.
- Fork: `1 2` / `2 1`; threads: also `1 1` and `2 2`; a lock removes them again.
- `return` ends one thread; `exit` or returning from `main` ends all of them — `join` first.
- Hand a thread a value or a box it owns, never `&i`. Never busy-wait: sleep on a semaphore (or, next week, a condition variable).
