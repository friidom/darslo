---
id: os-cpu-scheduling
title: 'CPU scheduling: FIFO, SJF, SRTF, priority, RR, MLFQ'
examStatus: unverified
estMinutes: 35
summary:
  en: 'While a process runs, the kernel does not; a timer interrupt lets it take the CPU back (preemption) with a context switch. Batch jobs want throughput, interactive ones want latency. Metrics: turnaround = completion − arrival, response = first run − arrival, waiting = time in the ready queue. FIFO suffers the convoy effect; SJF (non-preemptive) is optimal for average waiting but needs the future; SRTF is its preemptive form. Priority scheduling (smaller number = higher) can starve low priorities — aging fixes it. Round Robin gives each job a quantum q: q large → FIFO, q small → too many context switches. MLFQ guesses job length from the past: new jobs start on the top queue and are demoted when they use up their quantum.'
  ru: 'Пока работает процесс, ядро не работает; прерывание таймера позволяет забрать CPU (вытеснение) с переключением контекста. Пакетным задачам нужна пропускная способность, интерактивным — малая задержка. Метрики: turnaround = завершение − приход, response = первый запуск − приход, waiting = время в очереди готовых. У FIFO эффект конвоя; SJF (без вытеснения) оптимален по среднему ожиданию, но требует знать будущее; SRTF — его вытесняющий вариант. Приоритетное планирование (меньше число — выше приоритет) может «заморить» низкие приоритеты — лечится старением (aging). Round Robin даёт каждому квант q: большой q → FIFO, малый q → слишком много переключений. MLFQ угадывает длину задачи по прошлому: новые задачи стартуют в верхней очереди и опускаются, когда исчерпали квант.'
  uz: 'Jarayon ishlayotganda yadro ishlamaydi; taymer uzilishi CPU ni qaytarib olishga (siqib chiqarish) kontekst almashtirish bilan imkon beradi. Paket vazifalarga oʻtkazuvchanlik, interaktivlarga kichik kechikish kerak. Metrikalar: turnaround = tugash − kelish, response = birinchi ishga tushish − kelish, waiting = tayyorlar navbatida oʻtgan vaqt. FIFO da konvoy effekti bor; SJF (siqib chiqarishsiz) oʻrtacha kutish boʻyicha optimal, lekin kelajakni bilishni talab qiladi; SRTF — uning siqib chiqaruvchi shakli. Ustuvorlik boʻyicha rejalashtirish (kichik son — yuqori) past ustuvorliklarni och qoldirishi mumkin — aging davolaydi. Round Robin har biriga q kvant beradi: katta q → FIFO, kichik q → juda koʻp almashtirish. MLFQ vazifa uzunligini oʻtmishdan taxmin qiladi: yangi vazifalar yuqori navbatdan boshlaydi va kvantini tugatganda pastga tushiriladi.'
terms: [preemption, context-switch, turnaround-time, response-time, waiting-time, convoy-effect, shortest-job-first, srtf, starvation, round-robin, mlfq]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:de6a4d636a83ddcbe8e104cfe621d3ed9e3f449dd4abf1e15c0be7e204e47c6b'
    pages: '2-17'
    note: 'Slide 5 CPU Scheduling (week 3): metrics, FIFO, SJF, SRTF, priority, RR, MLFQ — all examples recomputed'
resources:
  - { title: 'OSTEP Ch. 7 — Scheduling: Introduction', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 8 — Scheduling: The Multi-Level Feedback Queue', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

Scheduling questions are trace tables: draw the **Gantt chart**, read completion times off its right edges, compute turnaround and waiting time. The slides call the Gantt chart "the exam method". The final's scope is **not announced**; every number in this lesson was recomputed with the course's examples (one slide average contains an arithmetic slip — see Priority).

## The problem the kernel must solve

A process runs on the **real CPU, with the real registers**. That is why it is fast — and why it is dangerous: while it runs, the kernel is not running. So who gives the CPU back? Either the process does (it makes a system call or yields), or the hardware forces it:

- An **interrupt** is a hardware signal that makes the CPU stop what it is doing and run a kernel routine (the handler) — the same idea as a signal handler, one floor down. A **timer interrupt** fires every few milliseconds.
- [Preemption](term:preemption) is taking the CPU from a process that did not ask to give it up. The process never notices; it wakes up later with its registers exactly as they were.
- A [context switch](term:context-switch) is the kernel saving one process's registers and stack pointer into that process's kernel record, restoring the next one's, and jumping.

**Two customers who want opposite things.** A compiler, a video encode, a database rebuild want **throughput** (jobs finished per hour) and do not care whether they waited 3 s to start. Your editor, a shell, a game want **latency** — key press to screen reaction, ideally under ~50 ms. Every millisecond spent switching to the editor is a millisecond the encode did not get: there is no setting that makes both happy, only a choice of whom to disappoint.

## The metrics and the Gantt chart

| metric | formula | whose number |
| --- | --- | --- |
| [Turnaround time](term:turnaround-time) | T_completion − T_arrival | the batch customer's |
| [Response time](term:response-time) | T_first run − T_arrival | the interactive customer's |
| [Waiting time](term:waiting-time) | time spent in the ready queue = turnaround − burst (no I/O) | the textbook average |
| Fairness | does everyone get a share? is anyone waiting forever? | |

A **CPU burst** is a continuous period during which a process uses the CPU; the **burst time** is the CPU time it needs.

**The exam method — a Gantt chart:** one box per stretch of CPU ownership. Completion times are the right edges, first-run times the left edges. For A 0–3, B 3–5, C 5–9 (all arriving at 0): A has turnaround 3, response 0; B 5 and 3; C 9 and 5.

We start with four lies and drop them one by one: (1) every job runs for the same time; (2) all jobs arrive at the same moment; (3) once started, a job runs to completion — no I/O; (4) the run time of each job is known.

## FIFO (FCFS) and the convoy effect

First come, first served. Bursts P1 = 24, P2 = 3, P3 = 3, arriving in the order P1, P2, P3:

```text
| P1                      | P2 | P3 |
0                         24   27   30
waiting: P1 = 0, P2 = 24, P3 = 27   → average (0 + 24 + 27) / 3 = 17
```

Arriving as P2, P3, P1 instead: P2 0–3, P3 3–6, P1 6–30 → waiting 0, 3, 6 → average **3**. The [convoy effect](term:convoy-effect): short processes stuck behind a long one hurt the average waiting and response time.

```question q-os-cpu-scheduling-001
```

## Shortest Job First (non-preemptive)

[SJF](term:shortest-job-first) runs the job with the shortest next CPU burst; once started, a job runs to the end. Bursts P1 6, P2 8, P3 7, P4 3, all arriving at 0:

```text
| P4 | P1     | P3      | P2       |
0    3        9         16         24
waiting: P1 = 3, P2 = 16, P3 = 9, P4 = 0   → (3 + 16 + 9 + 0) / 4 = 7
```

SJF is **optimal** — it gives the minimum average waiting time for a given set of processes. The difficulty is knowing the length of the next CPU request (you could ask the user…).

```question q-os-cpu-scheduling-002
```

## SRTF: Shortest Remaining Time First (preemptive SJF)

Now jobs arrive at different times, and at every arrival the scheduler compares **remaining** times; a newcomer with less left preempts the running job. Classic example — P1 (arrives 0, burst 8), P2 (1, 4), P3 (2, 9), P4 (3, 5): P1 0–1, P2 1–5, P4 5–10, P1 10–17, P3 17–26; average waiting = [(10 − 1) + (1 − 1) + (17 − 2) + (5 − 3)] / 4 = 26 / 4 = **6.5**.

The slide's second example, step by step — P1 (0, 8), P2 (4, 10), P3 (4, 3), P4 (10, 4):

```mermaid-steps SRTF: at every arrival, compare what is LEFT
flowchart LR
  s1["0–4 P1"] e1@--> s2["4–7 P3"]
  s2 e2@--> s3["7–11 P1"]
  s3 e3@--> s4["11–15 P4"]
  s4 e4@--> s5["15–25 P2"]
%% step: t = 0: only P1 has arrived (8 left). It runs.
  class s2,s3,s4,s5 ghost
  class e1,e2,e3,e4 ghost
  class s1 now
%% step: t = 4: P2 (10) and P3 (3) arrive. Remaining: P1 4, P2 10, P3 3 → P3 is shortest and preempts P1.
  class s3,s4,s5 ghost
  class e2,e3,e4 ghost
  class s1 done
  class s2 now
  class e1 hot
%% step: t = 7: P3 finishes. Remaining: P1 4, P2 10 → P1 continues.
  class s4,s5 ghost
  class e3,e4 ghost
  class s1,s2 done
  class s3 now
  class e2 hot
%% step: t = 10: P4 arrives with 4. P1 has only 1 left → no preemption; P1 finishes at 11.
  class s4,s5 ghost
  class e3,e4 ghost
  class s1,s2 done
  class s3 hot
%% step: t = 11: P4 (4) beats P2 (10): P4 11–15, then P2 15–25. Turnaround (11 + 21 + 3 + 5) / 4 = 10; waiting (3 + 11 + 0 + 1) / 4 = 3.75.
  class s1,s2,s3 done
  class s4,s5 now
  class e1,e2,e3,e4 path
```

```question q-os-cpu-scheduling-003
```

## Priority scheduling

Each process has a priority; the CPU goes to the highest one. **On the course slides a smaller number means a higher priority.** Ties go first-come, first-served. Bursts / priorities: P1 10/3, P2 1/1, P3 2/4, P4 1/5, P5 5/2, all at 0:

```text
| P2 | P5    | P1         | P3 | P4 |
0    1       6            16   18   19
waiting: P1 = 6, P2 = 0, P3 = 16, P4 = 18, P5 = 1   → 41 / 5 = 8.2
```

The danger is [starvation](term:starvation): a low-priority process can wait forever while higher ones keep arriving. **Aging** fixes it — the longer a process waits, the higher its priority grows.

**Worked example (non-preemptive):** P1 6/2, P2 10/1, P3 4/3, P4 6/2. Gantt: P2 0–10, P1 10–16, P4 16–22 (the tie P1/P4 goes to P1, first in the list), P3 22–26. Turnaround (16 + 10 + 26 + 22) / 4 = **18.5**. Waiting = 10 + 0 + 22 + 16 = 48, and 48 / 4 = **12 ms**.

> [!IMPORTANT]
> The slide prints the average waiting time of this example as 10.5, but its own terms add up to 48, and 48 / 4 = 12. In the exam, always add the terms yourself.

```question q-os-cpu-scheduling-005
```

## Round Robin

[Round Robin](term:round-robin) gives each process a small unit of CPU time, the **time quantum q** (usually 10–100 ms). When it expires, a timer interrupt preempts the process and puts it at the **end of the ready queue**. With n processes, each gets 1/n of the CPU in chunks of at most q, and nobody waits more than (n − 1)·q before its next turn.

Bursts 24, 3, 3 with q = 4:

```text
| P1 | P2 | P3 | P1 | P1 | P1 | P1 | P1 |
0    4    7    10   14   18   22   26   30
waiting: P1 = 30 − 24 = 6, P2 = 4, P3 = 7   → 17 / 3 ≈ 5.67
```

Typically a higher average turnaround than SJF, but much better **response**. The quantum is a trade-off:

- **q large → FIFO** (nobody is ever preempted).
- **q small → overhead**: q must be large compared with the context-switch time (q ~10–100 ms, a switch < 10 µs). A process needing 10 time units suffers 0 switches with q = 12, 1 with q = 6, and 9 with q = 1.

```question q-os-cpu-scheduling-004
```

## MLFQ: learning the future from the past

SJF is optimal and impossible — nobody knows a job's length in advance. The [multi-level feedback queue](term:mlfq) guesses it from the job's past:

| floor | rule | who goes here |
| --- | --- | --- |
| Queue 0 (top) | quantum 1 | brand-new processes |
| Queue 1 (middle) | quantum 2 | processes that did not finish in Q0 |
| Queue 2 (ground) | FCFS, no limit | processes that did not finish in Q1 |

- **Key rule:** always run the highest non-empty queue; go lower only when the higher ones are empty.
- A process that finishes within its quantum is done. One that uses its whole quantum without finishing is **demoted** to the next queue — the "feedback": "this process needs more time; give it a bigger slice but a lower priority".

```mermaid-steps MLFQ with the slide's queues: A (arrives 0, burst 4), B (arrives 1, burst 2)
flowchart LR
  a1["0–1 A · Q0"] e1@--> b1["1–2 B · Q0"]
  b1 e2@--> a2["2–4 A · Q1"]
  a2 e3@--> b2["4–5 B · Q1 ✓"]
  b2 e4@--> a3["5–6 A · Q2 ✓"]
%% step: t = 0: A is new and starts in Q0 with quantum 1. It uses the whole quantum (3 left) → demoted to Q1.
  class b1,a2,b2,a3 ghost
  class e1,e2,e3,e4 ghost
  class a1 now
%% step: t = 1: B arrives in Q0, the highest queue, so it runs before A. It uses its quantum (1 left) → demoted to Q1, behind A.
  class a2,b2,a3 ghost
  class e2,e3,e4 ghost
  class a1 done
  class b1 now
  class e1 hot
%% step: t = 2: Q0 is empty. Q1 holds A, B. A runs a full quantum of 2 (1 left) → demoted to Q2.
  class b2,a3 ghost
  class e3,e4 ghost
  class a1,b1 done
  class a2 now
  class e2 hot
%% step: t = 4: B needs only 1 — it finishes within its Q1 quantum at 5.
  class a3 ghost
  class e4 ghost
  class a1,b1,a2 done
  class b2 now
  class e3 hot
%% step: t = 5: only A is left, on the ground floor (FCFS): it finishes at 6. The short job B was served early — SJF behaviour without knowing lengths.
  class a1,b1,a2,b2 done
  class a3 now
  class e1,e2,e3,e4 path
```

MLFQ is shortest-job-first for people who cannot see the future — and every desktop OS is a tuned version of it.

```question q-os-cpu-scheduling-006
```

> [!TIP]
> [Lab: CPU scheduling sandbox](/lab?tool=algo&algo=sched): enter your own jobs (arrival, burst) and compare the Gantt chart and average turnaround, waiting and response times under different policies.

## Key points

- Preemption needs a timer interrupt; a context switch saves one process's registers and restores another's.
- Turnaround = completion − arrival; response = first run − arrival; waiting = turnaround − burst. Draw the Gantt chart first.
- FIFO: convoy effect (24, 3, 3 → 17; reordered → 3). SJF: optimal average waiting, needs the future (6, 8, 7, 3 → 7). SRTF: compare remaining time at every arrival (→ 6.5).
- Priority: smaller number = higher on the slides; ties FCFS; starvation → aging. Add the terms yourself (48 / 4 = 12).
- RR: quantum q, back of the queue; q large → FIFO, q small → switch overhead; better response, worse turnaround than SJF.
- MLFQ: highest queue first; a job that uses its whole quantum is demoted; new jobs start at the top.
