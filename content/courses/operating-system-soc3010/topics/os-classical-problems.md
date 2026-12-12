---
id: os-classical-problems
title: 'Classical problems: readers–writers, the sleeping barber, dining philosophers'
examStatus: unverified
estMinutes: 40
summary:
  en: 'Three classical problems built from the week-6 patterns. Readers–writers: any number of readers or exactly one writer, never both. One lock is correct but slow; the lightswitch (a reader counter under a mutex: the first reader in takes the board, the last one out gives it back) lets readers share, but the writer can starve while readers keep coming. A turnstile (readers do wait then post at once; the writer holds it while it waits for the board) puts the writer next in line. Starvation is not a deadlock: the program is correct, one process is just never chosen. Judge every changed line with three questions: correct, fair, alive. The sleeping barber: customers = 0 and barber = 0 are messages, mutex = 1 is a key; a customer who finds every chair taken leaves (balking). Dining philosophers: if all five take the left fork first, a circle of waiting forms, which is a deadlock. Two fixes break circular wait: number the forks (one philosopher reaches the other way) or a doorman who seats at most four. A third fix puts the fork back with trywait and risks livelock (everyone runs, nobody eats) unless each philosopher thinks a random time before retrying.'
  ru: 'Три классические задачи, собранные из паттернов 6-й недели. Читатели–писатели: сколько угодно читателей или ровно один писатель, но никогда вместе. Один замок корректен, но медленный; «выключатель» (lightswitch: счётчик читателей под мьютексом; первый вошедший забирает доску, последний вышедший возвращает) даёт читателям читать вместе, но писатель может голодать, пока читатели идут потоком. «Турникет» (turnstile: читатель делает wait и сразу post; писатель держит его, пока ждёт доску) ставит писателя следующим в очередь. Голодание (starvation) — не взаимная блокировка: программа корректна, просто один процесс никогда не выбирают. Каждую изменённую строку проверяйте тремя вопросами: корректно, честно, живо. Спящий парикмахер: customers = 0 и barber = 0 — сообщения, mutex = 1 — ключ; клиент, увидевший, что все стулья заняты, уходит (balking). Обедающие философы: если все пятеро берут сначала левую вилку, возникает круг ожидания — взаимная блокировка. Два исправления ломают circular wait: пронумеровать вилки (один философ тянется в другую сторону) или швейцар, который сажает не больше четырёх. Третье — положить вилку обратно через trywait — грозит livelock (все бегают, никто не ест), если не ждать перед повтором случайное время.'
  uz: 'Uchta klassik masala, 6-hafta andozalaridan yigʻilgan. Oʻquvchilar–yozuvchilar: istalgancha oʻquvchi yoki aynan bitta yozuvchi, hech qachon birga emas. Bitta qulf toʻgʻri, lekin sekin; «chiroq kaliti» (lightswitch: mutex ostidagi oʻquvchilar hisoblagichi; birinchi kirgan doskani oladi, oxirgi chiqqan qaytaradi) oʻquvchilarga birga oʻqish imkonini beradi, ammo oʻquvchilar uzluksiz kelsa, yozuvchi och qoladi (starvation). «Turniket» (turnstile: oʻquvchi wait va darhol post qiladi; yozuvchi doskani kutayotganda uni ushlab turadi) yozuvchini navbatda keyingi qiladi. Och qolish oʻzaro bloklanish emas: dastur toʻgʻri, faqat bitta jarayon hech qachon tanlanmaydi. Har bir oʻzgartirilgan qatorni uchta savol bilan tekshiring: toʻgʻrimi, adolatlimi, tirikmi. Uxlayotgan sartarosh: customers = 0 va barber = 0 — xabarlar, mutex = 1 — kalit; barcha stullar band boʻlsa, mijoz ketadi (balking). Tushlik qilayotgan faylasuflar: beshalasi avval chap vilkani olsa, kutish doirasi hosil boʻladi — oʻzaro bloklanish. Ikki tuzatish circular wait ni buzadi: vilkalarni raqamlash (bitta faylasuf teskari tomonga choʻziladi) yoki koʻpi bilan toʻrttasini oʻtqazadigan eshik ogʻasi. Uchinchisi — trywait bilan vilkani qaytarib qoʻyish — livelock xavfini tugʻdiradi (hamma harakatda, hech kim ovqatlanmaydi), agar har kim qayta urinishdan oldin tasodifiy vaqt kutmasa.'
terms: [readers-writers, lightswitch, turnstile, starvation, categorical-exclusion, sleeping-barber, balking, dining-philosophers, deadlock, trywait, livelock]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:43965a83d8b16861a8c08fae5b04e0045b4af308ef704c42afc30ce4fbe3c26b'
    pages: '2-16'
    note: 'Slide 14 Synchronisation II: Readers and Writers, The Barber (week 7)'
  - sourceId: 'sha256:f575cbe192bbf6701b6081228cd86f86e3ff423149d6011b09efea12b1fefe4f'
    pages: '2-6'
    note: 'Slide 15 Synchronisation II: The Round Table (week 7). Deadlock and sharing claims re-checked by trying every interleaving'
resources:
  - { title: 'The Little Book of Semaphores (Downey): readers–writers, barbershop, dining philosophers', url: 'https://greenteapress.com/wp/semaphores/', kind: 'article', author: 'Allen B. Downey' }
  - { title: 'OSTEP Ch. 31: Semaphores (reader–writer locks, dining philosophers)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'Dining philosophers problem', url: 'https://en.wikipedia.org/wiki/Dining_philosophers_problem', kind: 'article', author: 'Wikipedia' }
  - { title: 'Sleeping barber problem', url: 'https://en.wikipedia.org/wiki/Sleeping_barber_problem', kind: 'article', author: 'Wikipedia' }
---

## Why it matters for the exam

Week 7 puts the week-6 patterns to work on three problems that every OS course knows by name. The exam skills are the paper ones. You trace a semaphore table one row at a time. You judge a moved line with three questions: is it **correct**, is it **fair**, is it **alive**? And you say which condition of deadlock a fix breaks. The final's scope is **not announced**. Every "can it deadlock?" and "can they share?" claim below was re-checked by trying every interleaving.

## Readers and writers: the chalkboard

The menu is on a chalkboard. Guests (**readers**) only look at it; the cook (the **writer**) rewrites it. Any number of guests can read at once. But a guest who reads while the cook is halfway through a price reads half a price. This is the [readers–writers problem](term:readers-writers):

> **Any number of readers, or exactly one writer — never both.**

| at the board now | a reader arrives | the writer arrives |
| --- | --- | --- |
| nobody | goes in | goes in |
| readers | goes in (they share) | waits |
| the writer | waits | waits |

**One lock is correct, but slow.** `board = Semaphore(1)` for everybody keeps the cook alone. But three readers who need 2 s each now take 6 s instead of 2 s: they wait for each other for nothing.

### The lightswitch

```text
board = Semaphore(1)    mutex = Semaphore(1)    readers = 0

Writer:                        Reader:
  wait(board)                    wait(mutex)
  rewrite the menu               readers = readers + 1
  post(board)                    if readers == 1: wait(board)   /* first in */
                                 post(mutex)
                                 read the menu
                                 wait(mutex)
                                 readers = readers - 1
                                 if readers == 0: post(board)   /* last out */
                                 post(mutex)
```

This is the [lightswitch](term:lightswitch). The first reader into the room turns the light on: it takes the board for **all** readers. The last one out turns it off by giving the board back. `readers` is a shared counter, so it needs its own key, `mutex`.

> [!TIP]
> The first reader can fall asleep on `board` **while holding `mutex`**. Week 6 said never to sleep with the key, so why is this allowed? The only other process that holds `board` is the writer, and the writer never asks for `mutex`. No circle of waiting can form. The readers queued behind it on `mutex` are exactly the ones who must not get in while the cook writes.

```question q-os-classical-problems-001
```

## Starvation and the turnstile

With the lightswitch, a new reader walks straight in while at least one reader is inside: `readers` is already above 0, so it never touches `board`. If the readers keep overlapping, `readers` never drops to 0 and the writer never gets the board. The slide measured it: **24 reads, 0 writes**, and the cook waited up to 10.0 s, the whole run.

> [!IMPORTANT]
> [Starvation](term:starvation) is not a deadlock. In a deadlock nobody moves. In starvation everybody else moves, and one process is simply never chosen. The program is still correct.

The cure is a [turnstile](term:turnstile), a gate that the writer can lock behind itself:

```text
turnstile = Semaphore(1)   board = Semaphore(1)   mutex = Semaphore(1)   readers = 0

Writer:                        Reader:
  wait(turnstile)                wait(turnstile)   /* pass the gate ...      */
  wait(board)                    post(turnstile)   /* ... and open it again  */
  rewrite the menu               (the lightswitch, exactly as before)
  post(turnstile)
  post(board)
```

```mermaid-steps The turnstile: the waiting cook locks the gate behind him
flowchart LR
  R1["Reader R1"] e1@-->|"holds"| B(("board"))
  W["Writer W"] e2@-->|"holds"| T(("turnstile"))
  W e3@-.->|"waits for"| B
  R2["Reader R2"] e4@-.->|"waits for"| T
%% step: R1 passed the gate (wait, post at once) and, as the first reader, took the board. It is reading.
  class e2,e3,e4 ghost
  class R1,B now
  class e1 now
%% step: W arrives: wait(turnstile) succeeds, so W holds the gate. Then wait(board): R1 has it, so W sleeps, still holding the gate.
  class e4 ghost
  class W hot
  class e1,e2,e3 hot
%% step: R2 arrives: wait(turnstile), and R2 sleeps. Without the gate, R2 would have walked straight in (readers > 0), which is how the cook starved.
  class R2 hot
  class e1,e2,e3,e4 hot
%% step: R1 leaves: readers drops to 0, so it posts board. W wakes up and rewrites the menu.
  class R1 dim
  class e1 dim
  class W now
  class e2,e3 path
  class e4 hot
%% step: W posts the turnstile (R2 passes the gate) and then the board (R2, the first reader again, takes it). Readers share again until the next writer comes.
  class R1,W dim
  class e1,e2,e3 dim
  class R2 done
  class e4 done
```

Measured with the turnstile: 14–18 reads and 2–3 writes per run, and the writer waits at most 2.0 s. The readers still share whenever no writer is waiting.

```question q-os-classical-problems-002
```

### Move one line: correct, fair, alive

The slide moves one line of the turnstile version at a time and asks the same three questions.

| version | correct? (no reader with the writer) | fair? (the writer gets in) | alive? (no deadlock) |
| --- | --- | --- | --- |
| one lock for everybody | yes | yes | yes, but readers never share |
| lightswitch | yes | **no**: the writer can starve | yes |
| lightswitch + turnstile | yes | yes | yes |
| A: the writer opens the gate **before** it gets the board | yes | **no**: starvation again | yes |
| B: the reader takes `mutex` **before** the gate | yes | — | **no**: a deadlock |

Variant B freezes in four steps:

1. R1 is reading.
2. W takes the turnstile and sleeps on `board`.
3. R2 takes `mutex` and sleeps on the turnstile.
4. R1, leaving, sleeps on `mutex`.

The circle closes: W waits for R1 (board), R1 waits for R2 (mutex), and R2 waits for W (turnstile).

> [!TIP]
> "A lock says who may; fairness says who next." Correctness and fairness are separate questions. A version can pass one and fail the other.

```question q-os-classical-problems-003
```

```question q-os-classical-problems-004
```

## Categorical exclusion: one bathroom

The café has one bathroom. It holds staff or customers, never both, and never more than three people. This is [categorical exclusion](term:categorical-exclusion): whole categories keep each other out. It needs no new bricks. Two lightswitches, one per category, share the **same** `room`, and inside it a **limit** of 3 counts the places:

```text
room   = Semaphore(1)   /* the empty bathroom            */
limit  = Semaphore(3)   /* three places inside           */
mutexC = Semaphore(1)   /* guards the customers' counter */
customers = 0

Customer:
  wait(mutexC)
  customers = customers + 1
  if customers == 1: wait(room)    /* first in: the room is ours */
  post(mutexC)
  wait(limit)                      /* one of the three places    */
  use the bathroom
  post(limit)
  wait(mutexC)
  customers = customers - 1
  if customers == 0: post(room)    /* last out: give it back     */
  post(mutexC)

Staff: the mirror image with mutexS and staff, over the same room and limit.
```

Take the **category first, the place second**. In the other order, a customer can keep one of the three places while it sleeps on `room`. Staff who arrive then wait for places that nobody is using. Holding one thing while you wait for another is how every deadlock starts.

## The sleeping barber

A barber shop has one barber, one barber's chair and `CHAIRS` waiting chairs. With no customers, the barber sleeps. A customer who finds every waiting chair taken leaves. That is called [balking](term:balking). This is the [sleeping barber](term:sleeping-barber) problem:

```text
CHAIRS = 2       waiting = 0
mutex     = Semaphore(1)   /* a key: guards waiting               */
customers = Semaphore(0)   /* a message: "a customer is here"     */
barber    = Semaphore(0)   /* a message: "next!"                  */

Customer:                              Barber:
  wait(mutex)                            loop {
  if waiting == CHAIRS:                    wait(customers)    /* sleep until someone comes */
      post(mutex); leave                   wait(mutex)
  waiting = waiting + 1                    waiting = waiting - 1
  post(mutex)                              post(mutex)
  post(customers)                          post(barber)       /* "next!" */
  wait(barber)                             cut hair
  get a haircut                          }
```

> [!TIP]
> Start value 0 is a message; start value 1 is a key. `customers` and `barber` carry news from one process to the other. `mutex` only keeps two processes from changing `waiting` at once.

A trace with **one** waiting chair (`CHAIRS = 1`). Each value is the value after the step; FIFO wake-up order is assumed.

| step | who | what happens | waiting | customers | barber | asleep |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | — | start | 0 | 0 | 0 | — |
| 1 | Barber | `wait(customers)`: nobody, so he sleeps | 0 | 0 | 0 | Barber (customers) |
| 2 | C1 | sits down, `post(customers)` wakes the barber, `wait(barber)` | 1 | 0 | 0 | C1 (barber) |
| 3 | Barber | next!: `waiting − 1`, `post(barber)` wakes C1 | 0 | 0 | 0 | — (C1 in the chair) |
| 4 | C2 | sits down, `post(customers)`, `wait(barber)` | 1 | 1 | 0 | C2 (barber) |
| 5 | C3 | finds `waiting == 1 == CHAIRS`: leaves | 1 | 1 | 0 | C2 (barber) |
| 6 | Barber | `wait(customers)`, next!: wakes C2 | 0 | 0 | 0 | — |
| 7 | Barber | `wait(customers)`: sleeps again | 0 | 0 | 0 | Barber (customers) |

**Swap the customer's two lines** (`wait(barber)` before `post(customers)`) and the very first customer freezes the shop. The customer waits for "next!" before telling the barber it is there. The barber waits for a customer. Each waits for a post that only the other can make, after its own `wait`. That is a deadlock on every run. On the slide, `timeout 5 ./barber_swapped` printed exit code **124**, which means `timeout` had to kill it, and `ps` showed every process in state `S` (asleep, using no CPU).

Run *k* barbers with the same program and you get a process pool, like the server of week 5.

```question q-os-classical-problems-005
```

```question q-os-classical-problems-006
```

## The dining philosophers

[Dijkstra's 1965 puzzle](term:dining-philosophers): five philosophers sit at a round table with five plates and **one fork between each pair**. Each one thinks, eats, thinks, eats, and needs **both** neighbours' forks to eat.

```text
fork[0..4] = Semaphore(1)     /* one per fork */

Philosopher i:
  loop {
    think
    wait(fork[i])             /* the left fork  */
    wait(fork[(i+1) % 5])     /* the right fork */
    eat
    post(fork[(i+1) % 5])
    post(fork[i])
  }
```

`%` is the remainder: for P4, `(4+1) % 5 = 0`, so its right fork is fork 0, which is P0's left one.

```mermaid-steps Stop the dinner: five steps, then nobody can ever eat
flowchart LR
  P0["P0"] w0@-.->|"wants F1"| P1["P1"]
  P1 w1@-.->|"wants F2"| P2["P2"]
  P2 w2@-.->|"wants F3"| P3["P3"]
  P3 w3@-.->|"wants F4"| P4["P4"]
  P4 w4@-.->|"wants F0"| P0
%% step: Five forks, all free: every fork semaphore is 1. Everybody is thinking.
  class w0,w1,w2,w3,w4 ghost
%% step: Each philosopher runs the first line, wait(fork[i]), and takes its left fork: P0 takes F0, P1 takes F1, …, P4 takes F4. Every fork is now 0.
  class w0,w1,w2,w3,w4 ghost
  class P0,P1,P2,P3,P4 now
%% step: Each runs the second line, wait(fork[(i+1) % 5]). Its right fork is its right neighbour's left fork: P0 wants F1 (P1 has it), …, P4 wants F0 (P0 has it). All five sleep.
  class w0,w1,w2,w3,w4 hot
  class P0,P1,P2,P3,P4 now
%% step: A circle: each one holds what the next one needs. All four conditions hold (mutual exclusion, hold and wait, no preemption, circular wait), so nobody can ever eat. That is a deadlock.
  class w0,w1,w2,w3,w4 hot
  class P0,P1,P2,P3,P4 hot
%% step: Fix 1, number the forks. P4 asks for the LOWER fork first, which is F0, not F4. P0 has F0, so P4 sleeps holding nothing. F4 stays free, so P3 takes it and eats. The circle is broken.
  class w0,w1,w2 dim
  class P0,P1,P2 dim
  class w4 hot
  class P4 hot
  class w3 path
  class P3 done
```

Five steps are enough to stop the dinner: each philosopher holds its left fork and waits for one that its neighbour holds. The dinner can also go well for a while. P0 runs `wait(fork[0])`, `wait(fork[1])` and eats, and P2 can eat at the same time with forks 2 and 3.

### Three fixes

**Fix 1: number the forks.** Every philosopher takes the **lower-numbered** fork first:

```text
lo = min(i, (i+1) % 5)     hi = max(i, (i+1) % 5)
wait(fork[lo]); wait(fork[hi]); eat; post(fork[hi]); post(fork[lo])
```

For P0 to P3 the lower fork is the left one. P4's left is fork 4 and its right is fork 0, so it takes **fork 0 first**: one philosopher reaches the other way. A circle would need somebody who holds a higher fork while it waits for a lower one, and nobody does. Whoever holds the highest taken fork waits only for an even higher one, which is free, so it eats. The same idea comes back after the midterm as [lock ordering](term:lock-ordering) (week 11).

**Fix 2: the doorman.** Add `seats = Semaphore(4)`. A philosopher does `wait(seats)` before the forks and `post(seats)` after them. With at most four at the table and five forks, at least one of them can always get both forks. A circle needs all five, and the doorman never lets the fifth sit down. This is week 6's limit, set one below the danger.

**Fix 3: put it back.** Take the left fork. Then try the right one with [trywait](term:trywait) (`sem_trywait`: take the flag if it is free, otherwise return at once with −1 and never sleep). If the right fork is busy, put the left one back. Nobody can be stuck holding a fork while it waits.

| fix | which condition it breaks (the slide's view) | measured on the slide |
| --- | --- | --- |
| 1: number the forks | circular wait | no freeze in 5 of 5 runs, **but not fair**: P3 ate 93–95 % of all meals |
| 2: the doorman (`seats = 4`) | circular wait | no freeze in 5 of 5 runs, and the fairest: each ate 1.02–1.17 million times (a spread of 5–9 %) |
| 3: put it back (`trywait`) | no preemption: you preempt yourself | the price is [livelock](term:livelock) |

> [!IMPORTANT]
> Two fixes, one condition. Fixes 1 and 2 still **allow hold and wait**: a philosopher keeps one fork while it waits for the other. Only the circle is gone. A fourth way, "take both or none", would break hold and wait, but it needs a bigger program and the slide does not show it.

**Livelock** is the opposite of asleep. Everybody keeps moving: take, fail, put back, take, fail. Nobody eats. `ps` shows the processes as `R` (running), not `S` (asleep). The cure: do not retry at once. Each philosopher thinks a little first, and each for a **different, random** time, so they stop moving in step.

```question q-os-classical-problems-007
```

```question q-os-classical-problems-008
```

```question q-os-classical-problems-009
```

```question q-os-classical-problems-010
```

## Key points

- Readers–writers: any number of readers **or** one writer. The lightswitch: a counter under `mutex`, where the first reader in does `wait(board)` and the last one out does `post(board)`.
- The lightswitch lets readers share but can **starve** the writer. A turnstile fixes it: readers do `wait(turnstile); post(turnstile)`, and the writer holds it while it waits for the board.
- Starvation ≠ deadlock: in starvation the program is correct and others move; in a deadlock nobody moves. Check every moved line for **correct, fair, alive**.
- Categorical exclusion: two lightswitches over one `room`, plus a `limit`. Take the category first, then the place.
- Sleeping barber: `customers = 0` and `barber = 0` are messages, `mutex = 1` is a key; full chairs mean the customer leaves (balking). Announce yourself (`post(customers)`) **before** you wait for "next!".
- Dining philosophers: all take the left fork, which gives a circle and a deadlock. Numbered forks and the doorman (`N − 1` seats) break circular wait but keep hold and wait. Put-it-back with `trywait` risks livelock (`ps` shows `R`); retry after a random pause.
