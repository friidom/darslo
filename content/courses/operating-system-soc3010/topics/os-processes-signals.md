---
id: os-processes-signals
title: 'Processes, fork, exec and signals'
examStatus: unverified
estMinutes: 30
summary:
  en: 'A program is a file; a process is the file running: registers, an address space, open files, a PID, pending signals. fork makes a copy that continues from the instruction after fork (0 in the child, the child''s PID in the parent); every topological order of the process graph is a legal output. wait buys one ordering constraint per call. A process dies by returning from main, exit(n) or a signal; an unreaped child is a zombie, an orphan is adopted by PID 1. exec replaces the program and returns only on failure. A signal''s default can be changed with signal or sigaction; SIGKILL and SIGSTOP cannot be caught; killed by signal k, the shell shows 128 + k.'
  ru: 'Программа — это файл; процесс — запущенный файл: регистры, адресное пространство, открытые файлы, PID, ожидающие сигналы. fork делает копию, которая продолжает со следующей за fork инструкции (0 в ребёнке, PID ребёнка в родителе); любая топологическая сортировка графа процессов — допустимый вывод. Каждый wait даёт одно ограничение порядка. Процесс завершается возвратом из main, exit(n) или сигналом; не «собранный» ребёнок — зомби, сироту усыновляет PID 1. exec заменяет программу и возвращается только при ошибке. Действие сигнала меняют signal или sigaction; SIGKILL и SIGSTOP перехватить нельзя; убитый сигналом k процесс даёт в shell код 128 + k.'
  uz: 'Dastur — bu fayl; jarayon — ishlayotgan fayl: registrlar, manzil fazosi, ochiq fayllar, PID, kutilayotgan signallar. fork nusxa yaratadi, u fork dan keyingi koʻrsatmadan davom etadi (bolada 0, ota-onada bolaning PID i); jarayonlar grafining har qanday topologik tartibi — toʻgʻri natija. Har bir wait bitta tartib cheklovini beradi. Jarayon main dan qaytish, exit(n) yoki signal bilan tugaydi; yigʻib olinmagan bola — zombi, yetimni PID 1 asrab oladi. exec dasturni almashtiradi va faqat xatoda qaytadi. Signal harakatini signal yoki sigaction oʻzgartiradi; SIGKILL va SIGSTOP ni ushlab boʻlmaydi; k-signal bilan oʻldirilgan jarayon shell da 128 + k kodini beradi.'
terms: [process, fork, process-graph, zombie, orphan, exec, signal, signal-handler, sigchld]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:e7a5004b4ee33dbefc90c871700b8c1e5847bbefc2da7b41b50b19562e68585a'
    pages: '8-12'
    note: 'Slide 2 Processes and Signals, Completed (week 1)'
  - sourceId: 'sha256:0935403caf459ad4ad035d68418dc7ccdb557b2ce40797eaf4487d6227939607'
    pages: '2-19'
    note: 'Slide 3 Process Control and Signals: fork rules, process graphs, wait, zombies, exec, signal, sigaction'
  - sourceId: 'sha256:1b0691d207eebcb2f6d65e1b111921d561ee54464528cab55ad07b88109694d1'
    pages: '2-3'
    note: 'Midterm Fall 2026: question style (Section A, B) — not copied'
resources:
  - { title: 'OSTEP Ch. 4 — The Abstraction: The Process', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 5 — Interlude: Process API', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-api.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

The midterm (weeks 1–7) opened with this material: a multiple-choice question about a zombie that ignores `kill -9`, and a "find the output" question about `kill -15` and `echo $?`. The final's scope is **not announced**, but the instructor's rules for every "find the output" question are worth memorising: *every printf appears immediately (no buffering); every fork succeeds*. The exam skill from the slides: **list all possible outputs, not just guess one.**

## Program and process

A **program** is a file — inert, cold, waiting. A [process](term:process) is the file running: registers, an address space, open files, a PID, and a "criminal record" (pending signals). The kernel tells two lies: every process thinks it has the CPU to itself and the memory to itself.

A process is created by `fork()`, sits in the ready queue waiting for its turn, runs when the kernel schedules it, may wait (for I/O, a child, a signal), and terminates in one of three ways: (1) receiving a signal, (2) returning from `main`, (3) calling `exit`.

## fork(): one call, two returns

[fork](term:fork) creates a new process that is a copy of the parent. It returns **0 in the child** and the **child's PID in the parent** (−1 on failure).

1. **The starting line.** The child starts executing *at the return of `fork()`*, not at `main()` — its program counter is copied from the parent.
2. **The photocopy.** The child gets a copy of the parent's memory, open file descriptors and instruction pointer. Changes in one do not affect the other.
3. **The dual path.** Any code after `fork()` runs in *both* processes unless you branch on the return value.

What `fork` actually copies: the fd table (same open files, **shared offsets** — pipes depend on this); the signal dispositions (handlers inherited); the memory image (copy-on-write: page tables copied, pages shared read-only until someone writes); the pending-signal set is **cleared** in the child. Who prints first is the scheduler's mood.

## Process graphs: the method

Nodes are key operations (`printf`, `fork`, `wait`, `exit`); a horizontal line is one process's timeline; a vertical arrow is a `fork()`; a dashed edge is a `wait()` forcing an order. **The golden rule:** every topological ordering of the graph is a legal output.

```c
write(1, "A\n", 2);
fork();
write(1, "B\n", 2);
fork();
write(1, "C\n", 2);
```

```mermaid-steps Two forks in a straight line: 4 processes, A once, B twice, C four times
flowchart LR
  a["P1: A"] e1@--> f1{{"fork"}}
  f1 e2@--> b1["P1: B"]
  f1 e3@--> b2["P2: B"]
  b1 e4@--> f2{{"fork"}}
  b2 e5@--> f3{{"fork"}}
  f2 e6@--> c1["P1: C"]
  f2 e7@--> c3["P3: C"]
  f3 e8@--> c2["P2: C"]
  f3 e9@--> c4["P4: C"]
%% step: One process, P1, prints A.
  class f1,b1,b2,f2,f3,c1,c2,c3,c4 ghost
  class e1,e2,e3,e4,e5,e6,e7,e8,e9 ghost
  class a now
%% step: The first fork: P2 is a copy of P1 and starts right after the fork — it never prints A.
  class b1,b2,f2,f3,c1,c2,c3,c4 ghost
  class e4,e5,e6,e7,e8,e9 ghost
  class a done
  class f1 now
  class e1,e2,e3 hot
%% step: Both processes print B — in any order.
  class f2,f3,c1,c2,c3,c4 ghost
  class e4,e5,e6,e7,e8,e9 ghost
  class a,f1 done
  class b1,b2 now
%% step: Both run the second fork: P1 creates P3, P2 creates P4.
  class c1,c2,c3,c4 ghost
  class e6,e7,e8,e9 ghost
  class a,f1,b1,b2 done
  class f2,f3 now
  class e4,e5 hot
%% step: All four print C. Total: 4 processes and 7 lines; any order that keeps A before the B's and each B before its own C's is legal.
  class a,f1,b1,b2,f2,f3 done
  class c1,c2,c3,c4 now
  class e1,e2,e3,e4,e5,e6,e7,e8,e9 path
```

**Fork in a loop.** `for (int i = 0; i < 3; i++) fork();` — every process alive at iteration *i* forks once: 2, then 4, then 8 processes (2ⁿ after *n* iterations).

```question q-os-processes-signals-001
```

## wait(): buying order

Two runnable processes print in whatever order the scheduler likes. `wait()` takes that choice away — but read carefully *whose* order you bought.

```c
if (fork() == 0) {
    printf("child:  I run first, always\n");
    exit(0);
}
wait(NULL);                         /* the constraint */
printf("parent: I run second, always\n");
```

The parent is **blocked** inside `wait()` until the child dies, so only one order is legal. `wait(NULL)` — the argument is where the child's exit status would be written; `NULL` says "I only want the ordering, not the status".

With two children and **one** `wait`, `wait()` returns whoever **finishes** first, not whoever was created first. Want a particular child? Name it: `waitpid(kid[0], &st, 0)`. **wait() buys one ordering constraint per call — between you and one child. It buys nothing between the children.**

`waitpid(pid, &status, options)` suspends the caller until a specific child changes state (terminates or stops) or a signal arrives; `-1` means any child, `WNOHANG` means return at once if none has finished.

```question q-os-processes-signals-002
```

## How a process dies: three ways

1. `return` from `main` (= `exit`); 2. `exit(n)`; 3. killed by a signal.

The exit status (0–255) is a **death certificate**; the kernel keeps it until the next of kin collects it.

- A [zombie](term:zombie) is a child that has exited but whose parent has not `wait`ed. It is already dead — `kill -9` changes nothing; only the parent's `wait` removes it (or the parent's own death: then PID 1 adopts and reaps it).
- An [orphan](term:orphan): the parent dies first, and the child is **adopted by PID 1** — the very first user-space process started by the kernel at boot.

In the shell, `echo $?` prints the last exit status: `exit(1)` gives **1**; a process killed by signal *k* gives **128 + k** — `kill -15` (SIGTERM) → 143, `kill -9` → 137, a segmentation fault (signal 11) → 139.

## exec: new brain, same hands

Once a new process is created with `fork()`, it can choose to run something entirely different: [exec](term:exec) replaces the program in the current process (same PID, same open files) with a new one. It **returns only if it failed** — the lines after a successful `exec` never run.

```c
printf("1. I am the original C program\n");
execlp("ls", "ls", "-l", NULL);   /* program from PATH, argv[0], argv[1], NULL */
return 1;                          /* reached only if execlp FAILED */
```

The family: `l` = arguments as a **list**, `v` = as a **vector** (array ending in `NULL`), `p` = search the **PATH** (without `p` give the exact path): `execl("/bin/date", "date", "+%T", NULL)`, `execv("/bin/echo", args)`, `execlp`, `execvp`. The argument list must end with `NULL`. fork + exec + wait is how a shell runs a command.

```question q-os-processes-signals-003
```

## Signals, properly

A [signal](term:signal) is a small message from the kernel to a process: "something happened". Each has a number and a default action — terminate, terminate with a core dump ("a photo of the screen for debugging"), stop ("pause, you can press play later"), or ignore.

| signal | # | typical source |
| --- | --- | --- |
| SIGINT | 2 | Ctrl-C (terminal) |
| SIGQUIT | 3 | Ctrl-\ |
| SIGKILL | 9 | `kill -9` — cannot be caught or ignored |
| SIGSEGV | 11 | invalid memory access |
| SIGTERM | 15 | `kill` (default) |
| SIGCHLD | 17 | child stopped or exited (default: ignore) |
| SIGSTOP | 19 | `kill -STOP` — cannot be caught or ignored |
| SIGTSTP | 20 | Ctrl-Z |

`signal(signum, handler)` changes a signal's action: `SIG_IGN` ignores it, `SIG_DFL` restores the default, `&my_handler` installs a [signal handler](term:signal-handler) — a function called with the signal number as its single `int` argument, so one function can handle several signals by branching on it. When the handler returns, control goes back to the interrupted instruction. Vocabulary: *installing* the handler, *catching* the signal, *handling* it (the handler body runs).

**SIGCHLD.** When a child stops or exits, the parent receives [SIGCHLD](term:sigchld). A handler reaps finished children so they do not stay zombies:

```c
void handle_sigchld(int sig) {
    while (waitpid(-1, NULL, WNOHANG) > 0)   /* while, not if */
        ;
}
```

Why a `while`: standard signals are **not queued**. If five children die at the same instant, the kernel may deliver only one SIGCHLD; the loop reaps every finished child, and `WNOHANG` returns at once when none is left.

**sigaction: the modern way.**

```c
struct sigaction sa;
sa.sa_handler = handle_sigint;   /* safe work only: write, _exit, or set a flag */
sigemptyset(&sa.sa_mask);        /* no extra signals blocked during the handler */
sa.sa_flags = SA_RESTART;        /* automatically restart interrupted system calls */
sigaction(SIGINT, &sa, NULL);
```

`SA_RESTART` matters for servers: without it a slow call like `accept` fails with `EINTR` when SIGCHLD arrives; with it, the call simply restarts.

```question q-os-processes-signals-004
```

## Key points

- fork: one call, two returns (0 / child PID); the child starts after the fork with a copy of memory and the fd table.
- Process graph: every topological order is a legal output; list them all.
- wait buys one ordering constraint between you and one child; `waitpid(pid, …)` names the child.
- Death: return from main, exit(n), signal. Zombie = dead, not reaped (`kill -9` cannot help). Orphan → adopted by PID 1.
- `$?`: exit(n) → n; killed by signal k → 128 + k (SIGTERM 143, SIGKILL 137, SIGSEGV 139).
- exec replaces the program and returns only on failure; l/v/p.
- SIGKILL and SIGSTOP cannot be caught. SIGCHLD handler: `while (waitpid(-1, NULL, WNOHANG) > 0)`. sigaction + SA_RESTART.
