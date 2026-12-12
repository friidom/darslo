---
id: os-paging
title: 'Paging: address spaces, page tables and page faults'
examStatus: unverified
estMinutes: 30
summary:
  en: 'Every process sees its own address space; an address is a page number and an offset. The page table (the manager''s card) maps each page to a frame (a locker): physical = frame × page size + offset, and the offset is copied as it is. No row, or a write where the row says no, gives SIGSEGV (exit 139). A valid page that is "not here yet" causes a page fault: the OS fills a frame and runs the instruction again. That is how malloc hands out a gigabyte for free and how fork copies the card, not the memory (copy-on-write). Big cards are trees; the TLB remembers recent translations.'
  ru: 'Каждый процесс видит своё адресное пространство; адрес = номер страницы + смещение. Таблица страниц («карточка менеджера») сопоставляет странице кадр («шкафчик»): физический адрес = кадр × размер страницы + смещение, смещение копируется как есть. Нет строки или запись туда, где запись запрещена, — SIGSEGV (exit 139). Допустимая, но «ещё не загруженная» страница вызывает page fault: ОС заполняет кадр и повторяет инструкцию. Так malloc бесплатно выдаёт гигабайт, а fork копирует карточку, а не память (copy-on-write). Большие таблицы — деревья; TLB помнит последние трансляции.'
  uz: 'Har bir jarayon oʻz manzil fazosini koʻradi; manzil = sahifa raqami + siljish (offset). Sahifalar jadvali («menejer kartasi») sahifaga kadrni («shkafcha») moslaydi: fizik manzil = kadr × sahifa hajmi + siljish, siljish oʻzgarmasdan koʻchiriladi. Qator yoʻq yoki yozish taqiqlangan joyga yozish — SIGSEGV (exit 139). Ruxsat etilgan, lekin «hali yuklanmagan» sahifa page fault chaqiradi: OT kadrni toʻldiradi va koʻrsatmani qayta bajaradi. Shu tufayli malloc gigabaytni tekinga beradi, fork esa xotirani emas, kartani nusxalaydi (copy-on-write). Katta jadvallar daraxt koʻrinishida; TLB oxirgi tarjimalarni eslab qoladi.'
terms: [address-space, virtual-address, page-table, page-fault, demand-paging, copy-on-write, tlb, multi-level-page-table]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:61914383872c8d4cd7a515164414982d9ec00545572127d67f06abc5b6678aa7'
    pages: '2-12'
    note: 'Slide 21 Memory: every process thinks it is alone (week 12)'
  - sourceId: 'sha256:8d5d7ecbbd82a7b8a840838035cd3880cd8a41df380ced90521a7dc230b38fa9'
    pages: '2-8'
    note: 'Slide 22 Memory: the page fault, loading on demand, copy-on-write, TLB'
resources:
  - { title: 'OSTEP Ch. 13 — The Abstraction: Address Spaces', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-intro.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 18 — Paging: Introduction', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 19 — Paging: Faster Translations (TLBs)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 20 — Paging: Smaller Tables', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-smalltables.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 21 — Beyond Physical Memory: Mechanisms', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

The scope of the final is **not announced**. Address translation is the most "computable" topic of the second half: the slides already contain an on-paper exercise — translate four addresses with a given card, and say what happens when there is no row. Expect the same with other numbers, plus questions about what a page fault is, copy-on-write after `fork`, and the TLB.

## Same address, two values

After `fork`, the child and the parent both print `&x = 0xffffe6699358` and find 7 and 5 in it. How can one address hold two values? To see why, follow one picture all the way through: every cook in the café has a **recipe book**, the real sheets lie in one shared row of **lockers**, and the manager keeps a **card** that says which page is in which locker.

## The address space

Each process sees its own memory, alone. It starts at address 0 and goes up: first the program's **code**, then its **data** (the variables outside any function), then the **heap** (what `malloc` hands out), and far above, the **stack**. In between there is nothing at all.

- The [address space](term:address-space) of a process is the set of addresses it may use: its code, data, heap and stack. Every process has its own; the threads of one process share one.
- A [virtual address](term:virtual-address) is an address as the program sees it, inside its own address space. `&x` on the screen was one.

The book is cut into **pages**, the lockers are **frames** of the same size. Both books have a page 0, and the two pages lie in different lockers: a page can go into any free locker — nothing says page 0 must sit in locker 0.

## An address is a page number and an offset

The **offset** is the position of a byte inside its page, counted from 0. Wherever the page is put, the offset stays the same.

| address | page size | page | offset |
| --- | --- | --- | --- |
| 345 | 100 | 3 | 45 |
| 1203 | 100 | 12 | 3 |
| 345 | 1000 | 0 | 345 |

Divide by the page size: the quotient is the page, the remainder is the offset. In hexadecimal with pages of 4 KiB it is even easier: 4096 = 2¹² = `0x1000`, one hex digit is four bits, so **the last three hex digits are the offset** and whatever is in front of them is the page. With 16-bit addresses `0x3A7F` is page `3`, offset `A7F` — no division needed.

| address bits | page size | offset bits | page-number bits | pages |
| --- | --- | --- | --- | --- |
| 16 | 4 KiB = 2¹² | 12 | 4 | 16 |
| 32 | 4 KiB | 12 | 20 | 1 048 576 |
| 48 | 4 KiB | 12 | 36 | about 69 billion |

## The page table

A [page table](term:page-table) is the card the OS keeps for one process: one row per page, saying which frame holds that page. Every process has its own card. The CPU does this on every memory access, using the card the OS wrote:

```text
translate(address):
  page   = address / 4096
  offset = address % 4096
  if the card has no row for page:
      stop: the OS sends SIGSEGV
  frame  = card[page]
  return frame * 4096 + offset
```

```mermaid-steps Translating 0x3A7F with Cook A's card (page 0→2, 1→5, 2→0, 3→7)
flowchart LR
  v["virtual address<br/>0x3A7F"] e1@--> s["page 3 | offset A7F"]
  s e2@--> c[("card row 3<br/>→ frame 7")]
  c e3@--> p["frame 7 | offset A7F"]
  p e4@--> r(["physical address<br/>0x7A7F"])
  s e5@--> o["the offset is copied as it is"]
  o e6@--> p
%% step: The program touches the virtual address 0x3A7F. It is a position in its own book, not a place in memory.
  class s,c,p,r,o ghost
  class e1,e2,e3,e4,e5,e6 ghost
  class v now
%% step: Split it: pages are 4 KiB, so the first hex digit is the page (3) and the last three are the offset (A7F).
  class c,p,r,o ghost
  class e2,e3,e4,e5,e6 ghost
  class v done
  class s now
  class e1 hot
%% step: Only the page number is looked up: row 3 of the card says frame 7.
  class p,r,o ghost
  class e3,e4,e5,e6 ghost
  class v,s done
  class c now
  class e2 hot
%% step: The offset is not looked up — it is copied as it is, because a page and its frame have the same size.
  class p,r ghost
  class e3,e4 ghost
  class v,s,c done
  class o now
  class e5 hot
%% step: Frame 7 in front, offset A7F behind: the physical address is 7 × 4096 + 0xA7F = 0x7A7F.
  class v,s,c,o done
  class p now
  class r done
  class e1,e2,e3,e5,e6,e4 path
```

Worked on the slides with the card 0 → 5, 1 → 2, 2 → no row, 3 → 7, 4 → 0:

| address | page | offset | frame | physical address |
| --- | --- | --- | --- | --- |
| `0x1A30` | 1 | `A30` | 2 | `0x2A30` |
| `0x3004` | 3 | `004` | 7 | `0x7004` |
| `0x0FFF` | 0 | `FFF` | 5 | `0x5FFF` |
| `0x2ABC` | 2 | `ABC` | no row | none: the OS sends `SIGSEGV` |

**No row: the program is stopped.** Page 2 has no row, so there is no frame to go to. The CPU cannot translate, the OS takes over and sends `SIGSEGV` (signal 11). The shell prints `Segmentation fault`, and the exit code is 139 = 128 + 11. These are the words we met every time a pointer went wrong; now we know what they mean: the card had no row for that page.

```question q-os-paging-001
```

## The row's two extra bits

A row holds more than a frame number. The **valid bit** says whether the row is there at all: 1 = this page belongs to the process; 0 = it does not, and touching it is `SIGSEGV`. Next to it, the **may-write bit** says whether writing is allowed (the code is read-only). No row, or a write where the row says no: the same signal — writing into a string literal `"soup"` printed `Segmentation fault`, exit 139.

Why nobody can touch your frames: another process's frames appear on **no row of your card**. There is no address you could write that leads there. That is the whole protection.

## Sharing on purpose, and the opening question

Two cards may name one locker, but only the OS writes it so. The writer's page 3 and the reader's page 2 can lie in the same frame: what one writes, the other reads at once; the page numbers need not agree, the frame does. That was the shared memory of week 4: `shared_mem.h` called `mmap` (memory mapping), which asks the OS to write the same frames onto more than one card.

The opening question, answered: `&x` is a virtual address — page 2 and an offset, in each process's own book. The two cards send page 2 to **different frames** (3 and 6). The same virtual address, two physical addresses, two values.

Linux shows every process its own list, `/proc/<pid>/maps`: one line for each stretch of the book that has rows on the card — from–to addresses in hex, what is allowed (**r**ead, **w**rite, e**x**ecute, **p**rivate), then the file it came from or a name in brackets. `r-xp …/maps_me` is the program's code (read and run, never write); `rw-p [heap]` is the heap; `rw-p [stack]` is the stack far up near the top. An address in none of the lines has no row on the card: touch it, `SIGSEGV`.

## Valid, but not here yet: the page fault

The card can now say three things about a page: **in locker 5**; **no row** (not part of the book); or **not here yet** — the page is allowed, but no locker holds it yet. Touching a "not here yet" page is a [page fault](term:page-fault): the cook cannot go on, the manager must step in.

```text
OS, on a page fault:
  if the page has no row:
      send SIGSEGV
  find a free frame
  fill it: zeros, or the bytes from the file
  write the row: frame, present = 1
  run the instruction again
```

The last line is the trick: the instruction that touched the page runs again, and this time the row says *here*. The program notices nothing, except a little lost time.

| kind | what the row says | the program sees |
| --- | --- | --- |
| minor | valid, not present; filled without the disk (zeros, or bytes already in memory) | a short pause |
| major | valid, not present; the bytes must be read from the disk | a long pause |
| invalid | no row, or a write where the row says no | `SIGSEGV` |

A page fault is usually **not an error**: most of them are the OS keeping a promise it made earlier — the page was allowed, it just was not filled yet.

## Loading on demand, and the free gigabyte

[Loading on demand](term:demand-paging): the OS fills a page only when the program first touches it, never before. Each new touch: a fault, a free frame, zeros, a new row; a second touch of the same page costs nothing. Measured: touching 1 page gave 1 new fault; touching 10 000 pages gave exactly 10 000 new faults.

`malloc` said yes to 1 GiB at once, and memory in use hardly moved until the program wrote:

| moment | memory in use | what the card says |
| --- | --- | --- |
| at start | 1 132 kB | a few pages of code, data, stack |
| after `malloc` | 1 268 kB | 262 144 new rows, all *not here yet* |
| after the writes | 1 049 840 kB | every row: here, in a frame |

`malloc` hands out **addresses**; page faults hand out **frames**.

```question q-os-paging-002
```

## Copy-on-write: fork copies the card, not the memory

[Copy-on-write](term:copy-on-write): at `fork` the OS copies the card, not the pages. Parent and child share every frame, marked read-only. The first write to a shared page faults, and the OS copies just that page for the writer. Just after `fork`, three pages use three frames; after the child writes page 1, four frames are in use (the child's page 1 moved to a new frame and became writable).

A page with **one owner left** is simply written: the OS sees nobody else uses that frame, turns *write* back to yes, and copies nothing. Week 1 said it in one line — "page tables copied, pages shared read-only" — now we know what it means.

```question q-os-paging-003
```

## Two costs: a tree of cards, and a notebook

**The card is big.** With 48-bit addresses, one row for every 4 KiB page would make a card of about 69 billion rows for every process, almost all of them *no row*. So the card is built as a tree: a [multi-level page table](term:multi-level-page-table) is a card of cards — the top card points to small cards, and a small card exists only where the book is in use.

**Looking it up is slow.** Every address would need a walk through the tree in memory before the real access. So the CPU keeps the last translations close by: the [TLB](term:tlb) (translation lookaside buffer) is a small, fast memory inside the CPU that remembers recent page → frame translations, so most accesses never read the card.

Why switching processes costs more than switching threads: two threads of one process share one card, so the notebook stays right. A switch to another process changes the card, the notes about the old card are useless, and the new process starts with misses.

```question q-os-paging-004
```

## Key points

- An address is a page number and an offset; with 4 KiB pages the last three hex digits are the offset.
- physical = frame × page size + offset; only the page is looked up, the offset is copied.
- No row (valid = 0) or a write to a read-only page → `SIGSEGV`, exit 139 = 128 + 11.
- Page fault on a valid, not-present page: find a frame, fill it, write the row, run the instruction again. Minor, major, invalid.
- Loading on demand: one fault per page at its first touch; `malloc` hands out addresses, faults hand out frames.
- Copy-on-write: `fork` copies the card; the first write to a shared page copies that page only; a page with one owner left is not copied.
- Multi-level page table: small cards only where the book is used. TLB: recent translations; a process switch empties its usefulness.
