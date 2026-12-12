---
id: os-sockets-servers
title: 'Sockets and concurrent servers'
examStatus: unverified
estMinutes: 35
summary:
  en: 'A socket is one end of a two-way byte stream between processes, possibly on different machines; the OS gives it to you as a file descriptor. The IP address finds the machine, the port finds the process. The server calls listen (socket + bind + listen) and accept, which sleeps until a client connects and returns a new descriptor for that call; the client calls connect. After that it is read, write, close, and read returning 0 means the peer hung up. TCP keeps bytes reliable and in order but not message boundaries, so messages need framing (e.g. one line = one message). The OS answers the phone for a busy server and keeps callers in the listen queue. Server designs: one client at a time (everyone waits for those in front), a process per client (fork; the parent closes C, the child closes L and exits, a SIGCHLD handler reaps zombies; children do not share memory), a pool of N processes all sleeping in accept (client N+1 waits), and select/poll (one process watching many descriptors).'
  ru: 'Сокет — один конец двустороннего потока байтов между процессами, возможно на разных машинах; ОС выдаёт его как файловый дескриптор. IP-адрес находит машину, порт — процесс. Сервер вызывает listen (socket + bind + listen) и accept, который спит до подключения клиента и возвращает новый дескриптор для этого звонка; клиент вызывает connect. Дальше — read, write, close, а read, вернувший 0, значит, что собеседник положил трубку. TCP доставляет байты надёжно и по порядку, но не сохраняет границы сообщений, поэтому нужна разметка (например, одна строка = одно сообщение). Пока сервер занят, ОС сама отвечает на звонки и держит клиентов в очереди listen. Архитектуры: по одному клиенту (каждый ждёт всех перед собой), процесс на клиента (fork; родитель закрывает C, ребёнок закрывает L и завершается, обработчик SIGCHLD собирает зомби; память у детей своя), пул из N процессов, спящих в accept (клиент N+1 ждёт), и select/poll (один процесс следит за многими дескрипторами).'
  uz: 'Soket — jarayonlar orasidagi ikki tomonlama bayt oqimining bir uchi, ehtimol turli mashinalarda; OT uni fayl deskriptori sifatida beradi. IP manzil mashinani, port esa jarayonni topadi. Server listen (socket + bind + listen) va accept ni chaqiradi; accept mijoz ulanguncha uxlaydi va shu qoʻngʻiroq uchun yangi deskriptor qaytaradi; mijoz connect ni chaqiradi. Keyin — read, write, close, read 0 qaytarsa, suhbatdosh goʻshakni qoʻygan boʻladi. TCP baytlarni ishonchli va tartib bilan yetkazadi, lekin xabar chegaralarini saqlamaydi, shuning uchun belgilash kerak (masalan, bitta qator = bitta xabar). Server band boʻlsa, OT oʻzi javob beradi va mijozlarni listen navbatida ushlab turadi. Arxitekturalar: bir vaqtda bitta mijoz (har kim oldidagilarni kutadi), har mijozga jarayon (fork; ota-ona C ni, bola L ni yopadi va tugaydi, SIGCHLD ishlovchisi zombilarni yigʻadi; bolalarning xotirasi alohida), accept da uxlayotgan N ta jarayon puli (N+1-mijoz kutadi) va select/poll (bitta jarayon koʻp deskriptorni kuzatadi).'
terms: [socket, port, listening-socket, listen-queue, message-framing, unix-domain-socket, process-pool, zombie]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:286b9d6e1ee91bbd3cfac1bc72c1674cba16609421b67d94431dc9dad31c5fec'
    pages: '3-16'
    note: 'Slide 10 IPC III: Sockets (week 5)'
  - sourceId: 'sha256:4854c2ef8fb27d7c7750f0017df3bc91e418a96dd5a30b676dcef7f3a210183e'
    pages: '2-15'
    note: 'Slide 11 IPC III: Concurrent Servers (week 5)'
resources:
  - { title: 'Beej''s Guide to Network Programming', url: 'https://beej.us/guide/bgnet/', kind: 'article', author: 'Brian Hall' }
  - { title: 'socket(7) — Linux manual page', url: 'https://man7.org/linux/man-pages/man7/socket.7.html', kind: 'article', author: 'Michael Kerrisk' }
---

## Why it matters for the exam

Sockets put everything from weeks 1–4 together: descriptors, fork, closing what you do not use, zombies and SIGCHLD, private memory after fork. The exam-style exercises from the slides — "when does each client get its reply?", "who holds which descriptor after fork?", "which outputs are possible from a byte stream?" — are tracing problems. The final's scope is **not announced**.

## The last branch of the IPC tree

| mechanism | what travels | where | who can talk |
| --- | --- | --- | --- |
| pipe (week 3) | one way, bytes | same machine | a parent and its children |
| FIFO (week 3) | one way, bytes | same machine | any process that knows the path |
| message queue (week 4) | whole messages | same machine | any process that knows the name |
| shared memory (week 4) | no messages: the same bytes | same machine | processes that share it |
| **socket** | **two ways, bytes** | **any machine in the world** | any process that knows the address |

A new job for the OS: with a socket, **two operating systems cooperate** — yours hands the bytes to the network, the other delivers them to the right process. Every web page, chat message, online game and database query goes through a socket.

## What is a socket?

Think of a telephone:

- A [socket](term:socket) is one end of a conversation between two processes — the phone on your desk. The OS creates it and gives it to you as a **file descriptor**.
- A **connection** is two sockets joined together — the call: a **two-way** stream of bytes (a pipe could only do one direction).
- The **server** waits to be called (a shop by its phone); the **client** calls (the customer who dials).

**The address.** The **IP address** finds the machine (`192.168.1.7`); the [port](term:port) (0–65535) finds the process on that machine, like an apartment number. `localhost` (`127.0.0.1`) is this same machine — client and server on one laptop. Usual tenants: 22 ssh, 80/443 web servers, 5432 PostgreSQL; ports below 1024 only for the administrator. The OS keeps a table **port → process**; two processes cannot own the same port — the second is told `Address already in use`. **TCP** is the kind of connection used here: reliable and in order — nothing lost, nothing swapped.

## A phone call in pseudo-code

```text
Server (the shop):                      Client (the customer):
  L = listen(5000)    /* install a phone */  C = connect("shop-address", 5000)  /* dial */
  C = accept(L)       /* wait for a ring */  write(C, "Ali")                    /* talk */
  name = read(C)      /* listen */           reply = read(C)                    /* listen */
  write(C, "hello " + name)                  print(reply)       /* hello Ali */
  close(C)            /* hang up */          close(C)
```

Only **three new verbs**: `listen`, `accept`, `connect`. After that it is `read`, `write`, `close` — the calls you used on files, pipes and FIFOs. **The server must start first**: a client that dials where nobody is listening gets `Connection refused` at once.

**Who sleeps when?** `accept` sleeps until a client connects; `read` sleeps until bytes arrive — a sleeper uses no CPU (state S), exactly like a reader on an empty pipe. When one side closes, the other side's `read` returns **0** — end of file, the same signal as a pipe whose writers are all gone.

## Two kinds of socket in a server

| descriptor | what it is |
| --- | --- |
| 0, 1, 2 | stdin, stdout, stderr |
| 3 | `L = listen(5000)` — the **listening socket**, the reception phone |
| 4 | `C1 = accept(L)` — private line to client A |
| 5 | `C2 = accept(L)` — private line to client B |

The [listening socket](term:listening-socket) never carries a byte of conversation; its only job is to receive new calls (a shop has one public number). Every `accept` returns a **new connection socket**: a private line to exactly one client — two clients, two lines, and their bytes never mix. Descriptors are handed out as in week 3: **the lowest free number**.

**What the OS really does behind the three verbs:**

| our verb | real system calls | what the OS does |
| --- | --- | --- |
| `listen(5000)` | `socket()`, `bind()`, `listen()` | creates the phone (a descriptor), writes "port 5000 → this process" in its table, switches the phone on and starts a waiting queue |
| `accept(L)` | `accept()` | takes the first caller out of the queue and returns a new descriptor for the call; sleeps if the queue is empty |
| `connect(host, 5000)` | `socket()`, `connect()` | creates the client's phone; the two OSes exchange three short messages ("hello?" — "hello, I hear you" — "good"): the call exists |

The [listen queue](term:listen-queue): while the server is busy with one client, **the OS answers the phone for you** and keeps new callers on hold — they are connected, but nobody is talking to them yet. In this course the five calls are packed into a helper, `net.h` (like `shared_mem.h`): `server_listen(port)`, `server_accept(L)`, `client_connect(host, port)`, `read_line(c, buf, size)` — each returns a descriptor or reads one whole line. On error it prints `bind: Address already in use` (the server is already running) or `connect: Connection refused` (no server there).

```c
/* echo_server.c — sends back whatever a client says. One client at a time. */
int L = server_listen(5000);                 /* the reception phone */
while (1) {
    int c = server_accept(L);                /* sleeps until a client calls */
    char buf[100]; ssize_t n;
    while ((n = read(c, buf, sizeof buf)) > 0)   /* 0 = client hung up */
        write(c, buf, n);                        /* send it back */
    close(c);                                /* hang up this call */
}
```

```question q-os-sockets-servers-002
```

## A socket is a stream of bytes

The client does `write(C, "HELLO"); write(C, "WORLD"); close(C)`; the server does one `n = read(C, buf, 100)` and prints it.

| server prints | possible? |
| --- | --- |
| `HELLOWORLD` | yes — both writes arrived before the read |
| `HELLO` | yes — the read ran between the two writes |
| `HEL` | yes — the network may deliver a message in pieces |
| `WORLDHELLO` | **no** — TCP never changes the order |

TCP keeps bytes in order, but **not** where one `write` ended — exactly like a pipe. So the program must mark the boundaries itself: [message framing](term:message-framing) — for example one line = one message (`read_line` reads up to `\n`), or a length in front of every message.

```question q-os-sockets-servers-001
```

**Unix domain sockets** are the same phone inside one machine: the same verbs, but the bytes never leave the OS (faster than `localhost`), the address is a file path and the OS decides who may call by file permissions. Unlike a FIFO — where all writers are mixed into one stream — every client gets its own private line. Docker (`/run/docker.sock`), PostgreSQL and MySQL local clients, and the display server of your desktop use them.

## Many clients at once: four designs

**A server is judged by what happens to the second client.**

**Design 1 — one operator, one client at a time.** `loop: C = accept(L); serve(C); close(C)`. Three clients A, B, C connect at the same moment and every request needs 2 seconds: replies after **2, 4 and 6 s** — every client pays for all the clients in front of it (with 100 clients the last waits 200 s). While A is served, B and C are **connected and in the OS's listen queue** — their `connect` returned at once, they even sent their names; the server has simply not called `accept` yet. And the CPU is idle: the server sleeps (a real server would wait for a disk or a database). If client A connects and then goes to lunch without sending anything, B is on hold for the whole lunch.

**Design 2 — a new process for every client.**

```text
L = listen(5000)
loop forever:
    C = accept(L)
    if fork() == 0:      /* child: the operator */
        close(L)
        serve(C)
        close(C)
        exit
    close(C)             /* parent: the receptionist */
```

The parent only accepts; every client gets its own child, and the OS scheduler runs them at the same time (on 4 cores, really in parallel). `fork` copies the descriptor table, so the child inherits the open call C — and also L.

```mermaid-steps After fork, who holds what? The sacred rule of closing, again
flowchart LR
  PL["parent: 3 = L (listening)"] e1@--> S1(("port 5000"))
  PC["parent: 4 = C (the call)"] e2@--> S2(("client A"))
  CL["child: 3 = L"] e3@--> S1
  CC["child: 4 = C"] e4@--> S2
%% step: Right after accept: the parent holds L (3) and the new call C (4).
  class CL,CC ghost
  class e3,e4 ghost
  class PL,PC now
  class e1,e2 hot
%% step: Right after fork: the child has an exact copy of the table — both processes hold both sockets.
  class PL,PC,CL,CC now
  class e1,e2,e3,e4 hot
%% step: The parent closes C — the child is talking to that client. The child closes L — it will never accept.
  class PL,CC now
  class PC,CL dim
  class e2,e3 dim
  class e1,e4 hot
%% step: The child serves the client and exits; its close(C) is now the LAST one, so the client's read returns 0. The parent is back at accept with only L.
  class PL now
  class PC,CL,CC dim
  class e2,e3,e4 dim
  class e1 path
```

A call ends only when **everyone** holding it has closed it. **Three broken servers:**

| bug | what you see | fix |
| --- | --- | --- |
| X — the parent never closes C | leaked descriptors: 4, 5, 6 … around the 1020th client `Too many open files` and accept fails; clients never see the end of the call | `close(C)` in the parent |
| Y — the child never exits | after serving, the child falls back into the loop and calls accept itself — the children become receptionists and fork again; `ps` shows the servers multiplying | `exit` at the end of the child |
| Z — nobody waits for the children | finished children that nobody collected: [zombies](term:zombie), `<defunct>`, state Z | a SIGCHLD handler with `while (waitpid(-1, NULL, WNOHANG) > 0);` |

The C server starts by installing that zombie collector with `sigaction` (`SA_RESTART`, so `accept` is restarted after the signal), then runs exactly the loop above.

**The visitor counter.** A global `visitors = 0`; the **child** does `visitors = visitors + 1` and replies "you are visitor N". Ali, then Vali, then Sami connect one after another — each sees **visitor 1**: fork gives the child a copy of all memory, the child adds 1 to its own copy and exits, and the parent's `visitors` is still 0 when the next child is born. The price of Design 2: private memory per client — safe (one client cannot damage another), but anything shared must be asked for (shared memory + a semaphore).

```question q-os-sockets-servers-005
```

**Design 3 — a fixed team (a pool of processes).** Hire the team once: `repeat N times: if fork() == 0: loop forever { C = accept(L); serve(C); close(C) }`; the parent just waits for the children. All N workers sleep in `accept` on the **same** listening socket (they inherited it); for each caller the OS wakes exactly one — no receptionist needed. "At most N inside, the others wait" is last week's counting semaphore starting at N. A [process pool](term:process-pool) trades a little waiting for a fixed, predictable cost: Design 2 makes 10,000 processes for 10,000 clients; Design 3 never more than N, but client N + 1 waits.

**Five clients, two seconds each** (A–E connect at the same moment, in that order):

| server | A | B | C | D | E | all done | processes at the busiest moment |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Design 1: one at a time | 2 | 4 | 6 | 8 | 10 | 10 | 1 |
| Design 2: a process per client | 2 | 2 | 2 | 2 | 2 | 2 | 1 + 5 = 6 |
| Design 3: a pool of 2 | 2 | 2 | 4 | 4 | 6 | 6 | 1 + 2 = 3 |
| Design 3: a pool of 5 | 2 | 2 | 2 | 2 | 2 | 2 | 1 + 5 = 6 |

More processes, less waiting — until the processes themselves become the problem.

```question q-os-sockets-servers-004
```

**Design 4 — one operator, many phones (select / poll).** Instead of sleeping on one descriptor, the process asks the OS: "wake me when **any** of these has something for me". `select` and `poll` are the two classic calls (nginx, Redis and Node.js use a faster relative, `epoll` — week 11).

| design | processes | who waits | shared data? | cost | used by |
| --- | --- | --- | --- | --- | --- |
| 1 · one at a time | 1 | each waits for all before it | trivially (one process) | simplest code | small tools, tests |
| 2 · process per client | 1 + one per client | nobody | no — needs shared memory + semaphore | a fork per client; unlimited processes | PostgreSQL, sshd |
| 3 · pool of N | 1 + N | client N + 1 | no — same as 2 | fixed and predictable | Apache (prefork), PHP-FPM |
| 4 · select / poll | 1 | nobody, if every step is short | yes, for free | harder to write; one slow step blocks all | nginx, Redis, Node.js |

There is no best design: choose by asking how many clients, how long each job is, and what they must share — and justify the choice. (Week 9 adds a fifth: a thread per client.)

## Key points

- Socket = one end of a two-way byte stream, as a descriptor. IP finds the machine, port finds the process; TCP = reliable, in order.
- Server: `listen` (socket + bind + listen), `accept` (sleeps; returns a new descriptor per client). Client: `connect`. Then read / write / close; read = 0 → the peer hung up. Server first, or `Connection refused`; twice → `Address already in use`.
- One listening socket + one connection socket per client; lowest free descriptor number.
- A stream has no message boundaries: HELLOWORLD, HELLO, HEL possible; WORLDHELLO never → frame your messages.
- Busy server → callers wait connected in the OS listen queue.
- Design 1: replies 2, 4, 6…; Design 2: fork per client — parent closes C, child closes L and exits, SIGCHLD reaps; children have private memory (everyone is visitor 1); Design 3: N workers in accept, client N + 1 waits; Design 4: select/poll.
