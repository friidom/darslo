---
id: os-file-systems
title: 'File systems: names, inodes and the disk'
examStatus: unverified
estMinutes: 30
summary:
  en: 'A file is three separate things: names in directory tables, one inode (the record card: size, owner, permissions, times, link count, where the blocks are — everything except the name) and data blocks. A hard link is another name for the same inode; a symbolic link is a note holding a path and can dangle. rm removes a name; the data is freed only when the link count is 0 and nobody has the file open. A descriptor points to an open file (offset, mode), which points to the inode. Inode n lives in block start + n ÷ per-block; direct and indirect pointers (or extents) find the data; open reads two blocks per directory on the path.'
  ru: 'Файл — это три отдельные вещи: имена в таблицах каталогов, один inode (карточка: размер, владелец, права, времена, число ссылок, где лежат блоки — всё, кроме имени) и блоки данных. Жёсткая ссылка — ещё одно имя того же inode; символическая — записка с путём, может «повиснуть». rm удаляет имя; данные освобождаются, только когда число ссылок 0 и файл никто не держит открытым. Дескриптор указывает на открытый файл (смещение, режим), а тот — на inode. Inode n лежит в блоке start + n ÷ per-block; данные находят прямые и косвенные указатели (или extents); open читает по два блока на каждый каталог пути.'
  uz: 'Fayl — uchta alohida narsa: kataloglar jadvalidagi nomlar, bitta inode (yozuv kartasi: hajm, egasi, ruxsatlar, vaqtlar, havolalar soni, bloklar qayerda — nomdan boshqa hamma narsa) va maʼlumot bloklari. Qattiq havola — oʻsha inode uchun yana bir nom; ramziy havola — yoʻl yozilgan eslatma, «osilib» qolishi mumkin. rm nomni oʻchiradi; maʼlumot faqat havolalar soni 0 boʻlib, faylni hech kim ochiq tutmaganda boʻshatiladi. Deskriptor ochiq faylga (siljish, rejim), u esa inode ga ishora qiladi. n-inode start + n ÷ per-block blokida; maʼlumotni toʻgʻridan-toʻgʻri va bilvosita koʻrsatkichlar (yoki extentlar) topadi; open yoʻldagi har bir katalog uchun ikkita blok oʻqiydi.'
terms: [inode, hard-link, symbolic-link, link-count, open-file, superblock, indirect-block, extent]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:c8f53a35c3c2b1e9df0617f08751253d755b0c61dc1075fcc13ded7317f8d3d1'
    pages: '2-16'
    note: 'Slide 25 Files: names, inodes and the disk (week 14)'
resources:
  - { title: 'OSTEP Ch. 39 — Interlude: Files and Directories', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 40 — File System Implementation', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

The scope of the final is **not announced**. The deck is full of worked examples in the instructor's step-by-step style: link counts line by line, which block holds inode *n*, the largest file and which block holds byte *x*, and how many blocks `open` reads. Each one is a short formula plus careful counting.

## Two strange things

When a program dies, all its memory is gone. Files survive. And a file deleted with `rm` while a program still reads it keeps working. Today: what a file really is, and where it lives on the disk.

## Three separate things

| | the library | what it holds |
| --- | --- | --- |
| 1. the **name** | the index at the door | title → card number, in a directory |
| 2. the **[inode](term:inode)** | the record card in the librarian's drawer | size, owner, times, who may use it, how many names point here, where the pages are — **no name on the card** |
| 3. the **data blocks** | the pages of the book | anywhere on the disk |

The **inode number** is the card's number, unique inside one file system: `ls -i notes.txt` prints `1010589 notes.txt`. A file is a card with a number; the name lives elsewhere.

`stat notes.txt` prints the card: **Size** (the length of the data, in bytes), **Blocks** (what it really uses on the disk, in pieces of 512 bytes), **Inode**, **Links** (how many names point at this card), **Access** (permissions, e.g. `rw-r--r--`: the owner reads and writes, the group and the others only read — checked once, at `open`), **Uid/Gid**, and the times (access, modify = data changed, change = card changed, birth). A **sparse file** (`truncate -s 1G empty.img`) has a size of 1.0 G but uses 0 blocks: the holes read as zeros.

## A directory is a table

A directory is a file whose data is a table of names and inode numbers; `.` is the directory itself, `..` its parent. `mv a b` copied nothing: it changed one row of the table (inode 1010599 kept its number). Only `mv` to **another file system** must copy the data and delete the old file — there the number changes.

## Hard and symbolic links

- A [hard link](term:hard-link) is one more row in a directory for the **same card**. Every name of a file is a hard link; no name is the "real" one. `ln a b` → `ls -li` shows the same number and a link count of 2; `echo bye > b` then `cat a` prints `bye`. A hard link cannot cross to another file system (`Invalid cross-device link`) and cannot be made to a directory.
- The [link count](term:link-count) is the number of names that point at a card; the OS keeps it on the card. `rm` calls `unlink`: it removes a **name**, not a file. The file goes when the count is 0.
- A [symbolic link](term:symbolic-link) is a small file of its own (a new card) that holds a **path**: opening it opens whatever that path names *now*. `ln -s a s` makes `s -> a`; after `rm a`, `cat s` says `No such file or directory` — the link is **dangling**.

| | hard link | symbolic link |
| --- | --- | --- |
| what it stores | nothing new: another row for the same card | a path |
| inode number | the same as the target | its own |
| target removed | the data stays while a name is left | dangling |
| other file system, directory | no | yes |

A hard link is another name; a symbolic link is a note.

**Link counts, line by line** (from the slides). In an empty folder:

| line | command | names of card 1 | count | `c` points at | `cat c` |
| --- | --- | --- | --- | --- | --- |
| 1 | `echo hello > a` | a | 1 | – | – |
| 2 | `ln a b` | a, b | 2 | – | – |
| 3 | `ln -s a c` | a, b | 2 | `a` → card 1 | hello |
| 4 | `mv a d` | b, d | 2 | `a`: no such name | No such file |
| 5 | `rm b` | d | 1 | `a`: no such name | – |
| 6 | `echo bye > a` | d | 1 | `a` → a **new** card | bye |

The method: give each card a number when it is made; count the names of card 1 (each `ln` adds one, each `rm` removes one, `mv` renames and the count stays); follow a symbolic link by its **name**, now. A symbolic link follows the name; a hard link stays with the card.

```question q-os-file-systems-001
```

## From the descriptor to the card

The [open file](term:open-file) is the OS's record of one `open`: the **offset** (where the next read starts), the mode, and which card. A descriptor points at it: *descriptor table → open file (offset, mode) → the card*. `open` walks the names once; after that the program holds the card, not the name.

- **One open, then `fork`:** parent and child share **one** open file and its offset. The child reads `ABCDE` (offset 5); the parent's next read starts at 5 and gets `FGHIJ` (offset 10).
- **Two opens of one file:** two open files, two offsets. fd 3 reads `ABCDE`, fd 4 also reads `ABCDE`.

**The deleted file, answered.** A program reads `story.txt` one line a second; we `rm story.txt`. `ls /proc/47/fd` still shows `3 -> /lab/story.txt (deleted)`, and `cp /proc/47/fd/3 saved.txt` recovers all 10 lines. The OS frees the data only when **link count == 0 and nobody has it open**. Measured with a 256 MiB file held open: the disk's used space did not change at `rm` and dropped only when the reader ended. That is why a full disk stays full after deleting a big log file a server still has open. Data dies when no name and no descriptor is left.

```question q-os-file-systems-002
```

## The disk is numbered blocks

A **block** is the piece the disk reads and writes at once. A small disk on the slides: 64 blocks of 4 KiB numbered from 0 — block 0 the [superblock](term:superblock) (the file system's own card: sizes, counts, where every part starts), block 1 the inode **bitmap** and block 2 the data bitmap (one bit per card or block: 1 = used, 0 = free), blocks 3–7 the **inode table** (the drawer of cards: 5 blocks × 16 = 80 cards), blocks 8–63 the data. (Real ext2: superblock in block 0, data bitmap in 3, inode bitmap in 4, inode table in 5–516; ext4 spreads them out.)

**Which block holds inode 20?** Cards of 256 bytes, blocks of 4 096 bytes, the inode table starts at block 3, cards counted from 0.

```text
per block = block size ÷ card size = 4096 ÷ 256 = 16
block     = start + n ÷ per block            (whole part)
offset    = (n mod per block) × card size    (the rest)
```

Card 20: 20 ÷ 16 = 1 rest 4 → block 3 + 1 = **4**, byte 4 × 256 = **1024** inside it. Card 32: 32 ÷ 16 = 2 rest 0 → block 5, byte 0.

```question q-os-file-systems-003
```

## The card points at the blocks: direct and indirect

A **pointer** is a block number, 4 bytes. A *direct* pointer names a data block; an *indirect* one names a block full of pointers — an [indirect block](term:indirect-block). With 4 KiB blocks one block holds 4096 ÷ 4 = 1024 pointers.

| pointers on the card | blocks | adds |
| --- | --- | --- |
| 12 direct | 12 × 4 KiB | 48 KiB |
| 1 indirect | 1024 × 4 KiB | 4 MiB |
| 1 double indirect | 1024 × 1024 × 4 KiB | 4 GiB |
| 1 triple indirect | 1024³ × 4 KiB | 4 TiB |

Small files use direct pointers; big files need a block of pointers. (`debugfs` on ext2 showed a 257-block file: `(0-11):523-534, (IND):535, (12-255):536-779`.)

**Worked:** blocks of 1 KiB, pointers of 4 bytes, the card has 10 direct pointers and 1 indirect.

- (a) The largest file: pointers per block 1024 ÷ 4 = 256; the card reaches 10 + 256 = 266 blocks; largest file 266 × 1 KiB = **266 KiB**.
- (b) Which block holds byte 20 000? 20 000 ÷ 1024 = 19 rest 544 → file block 19; 19 is not in 0–9, so it is in the indirect block, entry 19 − 10 = **9**, byte 544 inside it. Reads after the card: **2** (the indirect block, then the data block).

```text
block = byte ÷ block size,  rest = the byte inside it
if block < 10:  the card's own pointer number block
else:           the indirect block, entry block − 10
```

Pointers per block = block size ÷ pointer size.

```question q-os-file-systems-004
```

## Extents: start and length

An [extent](term:extent) is a run of blocks in a row, written as **start and length**: "from block 1837, 2048 blocks in a row" — one entry instead of 2048 pointers. A big file in one piece needs one extent. ext4 uses extents (the card has room for 4; more go into a small tree); ext2 used pointers. ext4 also finds a name in a big directory with a hash tree, not by reading the table row by row.

## What open reads: the walk

`open("/docs/a.txt")`, then a `read` of its first block, with nothing in memory yet — every step is one block read from the disk:

```text
card = the root's card                       1 read
for each name on the path:
    table = the directory's table            1 read
    card  = the card of that name            1 read
data = the file's first block                1 read
```

```mermaid-steps open("/docs/a.txt") and one read: 5 reads for open, 1 for the data
flowchart LR
  r1["root's card"] e1@--> r2["root's table<br/>docs → a card"]
  r2 e2@--> r3["docs's card"]
  r3 e3@--> r4["docs's table<br/>a.txt → a card"]
  r4 e4@--> r5["a.txt's card<br/>where its blocks are"]
  r5 e5@--> r6(["a.txt block 0<br/>the data"])
%% step: Read 1: the root's card — it says where the root's table is.
  class r2,r3,r4,r5,r6 ghost
  class e1,e2,e3,e4,e5 ghost
  class r1 now
%% step: Read 2: the root's table — the row "docs" gives the number of docs's card.
  class r3,r4,r5,r6 ghost
  class e2,e3,e4,e5 ghost
  class r1 done
  class r2 now
  class e1 hot
%% step: Read 3: docs's card — where its table is.
  class r4,r5,r6 ghost
  class e3,e4,e5 ghost
  class r1,r2 done
  class r3 now
  class e2 hot
%% step: Read 4: docs's table — the row "a.txt" gives the number of a.txt's card.
  class r5,r6 ghost
  class e4,e5 ghost
  class r1,r2,r3 done
  class r4 now
  class e3 hot
%% step: Read 5: a.txt's card — where its blocks are. open is done: two reads per directory on the path, one for the file's card.
  class r6 ghost
  class e5 ghost
  class r1,r2,r3,r4 done
  class r5 now
  class e4 hot
%% step: Read 6: the read() call reads a.txt's block 0. Six reads in all; a second open of the same path reads 0 blocks thanks to the page cache.
  class r1,r2,r3,r4,r5 done
  class r6 now
  class e1,e2,e3,e4,e5 path
```

Worked: `open("/a/b/c")`, then read its first block — directories on the path: root, a, b → 3 × 2 = 6 reads; the card of c: 1 read (open is done after 7); its first block: 1 read → **8**. The **page cache** keeps recent blocks in memory, so the second `open` of the same path reads 0 blocks from the disk.

```question q-os-file-systems-005
```

## Key points

- Name (directory row) → inode (card: everything except the name) → data blocks.
- Hard link: another name, same inode, count + 1. Symbolic link: a note with a path, own inode, can dangle.
- `rm` removes a name; data is freed when link count = 0 **and** nobody has it open. `mv` within one file system changes one row.
- Descriptor → open file (offset, mode) → inode. After `fork` the offset is shared; two `open`s have two offsets.
- Inode n: block = start + n ÷ (block ÷ inode size), byte = (n mod per-block) × inode size.
- Pointers per block = block size ÷ pointer size; largest file = (direct + per-block [+ per-block² …]) × block size.
- open reads 2 blocks per directory on the path + 1 for the file's card; the data is extra.
