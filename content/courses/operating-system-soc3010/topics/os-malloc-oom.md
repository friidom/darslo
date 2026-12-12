---
id: os-malloc-oom
title: 'malloc, fragmentation and the OOM killer'
examStatus: unverified
estMinutes: 25
summary:
  en: 'malloc is library code inside the process: it keeps a free list of holes, splits a hole for each request and coalesces freed neighbours; big requests (≥ 128 KiB) get their own pages with mmap, otherwise the heap grows with brk. First fit takes the first hole that fits, best fit the smallest, worst fit the largest; external fragmentation means enough free memory but no single hole big enough. Errors: leak, use after free, double free, writing past the end. free gives memory back to malloc, not to the OS. Linux overcommits; when everybody comes, the OOM killer sends SIGKILL (exit 137) to the highest score.'
  ru: 'malloc — библиотечный код внутри процесса: он ведёт список свободных дыр, делит дыру под запрос и склеивает освобождённых соседей; крупные запросы (≥ 128 KiB) получают свои страницы через mmap, иначе куча растёт через brk. First fit берёт первую подходящую дыру, best fit — наименьшую, worst fit — наибольшую; внешняя фрагментация — свободной памяти хватает, но нет одной большой дыры. Ошибки: утечка, use after free, double free, запись за конец блока. free возвращает память malloc, а не ОС. Linux обещает больше памяти, чем есть (overcommit); когда приходят все, OOM killer шлёт SIGKILL (exit 137) процессу с наибольшим счётом.'
  uz: 'malloc — jarayon ichidagi kutubxona kodi: u boʻsh teshiklar roʻyxatini yuritadi, soʻrov uchun teshikni boʻladi va boʻshatilgan qoʻshnilarni birlashtiradi; katta soʻrovlar (≥ 128 KiB) mmap orqali oʻz sahifalarini oladi, aks holda heap brk bilan oʻsadi. First fit birinchi mos teshikni, best fit eng kichigini, worst fit eng kattasini oladi; tashqi fragmentatsiya — boʻsh xotira yetarli, lekin bitta katta teshik yoʻq. Xatolar: oqish (leak), use after free, double free, blok oxiridan tashqariga yozish. free xotirani OT ga emas, malloc ga qaytaradi. Linux borligidan koʻproq xotira vaʼda qiladi (overcommit); hamma kelganda OOM killer eng katta ballga SIGKILL yuboradi (exit 137).'
terms: [free-list, first-fit, best-fit, worst-fit, external-fragmentation, internal-fragmentation, memory-leak, double-free, overcommit, oom-killer]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:c69ad844fac5c8a52fb343289b4af046636e9e886c65b9c56854655facace331'
    pages: '2-12'
    note: 'Slide 24 Memory: malloc, and the OS that promises too much (week 13)'
resources:
  - { title: 'OSTEP Ch. 14 — Interlude: Memory API', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-api.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 17 — Free-Space Management', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

The scope of the final is **not announced**. The deck has two on-paper exercises of the instructor's usual kind: place requests into holes with first, best and worst fit (and say which request fails), and compute OOM scores to say who is killed and what the shell prints. Both are pure arithmetic once the rules are clear.

## The free list

`malloc` said yes to a gigabyte without using a byte of memory (the page-fault lesson). Today: who hands out the bytes *inside* the heap, and what happens when everybody comes for the memory they were promised.

`malloc` is **C library code inside our process, not the OS**: it asks the OS for big pieces and hands out small ones.

```text
malloc(n):                               free(p):
  find a hole of at least n + header       read the header just before p
  if there is none: ask the OS for more    mark the block free
  split it: the rest stays a hole          join it with free neighbours
  write the size into the header
  return the address after the header
```

- The [free list](term:free-list) is the host's list of holes: every free block, where it is and how big.
- To **split** a hole: the front part goes to the request, the rest stays a smaller hole.
- To **coalesce**: a freed block next to a hole is joined with it into one bigger hole. malloc splits holes; free joins neighbours.

```mermaid-steps The counter (sizes in KB): malloc(24) splits a hole, free(the 20) joins three pieces
flowchart LR
  a["16<br/>used"] --- b["40<br/>hole"] --- c["20<br/>used"] --- d["12<br/>hole"]
%% step: At the start: blocks of 16 and 20 KB are in use; the free list holds two holes, 40 and 12.
  class a,c done
  class b,d open
%% step: malloc(24): the first hole that fits is the 40. Split it: 24 goes to the request, 16 stays a hole. Free list: 16, 12.
  class a,c done
  class b now
  class d open
%% step: free(the 20): the freed block has holes on both sides — join them: 16 + 20 + 12 = 48. Free list: 48.
  class a,b done
  class c hot
  class d hot
```

**Growing the heap, in one card.** No hole big enough: `malloc` asks the OS to move the end of the heap further (`brk`, a system call). A request of **128 KiB or more** (glibc's starting value) gets its own pages straight from the OS (`mmap`).

## First fit, best fit, worst fit

The free holes, in address order, in KB: **8, 30, 12, 20, 15**. Three requests come, in this order: **14**, then **10**, then **18**.

| habit | rule | here | holes left |
| --- | --- | --- | --- |
| [first fit](term:first-fit) | walk the holes in address order, take the first one big enough | 14 → 30; 10 → the 16 left in the 30; 18 → 20 | 8 6 12 2 15 — all fit |
| [best fit](term:best-fit) | take the smallest hole that is big enough | 14 → 15; 10 → 12; 18 → 20; the 30 stays whole | 8 30 2 2 1 — all fit |
| [worst fit](term:worst-fit) | take the largest hole, so that the rest is still big | 14 → 30; 10 → 20; then the largest hole is 16, and the 18 **fails** | 8 16 12 10 15 |

**Next fit**, in one line: first fit that starts where it stopped last time. Each habit leaves a different set of holes behind.

The slides' exercise: holes **13, 21, 12, 6, 14**, requests **4, 6, 7, 21, 5** (of equal holes, the first).

- First fit: 4 → 13; 6 → the 9 left in the 13; 7 → 21; **21 fails**; 5 → the 14 left in the 21. When the 21 came, 3 + 14 + 12 + 6 + 14 = **49 KB** were free, but the largest hole was 14.
- Best fit: 4 → 6; 6 → 12; 7 → 13; 21 → 21; the 5: two holes of 6 (left by the 7 in the 13, and by the 6 in the 12) — the first. **All five fit.**

Neither habit wins always: with holes 7 and 5 and requests 4, 5, 3, best fit leaves 1 and 2 and the 3 fails, while first fit fits all.

- [External fragmentation](term:external-fragmentation): enough free memory in total, but no single hole big enough — the free space is cut into pieces. Enough free memory is not enough: it must be in one piece.
- [Internal fragmentation](term:internal-fragmentation): space wasted *inside* a block. Measured: `malloc(100)` takes 112 bytes, 12 more than asked: 8 of header, 4 of rounding.

```question q-os-malloc-oom-001
```

## Four ways to get it wrong

The memory interface is two calls: `p = malloc(n)` gives us *n* bytes (or `NULL`); `free(p)` gives them back.

| mistake | what happens |
| --- | --- |
| [memory leak](term:memory-leak) — forget to free | blocks nobody needs and nobody can free: memory in use only grows until the program ends (VmRSS 1 088 kB → 104 084 kB after 100 MB) |
| use after free | the host may have written his notes there, or seated someone else: you read their data, or damage it |
| [double free](term:double-free) — free it twice | the block is on the free list twice and could be handed to two owners; glibc checks: `free(): double free detected`, Aborted, exit 134 (= 128 + 6, SIGABRT) |
| write past the end | `char *b = malloc(10); b[10] = 'A';` damages the **next** block's header; nothing happens now — the crash comes later, somewhere else |

Free exactly once, and never touch it again.

## free does not give it back

100 000 blocks of 1 000 bytes; `free` all but the last. Memory in use stayed at about 100 504 kB: the freed blocks became the host's holes, **inside our process**. `malloc_trim(0)` asks him to hand whole free pages back to the OS (2 080 kB). The 100 MB block in one piece had its own pages (`mmap`): `free` gave them back at once. Exception: a big free stretch at the very top of the heap goes back by itself. free gives the hole back to malloc, not to the OS.

Allocators, in one card: glibc has one **arena** (a heap of its own) per group of threads, free lists sorted by size (**bins**), and a small cache per thread (**tcache**); big programs sometimes choose jemalloc or tcmalloc. The OS has its own: the **buddy allocator** halves and joins blocks of 1, 2, 4, 8 … pages, and **slab caches** keep same-size kernel objects ready.

```question q-os-malloc-oom-002
```

## The promise: overcommit

In a box of 256 MB with no swap, `malloc` for 4 GiB (16 times the box) said **yes** — even 64 GiB said yes. [Overcommit](term:overcommit): the OS promises more memory than it has, betting that not everybody comes — an airline selling more seats than the plane holds. The OS hands out addresses; a frame comes only when a page is touched for the first time.

Linux's three modes (`vm.overcommit_memory`): **0** — guess; refuse only an obvious overcommit (most installs); **1** — always say yes (the course machine reads 1); **2** — never promise more than `CommitLimit` (`Committed_AS` is what is promised now). Servers that fork a lot ask for mode 1: a fork of a 10 GB process promises another 10 GB that copy-on-write will almost never need.

## When everybody comes: the OOM killer

The same program now touches its 4 GiB, one byte per page: `touched 64 MB … 128 MB … 192 MB`, then `Killed`, exit **137**.

```text
OS, when memory runs out:
  for each process:
      score = 1000 × its memory ÷ all memory + its oom_score_adj
  never pick one with oom_score_adj = −1000
  send SIGKILL to the highest score
```

- The [OOM killer](term:oom-killer) (out of memory): the OS picks a process and sends it `SIGKILL`. No handler, no appeal. Exit code 137 = 128 + 9.
- `oom_score_adj`: a number each process carries, from −1000 (**never pick me**) to +1000 (**pick me first**), added to its score.
- A box (cgroup `memory.max`) is a private lifeboat: only its own processes are candidates. Kubernetes reports such a kill as `OOMKilled`; the OS writes a report into its log (`dmesg`).

Worked on the slides: 4 000 MB in all.

| process | memory | adj | score |
| --- | --- | --- | --- |
| web | 1 200 MB | 0 | 1000 × 1200 ÷ 4000 = 300 |
| db | 1 600 MB | −1000 | never |
| **backup** | 400 MB | +500 | 1000 × 400 ÷ 4000 + 500 = **600** — killed |
| editor | 600 MB | 0 | 150 |

Backup is not the biggest, but it is marked *pick me first*. Its parent's `waitpid` reports `WIFSIGNALED` true and `WTERMSIG` 9; the shell prints 137. If backup's adj were 0, it would score 100 and **web** would die with 300. The highest score dies; −1000 is never chosen.

```question q-os-malloc-oom-003
```

## free -h, line by line

| column | meaning |
| --- | --- |
| total | all the memory the OS can hand out |
| used | what is not available: total − available |
| free | used by nobody, for nothing |
| shared | memory shared between processes |
| buff/cache | file data the OS keeps in spare frames: the **page cache** |
| available | what a new program can get without swapping: free, plus most of the cache |

The page cache is given back on demand, so it counts as available (free 3.4 Gi + buff/cache 2.2 Gi → available 5.4 Gi). A full *used* column is not an emergency: watch *available*, and worry when it is small and swap keeps growing. Free memory is wasted memory.

```question q-os-malloc-oom-004
```

## Key points

- malloc: library code; free list; split on malloc, coalesce on free; `brk` grows the heap, ≥ 128 KiB uses `mmap`.
- First fit: first hole big enough; best fit: smallest; worst fit: largest. Track the holes left after every request.
- External fragmentation: free memory in pieces; internal: waste inside a block (header, rounding).
- Leak, use after free, double free (exit 134), write past the end.
- `free` returns holes to malloc, not to the OS (except mmap blocks and the top of the heap).
- Overcommit: addresses are promised, frames come on first touch. OOM score = 1000 × mem ÷ all + adj; −1000 never; SIGKILL, exit 137.
