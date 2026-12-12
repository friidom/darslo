---
id: os-pipes-fifos
title: 'Pipes, dup2, FIFOs and pipelines'
examStatus: unverified
estMinutes: 30
summary:
  en: 'Processes have private address spaces, so they talk through the kernel (IPC). pipe(fd) creates a one-way kernel buffer (64 KiB on Linux): fd[0] is the read end, fd[1] the write end. After fork both processes hold both ends — two readers, two writers — so every process must close the ends it will not use, or the reader never sees EOF. read blocks on an empty pipe and returns 0 (EOF) once every write end is closed; write blocks on a full pipe; writing with no reader raises SIGPIPE ($? = 141). Two directions need two pipes. dup2(fd[1], 1) rewires stdout into the pipe, and exec keeps the descriptor table — that is how the shell builds cmd1 | cmd2. A FIFO (mkfifo) is a pipe with a name in the file system, so unrelated processes can meet; open blocks until both a reader and a writer arrive.'
  ru: 'У процессов отдельные адресные пространства, поэтому они общаются через ядро (IPC). pipe(fd) создаёт однонаправленный буфер в ядре (64 КиБ в Linux): fd[0] — конец для чтения, fd[1] — для записи. После fork оба процесса держат оба конца — два читателя и два писателя, — поэтому каждый процесс должен закрыть ненужные концы, иначе читатель никогда не увидит EOF. read блокируется на пустом канале и возвращает 0 (EOF), когда закрыты все концы записи; write блокируется на полном канале; запись без читателей вызывает SIGPIPE ($? = 141). Для двух направлений нужны два канала. dup2(fd[1], 1) перенаправляет stdout в канал, а exec сохраняет таблицу дескрипторов — так shell строит cmd1 | cmd2. FIFO (mkfifo) — канал с именем в файловой системе, через него встречаются несвязанные процессы; open блокируется, пока не придут и читатель, и писатель.'
  uz: 'Jarayonlarning manzil fazolari alohida, shuning uchun ular yadro orqali muloqot qiladi (IPC). pipe(fd) bir tomonlama yadro buferini yaratadi (Linux da 64 KiB): fd[0] — oʻqish uchi, fd[1] — yozish uchi. fork dan keyin ikkala jarayon ham ikkala uchni ushlab turadi — ikki oʻquvchi, ikki yozuvchi, — shuning uchun har bir jarayon keraksiz uchlarni yopishi shart, aks holda oʻquvchi hech qachon EOF ni koʻrmaydi. read boʻsh kanalda bloklanadi va barcha yozish uchlari yopilganda 0 (EOF) qaytaradi; write toʻla kanalda bloklanadi; oʻquvchisiz yozish SIGPIPE ni chaqiradi ($? = 141). Ikki yoʻnalish uchun ikkita kanal kerak. dup2(fd[1], 1) stdout ni kanalga yoʻnaltiradi, exec esa deskriptorlar jadvalini saqlaydi — shell cmd1 | cmd2 ni shunday quradi. FIFO (mkfifo) — fayl tizimida nomi bor kanal, unda bogʻliq boʻlmagan jarayonlar uchrashadi; open oʻquvchi ham, yozuvchi ham kelguncha bloklanadi.'
terms: [ipc, file-descriptor, pipe, eof, sigpipe, dup2, fifo, pipeline]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:20ff21b9c911aab2a814a7c29cf9e585616f0993b4316304fc9c55a4fcc90c66'
    pages: '3-17'
    note: 'Slide 6 Inter-Process Communication: Pipes and dup2 (week 3)'
  - sourceId: 'sha256:0ca1ec7beafe52f597422896aa81944532ffa375ac666db055757846156f7502'
    pages: '3-9'
    note: 'Slide 7 Inter-Process Communication: FIFO and pipeline (week 3)'
resources:
  - { title: 'OSTEP Ch. 5 — Interlude: Process API (pipes, redirection)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-api.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'pipe(7) — Linux manual page (capacity, PIPE_BUF, SIGPIPE)', url: 'https://man7.org/linux/man-pages/man7/pipe.7.html', kind: 'article', author: 'Michael Kerrisk' }
---

## Why it matters for the exam

Pipes are where descriptors, fork and exec meet. The classic bugs — a reader that never sees EOF because some process still holds a write end, a writer killed by SIGPIPE — are exactly the kind of "what happens / find the output" questions the midterm asked about processes. The final's scope is **not announced**.

## The problem: two private address spaces

Each process gets its own virtual address space; the hardware translates every pointer through a map that belongs to that process alone (the machinery is weeks 12–13). Two processes can hold the identical number `0xaaaa1c40` and reach two unrelated bytes — handing a pointer across means nothing. [IPC](term:ipc) (inter-process communication) is any kernel-mediated way for two processes with separate address spaces to exchange data: **message passing** (pipes, FIFOs, message queues, sockets — a byte stream carries bytes in order and nothing else) or **shared memory** (weeks 4–7).

**Why not just a shared file?** You can, and it is wrong: (1) no notification — nothing wakes you when data lands, you must keep re-reading; (2) no boundaries — where one message ends is your problem; (3) racing offsets — two writers with independent file positions overwrite each other.

## A file descriptor is a ticket number

- A [file descriptor](term:file-descriptor) is a small whole number your process uses as a ticket for something it has open.
- The **descriptor table** is your process's private list of tickets, indexed 0, 1, 2, 3, … — every process has its own.
- The **open file description** is the kernel's bookmark behind a ticket: which object, how you opened it, where in it you are.

Every process is born holding three tickets: **0** standard input (where it reads), **1** standard output (where it writes), **2** standard error (where it complains).

`printf` is a buffered, formatting wrapper around `write`: it collects bytes in a user-space buffer and calls `write` later. A crash can lose buffered `printf` output that `write` would already have handed to the kernel. (In exam questions the instructor's rule is "every printf appears immediately".)

## pipe(fd): one call, two ends

```c
#include <unistd.h>
int pipe(int fd[2]);      /* 0 on success, −1 on error */
```

A [pipe](term:pipe) is a nameless, fixed-size, **one-way** buffer inside the kernel with two descriptors on it: **`fd[0]` the read end, `fd[1]` the write end**. Mnemonic: 0 is stdin-like, so it is where you read; 1 is stdout-like, so it is where you write. Data comes out first-in, first-out. Capacity: 65536 bytes (64 KiB) on Linux since kernel 2.6.11. Each end is a file descriptor, so `read`, `write` and `close` work on it as on an open file.

## Now add fork(), and count the ends

`fork` clones the parent's **descriptor table**, not the pipe: one buffer, four descriptors — **two readers and two writers**. The kernel will not declare the stream finished while *any* write end is open — including one held by the process that is trying to read. Nothing crashes, nothing logs: the program simply stops, forever.

```mermaid-steps One pipe, fork, and the sacred rule of closing
flowchart LR
  P["parent (writer)"] e1@-->|"fd[1]"| K[("pipe buffer")]
  K e2@-->|"fd[0]"| P
  C["child (reader)"] e3@-->|"fd[1]"| K
  K e4@-->|"fd[0]"| C
%% step: pipe(fd): the parent holds both ends — it is reader and writer at once.
  class C ghost
  class e3,e4 ghost
  class P,K now
  class e1,e2 hot
%% step: fork(): the child gets an exact copy of the descriptor table. One buffer, four descriptors: 2 readers, 2 writers.
  class P,C,K now
  class e1,e2,e3,e4 hot
%% step: Close what you will not use, immediately after fork: the child (reader) closes fd[1], the parent (writer) closes fd[0].
  class P,C,K done
  class e2,e3 dim
  class e1,e4 hot
%% step: The parent writes; the bytes wait in the kernel buffer until the child reads them.
  class P,C,K done
  class e2,e3 dim
  class e1,e4 path
%% step: The parent closes its fd[1] — now NO write end is open anywhere, so the child's next read returns 0: EOF. Had the child kept its own fd[1], it would wait forever.
  class P,K done
  class C now
  class e1,e2,e3 dim
  class e4 hot
```

**The sacred rule:** every process closes every pipe end it will not use, immediately after `fork`. Not tidiness — correctness. The child closes `fd[1]`: it will never write. The parent closes `fd[0]`: it will never read. And the **last** close — the parent's own `fd[1]` — is what finally tells the child the conversation is over.

```c
int p[2]; char buf[80] = "Hello"; char buf2[80];
pipe(p);
if (fork() == 0) {                 /* child: the writer here */
    close(p[0]);                   /* close unused read end */
    write(p[1], buf, strlen(buf) + 1);   /* including the '\0' */
    exit(0);
}
close(p[1]);                       /* parent: close unused write end */
read(p[0], buf2, sizeof(buf2));
printf("Child process said: %s\n", buf2);
```

```question q-os-pipes-fifos-001
```

## Blocking, EOF and SIGPIPE

| situation | what happens |
| --- | --- |
| `read` on an empty pipe, some write end still open | blocks until data arrives |
| `read` on an empty pipe, **every** write end closed | returns **0** = [EOF](term:eof): "no more data will ever arrive" — not an error, not a byte, a verdict |
| `write` to a full pipe | blocks until the reader drains some data |
| `write` when every read end is closed | the kernel sends [SIGPIPE](term:sigpipe) to the writer (default: terminate → `$?` = 128 + 13 = **141**); if SIGPIPE is ignored, `write` fails with `EPIPE` |
| `write` of at most PIPE_BUF bytes (4096 on Linux) | atomic — never interleaved with other writers' data |

**Two directions = two pipes.** A pipe is half-duplex: data flows one way only. For a conversation, create `pipe1` (parent → child) and `pipe2` (child → parent) before `fork`; the child closes `pipe1[1]` and `pipe2[0]`, the parent closes `pipe1[0]` and `pipe2[1]`.

```question q-os-pipes-fifos-002
```

## dup2: how the shell wires `cat | grep`

`grep` does not know about your pipe's descriptors — it reads fd 0 and writes fd 1. The goal is to connect the pipe to stdout/stdin **invisibly**: [dup2](term:dup2) copies one descriptor number onto another.

```c
int dup2(int srcfd, int dstfd);
dup2(3, 1);    /* fd 1 now refers to what fd 3 refers to */
```

Both numbers now refer to the same open file (reading from one advances the other). If `dstfd` was open, it is closed first.

**exec keeps the descriptors — that is the whole trick.** `execve` throws away the program image (code, heap, stack) but keeps the descriptor table:

```c
/* in the child that becomes `ls` */
dup2(p[1], 1);          /* 1. rewire stdout to the pipe */
close(p[0]);
close(p[1]);            /* 2. close unused ends (or the reader never sees EOF) */
execlp("ls", "ls", NULL);   /* 3. replace memory with ls */
```

`ls` blindly writes to stdout and its output goes straight into the pipe. The other child does `dup2(p[0], 0)`, closes both ends and execs `wc -l`; the parent closes both ends and waits for both children.

```question q-os-pipes-fifos-003
```

## FIFOs: give the pipe a name

A [FIFO](term:fifo) (named pipe) has the same semantics as a pipe, but it has a **name in the file system**, so unrelated processes can meet at it — across terminals, users, scripts and languages. **FIFO = pipe + a name.**

```text
$ mkfifo /tmp/myfifo
$ ls -l /tmp/myfifo
prw-r--r-- 1 alice alice 0 Nov 12 10:04 /tmp/myfifo
^ 'p' means pipe (a directory is 'd', a regular file '-'); size is always 0 — no data is stored on disk
```

`mkfifo()` **only creates the name**: it does not open it, connect anything or move any data. The new idea is `open()`:

| call | blocks? | what happens |
| --- | --- | --- |
| `open(path, O_RDONLY)` | yes | waits until some process opens the FIFO for writing |
| `open(path, O_WRONLY)` | yes | waits until some process opens the FIFO for reading |
| `open(path, O_RDONLY \| O_NONBLOCK)` | no | returns immediately, even with no writer |
| `open(path, O_WRONLY \| O_NONBLOCK)` | no | returns −1 with `errno = ENXIO` if there is no reader |
| `open(path, O_RDWR)` | no | Linux allows it, but non-portable, and you never see EOF — avoid |

**open() is the handshake**: both sides must arrive before data can flow. The writer (`mkfifo(FIFO_PATH, 0666)` unless it already exists — `EEXIST`; `open(…, O_WRONLY)`; `write`; `close`) and the reader (`open(…, O_RDONLY)`; `while ((n = read(fd, buf, sizeof buf)) > 0) write(STDOUT_FILENO, buf, n);` — n == 0 means all writers closed) can be completely unrelated programs. `unlink(path)` removes the name. Pure shell, no C at all:

```bash
# terminal 1                       # terminal 2
cat /tmp/myfifo                    echo "hello from bash" > /tmp/myfifo
```

| | ordinary pipe | named pipe (FIFO) |
| --- | --- | --- |
| who can use it | parent–child (related processes) only | any process with the path and permissions |
| lifetime | exists only while open (in memory) | the name persists in the file system until deleted |
| created by | `pipe()` | `mkfifo()` / `mkfifo` command, then `open()` |

```question q-os-pipes-fifos-005
```

## The pipeline: `cmd1 | cmd2 | cmd3`

How does the shell turn `ls -l | grep ".c" | sort | wc -l` into cooperating processes? A [pipeline](term:pipeline):

- runs all commands **concurrently**, as separate processes;
- connects the stdout of each to the stdin of the next — **n commands, n − 1 pipes**;
- data flows left → right as a stream of bytes: no temporary files, no buffering of the whole output, no coordination code;
- each program just reads stdin and writes stdout — it does not know it is in a pipeline.

## Key points

- Separate address spaces → IPC through the kernel. A descriptor is a ticket; 0/1/2 = stdin/stdout/stderr.
- `pipe(fd)`: `fd[0]` read, `fd[1]` write, one-way, 64 KiB. After fork: 2 readers, 2 writers.
- Close every unused end right after fork; EOF (read = 0) only when **all** write ends are closed.
- Full pipe → write blocks; no readers → SIGPIPE (`$?` 141) / EPIPE; ≤ PIPE_BUF bytes is atomic. Two directions = two pipes.
- `dup2(p[1], 1)` + close + exec = shell redirection; exec keeps descriptors.
- FIFO = pipe + name (`mkfifo`, type `p`, size 0); `open` blocks until both sides arrive; `O_WRONLY|O_NONBLOCK` with no reader → ENXIO.
- Pipeline of n commands: n processes, n − 1 pipes, running concurrently.
