---
id: os-mq-shm-semaphores
title: 'Message queues, shared memory and semaphores'
examStatus: unverified
estMinutes: 35
summary:
  en: 'A message queue is a mailbox the kernel keeps: one send = one whole receive, the highest priority first, equal priorities first-in first-out, and the messages survive until the queue is removed. Shared memory maps the same bytes into several processes — fast, but the kernel steps out: no boundaries, no waiting, no protection. Two processes doing counter++ lose updates, because counter++ is LOAD, ADD, STORE and the scheduler can cut in between. The fix is mutual exclusion around the critical section. A semaphore is a never-negative counter with two atomic operations: wait (take a flag or sleep) and post (give one back or wake a sleeper). Start at 1 → a mutex; start at 0 → "A before B"; start at N → "at most N at a time"; two semaphores → take turns. In C: sem_init(&s, 1, value) in shared memory, sem_wait, sem_post, sem_destroy.'
  ru: 'Очередь сообщений — почтовый ящик в ядре: одна отправка = одно целое получение, сначала наибольший приоритет, при равных — по порядку отправки; сообщения живут, пока очередь не удалят. Разделяемая память отображает одни и те же байты в несколько процессов — быстро, но ядро устраняется: нет границ, нет ожидания, нет защиты. Два процесса, делающие counter++, теряют обновления, потому что counter++ — это LOAD, ADD, STORE, и планировщик может вклиниться между ними. Лечение — взаимное исключение вокруг критической секции. Семафор — неотрицательный счётчик с двумя атомарными операциями: wait (взять флажок или уснуть) и post (вернуть флажок или разбудить спящего). Начальное 1 → мьютекс; 0 → «A раньше B»; N → «не больше N одновременно»; два семафора → по очереди. В C: sem_init(&s, 1, value) в разделяемой памяти, sem_wait, sem_post, sem_destroy.'
  uz: 'Xabarlar navbati — yadro saqlaydigan pochta qutisi: bitta yuborish = bitta butun qabul qilish, avval eng yuqori ustuvorlik, tenglar orasida — yuborilish tartibida; xabarlar navbat oʻchirilguncha saqlanadi. Umumiy xotira bir xil baytlarni bir nechta jarayonga akslantiradi — tez, lekin yadro chetga chiqadi: chegaralar yoʻq, kutish yoʻq, himoya yoʻq. counter++ qilayotgan ikki jarayon yangilanishlarni yoʻqotadi, chunki counter++ — bu LOAD, ADD, STORE, va rejalashtiruvchi ular orasiga suqilishi mumkin. Davosi — kritik boʻlim atrofida oʻzaro istisno. Semafor — manfiy boʻlmaydigan hisoblagich, ikkita atomar amali bor: wait (bayroqcha olish yoki uxlash) va post (qaytarish yoki uxlayotganni uygʻotish). 1 dan boshlansa → mutex; 0 → «A B dan oldin»; N → «bir vaqtda N tadan koʻp emas»; ikkita semafor → navbatma-navbat. C da: umumiy xotirada sem_init(&s, 1, value), sem_wait, sem_post, sem_destroy.'
terms: [message-queue, shared-memory, race-condition, critical-section, mutual-exclusion, mutex, atomic-operation, semaphore, binary-semaphore]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:659647ab4d9cdded8af1ca7b18fceb81f6a2f5056c9a40b1355d463ad55a6432'
    pages: '3-19'
    note: 'Slide 8 IPC II: Message Queues, Shared Memory and Mutual Exclusion (week 4)'
  - sourceId: 'sha256:4dda1a5e5099965a69b6dd53ab15464e56122db0645c02a33c13d3844148c10d'
    pages: '3-13'
    note: 'Slide 9 IPC II: Semaphores (week 4)'
resources:
  - { title: 'OSTEP Ch. 31 — Semaphores', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'sem_overview(7) — Linux manual page', url: 'https://man7.org/linux/man-pages/man7/sem_overview.7.html', kind: 'article', author: 'Michael Kerrisk' }
  - { title: 'mq_overview(7) — Linux manual page', url: 'https://man7.org/linux/man-pages/man7/mq_overview.7.html', kind: 'article', author: 'Michael Kerrisk' }
---

## Why it matters for the exam

This is the week the course meets concurrency for the first time: the lost update, the trace table of a semaphore, and "which outputs are possible?" with locks and semaphores. The same tracing skills come back in every later week (threads, condition variables, deadlock). Message queues are "know what it is and when to choose it — no coding". The final's scope is **not announced**.

## Message queues: a pipe with envelopes

A pipe does not know where a message ends: writes are atomic only up to PIPE_BUF (4096 bytes on Linux), and a reader sees one byte stream. What we want: **one send = one receive, whole or not at all — and a way to say URGENT.**

- A [message queue](term:message-queue) is a list of messages kept **inside the kernel**, with a name; processes put messages in and take them out.
- A **message** is one block of bytes sent by one call; it is always received **whole**, by one call.
- A **priority** is a number the sender attaches; bigger = more urgent; the queue hands out the highest first.

For free you get boundaries (no separators or length fields), priorities (the alarm jumps the line), a POSIX name (like a FIFO, unrelated processes meet at it) and many senders → one receiver with every message whole. **POSIX** (Portable Operating System Interface) is a standard — a written promise of which system calls exist and how they behave; Linux and macOS follow it, Windows does not (use WSL).

| step | POSIX message queue | pipe / FIFO | the only difference |
| --- | --- | --- | --- |
| create / open | `mq_open("/soc3010", …)` | `mkfifo` + `open` | the name starts with `/`; size (how many messages, how big) fixed at creation |
| send | `mq_send` | `write` | + a priority number |
| receive | `mq_receive` | `read` | always one whole message, most urgent first |
| close / remove | `mq_close` / `mq_unlink` | `close` / `unlink` | the queue and its messages survive until removed |

**The rule, in two lines:** (1) `mq_receive` takes the waiting message with the **highest** priority; (2) among equal priorities, the one **sent first** comes out first. A sender may exit before the receiver starts — the messages wait in the kernel. A logger that must print errors before chatter, a job queue where paying customers go first: the priority belongs to the sender, who knows how urgent it is.

```question q-os-mq-shm-semaphores-001
```

**The older cousin — System V** (AT&T Unix, 1983) — still ships in Linux; it names a queue by an integer **key** instead of a `/name`, and the **receiver** chooses by message type.

| question | System V queue | POSIX queue | FIFO | pipe |
| --- | --- | --- | --- | --- |
| who can use it? | anyone with the key | anyone with the /name | anyone with the path | parent + children only |
| what travels? | whole messages | whole messages | bytes | bytes |
| who decides the order? | the receiver (type) | the sender (priority) | nobody: FIFO | nobody: FIFO |
| works with `\|`, `cat`, `echo >`? | no | no | yes | yes |
| data survives when everybody exits? | yes | yes | no (only the name) | no |
| end-of-data signal? | none | none | EOF | EOF |

Choose a queue when you send **records** (a log line, a job, a command), several senders share one receiver, or some messages are more urgent than others.

## Shared memory: a door in the wall, opened on purpose

Each process has its own address space. [Shared memory](term:shared-memory) asks the kernel to map **the same physical memory** into both address spaces — maybe at different addresses, but the same bytes: a region several processes can read and write directly, as if it were their own. In this course a starter library gives you `shared_alloc(size)`. **The one rule: call `shared_alloc` before `fork()`** — the child inherits the mapping, and from then on a change by one process is seen by the other, unlike every other variable, which fork copied.

**The price: nobody is watching.** With a pipe or a queue the kernel stood in the middle of every transfer; after the mapping, it steps out.

| the kernel did this for pipes and queues | with shared memory |
| --- | --- |
| kept message boundaries | no — a block of bytes; you decide the layout |
| made the reader wait until data was there | no — the reader sees whatever is there now, finished or half-written |
| handed each message to one receiver | no — everybody sees everything |
| kept two writers from mixing their data | no — two processes can change the same byte at the same time |

The shared fridge: two flatmates, one fridge, no rules. Both see one egg left, both plan an omelette — fast, convenient, and one of them is going to be wrong.

## The lost update

```c
long *counter = shared_alloc(sizeof(long));   /* seen by parent AND child */
*counter = 0;
pid_t pid = fork();
for (int i = 0; i < N; i++)
    (*counter)++;                            /* BOTH processes run this loop */
if (pid == 0) exit(0);
wait(NULL);
printf("expected %d, got %ld\n", 2 * N, *counter);
```

With a large N, about half of the additions disappear. Nobody crashes, nothing prints an error, and the result changes from run to run. The autopsy: for the CPU, `(*counter)++` is **three steps** — LOAD the value into a register, ADD 1, STORE it back — and the scheduler may stop a process between any two (on a multi-core machine the two really run at the same time).

```mermaid-steps One unlucky interleaving — the counter starts at 41
flowchart TD
  p1["parent: LOAD 41"] e1@--> c1["child: LOAD 41"]
  c1 e2@--> p2["parent: ADD → 42 (in its register)"]
  p2 e3@--> c2["child: ADD → 42 (in its register)"]
  c2 e4@--> p3["parent: STORE 42"]
  p3 e5@--> c3["child: STORE 42"]
  c3 e6@--> m[("memory: 42 — not 43")]
%% step: The parent loads 41 into its register.
  class c1,p2,c2,p3,c3,m ghost
  class e1,e2,e3,e4,e5,e6 ghost
  class p1 now
%% step: Before the parent stores anything, the child loads — and also sees 41.
  class p2,c2,p3,c3,m ghost
  class e2,e3,e4,e5,e6 ghost
  class p1 done
  class c1 hot
  class e1 hot
%% step: Each adds 1 in its OWN register: both hold 42. Memory still says 41.
  class p3,c3,m ghost
  class e4,e5,e6 ghost
  class p1,c1 done
  class p2,c2 now
%% step: The parent stores 42.
  class c3,m ghost
  class e5,e6 ghost
  class p1,c1,p2,c2 done
  class p3 now
%% step: The child stores 42 on top of it. Two increments, one result: an update is lost. Read, add, write back — and someone squeezed in between.
  class p1,c1,p2,c2,p3 done
  class c3 hot
  class m hot
  class e1,e2,e3,e4,e5,e6 path
```

A [race condition](term:race-condition) is a situation where the result depends on the timing of uncontrollable events — the order the scheduler happens to pick. Races are intermittent and hard to reproduce: a program passes every test in development and fails under production load; attackers exploit the tiny window between a security check and its use.

```question q-os-mq-shm-semaphores-002
```

## Mutual exclusion and the mutex

The [critical section](term:critical-section) is the code that touches the shared data — here the one line `(*counter)++`. [Mutual exclusion](term:mutual-exclusion) is the guarantee that while one process is inside its critical section, no other process can be inside it. A correct locking mechanism must give us:

1. **one at a time** — never two processes in the critical section together;
2. **progress** — if nobody is inside, somebody who wants to enter gets in;
3. **no one waits forever** — every waiting process gets its turn eventually;
4. **no wasted CPU** — a waiting process sleeps (state S); it does not spin in a loop checking.

A home-made flag (`while (busy) {} busy = 1;`) fails: checking and taking are two steps, and the other process can squeeze in between. We need something that **tests-and-takes in one indivisible step** and can put a process to sleep — only the OS (with the CPU's help) can offer that. [Atomic](term:atomic-operation) means indivisible: it happens completely or not at all, and nobody sees it half-done.

A [mutex](term:mutex) (mutual exclusion lock) has two operations, `lock(L)` and `unlock(L)`. Every process that touches the data follows the same rule — **lock, touch, unlock** — so one process's LOAD–ADD–STORE can no longer be cut in half.

```text
Process P1:          Process P2:
  lock(L)              lock(L)
  print("A")           print("C")
  print("B")           print("D")
  unlock(L)            unlock(L)
```

Possible outputs: **A B C D** and **C D A B** only — whoever gets the lock first prints both letters. A C B D and C A D B are impossible. (With **two** locks taken in opposite orders — P1 `lock(L1); lock(L2)`, P2 `lock(L2); lock(L1)` — each can hold one and wait for the other forever: a deadlock, week 10.)

```question q-os-mq-shm-semaphores-003
```

## Semaphores: three things a lock cannot say

A mutex has only two states, free or taken. Real programs need more:

1. **"At most 3 at a time."** A server allows 3 clients in the database at once; the 4th waits until one leaves. A lock can count only to 1.
2. **"B only after A."** The child may read the file only after the parent has written it — not sharing but **order**. With a lock, whoever comes first wins.
3. **"Take turns."** PING, PONG, PING, PONG … forever, never two PINGs in a row. A lock guarantees one at a time, not *whose* turn it is.

A [semaphore](term:semaphore) (Dijkstra) is an integer that is **never negative**, with exactly two atomic operations:

- **wait(S)** (also P, down, `sem_wait`): if S > 0, decrease it and go on; if S = 0, sleep until a flag arrives.
- **post(S)** (also V, signal, up, `sem_post`): if someone sleeps, hand the flag directly to one sleeper, who wakes up; otherwise increase S.

The drawing: the value is the number of flags in the hole; `wait` takes a flag, or the process sleeps beside the empty hole; `post` puts a flag back — or hands it straight to a sleeper. A sleeper costs no CPU: the OS wakes it.

**The trace table** — four columns, one row per step. S starts at 1, three processes P, Q, R:

| # | operation | S after | sleeping | inside |
| --- | --- | --- | --- | --- |
| 0 | (start) | 1 | — | — |
| 1 | P: wait(S) | 0 | — | P |
| 2 | Q: wait(S) | 0 | Q | P |
| 3 | R: wait(S) | 0 | Q, R | P |
| 4 | P: post(S) | 0 (flag goes to Q or R) | R | Q |
| 5 | Q: post(S) | 0 (flag goes to R) | — | R |
| 6 | R: post(S) | 1 | — | — |

**The only things you may do:** set the start value **once**; after that, only wait and post. You may not read the value to decide something — it can change the moment after you read it.

```question q-os-mq-shm-semaphores-004
```

## Three ways to use a semaphore

**Start at 1 — a lock.** One flag = one key. A semaphore that starts at 1 and is used as wait … post by the same process **is a mutex**; its value is only ever 0 or 1: a [binary semaphore](term:binary-semaphore). Same code, different start value, different program:

| P1: `wait(S); print A; print B; post(S)` · P2: `wait(S); print C; print D; post(S)` | possible outputs |
| --- | --- |
| S = 1 | only A B C D and C D A B |
| S = 2 | all six interleavings — also A C B D, A C D B, C A B D, C A D B |
| S = 0 | none — nothing is printed, both sleep forever |

**Start at N — a limit.** `S = 3`, every client does `wait(S)` … `post(S)`: at most 3 inside at once, the 4th sleeps until someone posts.

**Start at 0 — a signal ("A must happen before B").** P1: `print A; post(S)`. P2: `wait(S); print B`. The hole starts empty: if P2 comes first, its wait finds no flag and it sleeps. The only flag ever created is the one P1 puts in after printing A — so B can never come before A, whatever the scheduler does. To force **A B C**: `s1 = 0, s2 = 0`; P_A: `print A; post(s1)`; P_B: `wait(s1); print B; post(s2)`; P_C: `wait(s2); print C`.

**From a drawing to a program.** An arrow X → Y means "X must be printed before Y": one semaphore per arrow, all starting at 0; a process with two arrows coming in waits twice.

```mermaid-steps A before B and C; B and C before D — one semaphore per arrow, all start at 0
flowchart TD
  A(("A")) e1@-->|"sAB"| B(("B"))
  A e2@-->|"sAC"| C(("C"))
  B e3@-->|"sBD"| D(("D"))
  C e4@-->|"sCD"| D
%% step: All four semaphores are 0. PB waits on sAB, PC on sAC, PD on sBD — all asleep. Only PA can print.
  class B,C,D dim
  class e1,e2,e3,e4 ghost
  class A now
%% step: PA prints A, then post(sAB) and post(sAC): PB and PC wake up.
  class D dim
  class e3,e4 ghost
  class A done
  class B,C now
  class e1,e2 hot
%% step: PB and PC print in either order (A B C or A C B so far) and post sBD and sCD.
  class A,B,C done
  class D dim
  class e1,e2 path
  class e3,e4 hot
%% step: PD has waited twice — wait(sBD); wait(sCD) — and only now prints D. Possible outputs: A B C D and A C B D.
  class A,B,C done
  class D now
  class e1,e2,e3,e4 path
```

**Two semaphores — take turns.** `ping = 1, pong = 0`. P1: `wait(ping); print "ping"; post(pong)`. P2: `wait(pong); print "pong"; post(ping)`. Each side can only go after the other has handed it the flag: ping, pong, ping, pong …

```question q-os-mq-shm-semaphores-005
```

```question q-os-mq-shm-semaphores-006
```

## In C: four calls

The semaphore sits **in shared memory, next to the data it guards**, so both processes use the same one. `sem_t` is the semaphore type — you never look inside it, only pass its address.

```c
#include <semaphore.h>
struct shared {
    sem_t lock;          /* the padlock ... */
    long  counter;       /* ... and what it protects */
};

struct shared *s = shared_alloc(sizeof(struct shared));
s->counter = 0;
sem_init(&s->lock, 1, 1);    /* pshared = 1: shared by processes; value 1: open */
pid_t pid = fork();
for (int i = 0; i < N; i++) {
    sem_wait(&s->lock);      /* take the key, or sleep */
    s->counter++;            /* critical section */
    sem_post(&s->lock);      /* give the key back */
}
if (pid == 0) exit(0);
wait(NULL);
printf("expected %d, got %ld\n", 2 * N, s->counter);   /* now always 2N */
sem_destroy(&s->lock);
```

`pshared` = "shared between processes?" — 1 = yes (always, in this week's programs); books often write 0, which means threads of one process only. Compile with `gcc -o sem sem.c -pthread` (POSIX semaphores live in the POSIX threads library). macOS does not implement `sem_init` — run it on Linux (Ubuntu or a VM). Ping-pong uses two: `sem_init(&s->ping, 1, 1); sem_init(&s->pong, 1, 0);`.

## Key points

- Message queue: whole messages, highest priority first, FIFO among equals, survives until `mq_unlink`; POSIX = `/name` + sender priority, System V = integer key + receiver type.
- Shared memory: same bytes in both processes (`shared_alloc` before fork); fast, but no boundaries, no waiting, no protection.
- `counter++` = LOAD, ADD, STORE → lost updates; a race condition. Protect the critical section: one at a time, progress, no one waits forever, no busy waiting.
- Mutex: lock, touch, unlock — A B C D or C D A B only.
- Semaphore: never negative; wait takes a flag or sleeps; post returns one or wakes a sleeper. Set once, then only wait/post; never read the value.
- Start 1 = lock (binary semaphore); start N = limit; start 0 = order ("post after A, wait before B"); one semaphore per arrow; two semaphores = take turns.
- C: `sem_init(&s, 1, v)` in shared memory before fork, `sem_wait`, `sem_post`, `sem_destroy`, `-pthread`, Linux only.
