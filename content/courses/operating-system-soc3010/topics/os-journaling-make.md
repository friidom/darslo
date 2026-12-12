---
id: os-journaling-make
title: 'The crash in the middle: the journal, fsync and make'
examStatus: unverified
estMinutes: 25
summary:
  en: 'One change to a file is several disk writes (bitmap, inode, data block), and the power can fail between any two: a block lost for ever or garbage in a file. A journal fixes this: write the plan, then a COMMIT mark, then change the real blocks; after a crash a note with COMMIT is done again and a note without it is ignored, so the file is the old one or the new one, never half of each. write only hands bytes to the page cache; fsync waits until they are on the disk (slide measurement: about 0.6 ms per synced line). make rebuilds a target only if it is missing or older than a file it needs; the command line must start with a tab.'
  ru: 'Одно изменение файла — несколько записей на диск (bitmap, inode, блок данных), и питание может пропасть между любыми двумя: блок потерян навсегда или в файле мусор. Журнал это решает: сначала записать план, потом метку COMMIT, потом менять настоящие блоки; после сбоя запись с COMMIT выполняется заново, без COMMIT — игнорируется, поэтому файл либо старый, либо новый, но никогда не наполовину. write лишь отдаёт байты в page cache; fsync ждёт, пока они окажутся на диске (замер со слайда: около 0,6 мс на строку с fsync). make пересобирает цель, только если её нет или она старше нужного ей файла; строка команды должна начинаться с табуляции.'
  uz: 'Faylga bitta oʻzgartirish — diskka bir nechta yozuv (bitmap, inode, maʼlumot bloki), va elektr istalgan ikkitasi orasida uzilishi mumkin: blok butunlay yoʻqoladi yoki faylda keraksiz baytlar qoladi. Jurnal buni hal qiladi: avval rejani, soʻng COMMIT belgisini yozadi, keyin haqiqiy bloklarni oʻzgartiradi; nosozlikdan keyin COMMIT li yozuv qayta bajariladi, COMMIT siz yozuv eʼtiborsiz qoldiriladi, shuning uchun fayl yo eski, yo yangi boʻladi, hech qachon yarim-yarim emas. write baytlarni faqat page cache ga beradi; fsync ular diskka tushguncha kutadi (slayddagi oʻlchov: fsync bilan har bir qator uchun taxminan 0,6 ms). make maqsadni faqat u yoʻq boʻlsa yoki kerakli faylidan eskiroq boʻlsa qayta yigʻadi; buyruq qatori tab bilan boshlanishi kerak.'
terms: [crash-consistency, journaling, journal-commit, page-cache, fsync, makefile, inode]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:cee9859d9fa31d26415e47b3a8dfd23b280c5e0c092fb8a94bbc1c729d9314e2'
    pages: '2-10'
    note: 'Slide 26 "make, and the Journal" (dated 6 Dec 2026, week 14). Most pages are pictures; their content was read from the rendered pages.'
  - sourceId: 'sha256:82699153caa60e0f324054677253a2ac205d86d890ce46187c3af16a07be7c1b'
    pages: '1'
    note: 'Code samples: sync_cost.c, the program behind the timings on slide 6'
resources:
  - { title: 'OSTEP Ch. 42 — Crash Consistency: FSCK and Journaling', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'GNU make manual', url: 'https://www.gnu.org/software/make/manual/make.html', kind: 'article', author: 'GNU' }
---

## Why it matters for the exam

This is the newest deck so far (dated 6 December 2026, week 14); the scope of the final is still **not announced**. It has two halves: what the disk holds when the power fails in the middle of a change, and how a journal and `fsync` fix that; then `make` and the Makefile. Both halves are pieces of the term project (`journal.h` and the `Makefile`).

## The crash in the middle

Last lecture showed that a file is a name, a card ([inode](term:inode)) and data blocks, with bitmaps saying which blocks are used. So adding one block (block 9) to `notes.txt` needs **three** separate writes:

```text
OS, to add one block to notes.txt:
  1  block bitmap: mark block 9 as used
  2  the card:     add "block 9", new size
  3  block 9:      the data itself
```

The power can fail after one or two of them. What is on the disk then?

| what reached the disk | what the disk says afterwards | result |
| --- | --- | --- |
| only the data (3) | no card points at block 9: as if nothing was written | nothing broken |
| only the bitmap (1) | block 9 is marked used, and no file uses it | a block lost for ever |
| only the card (2) | the card points at block 9, which holds old bytes, and the bitmap calls it free | garbage in a file |
| bitmap + card (1, 2) | everything agrees, but block 9 holds old bytes | garbage in a file |
| card + data (2, 3) | the file is right, but block 9 is still "free": it will be given to a second file | garbage in a file |
| bitmap + data (1, 3) | block 9 is used and written, and no card knows it | a block lost for ever |

> [!TIP]
> How to read the table: the **data alone** is harmless, because nobody points at it. A **bitmap without a card** loses a block. A **card** without its data shows old bytes; a card without its bitmap lets a second file get the same block. Keeping all three in agreement is called [crash consistency](term:crash-consistency).

```question q-os-journaling-make-001
```

## The journal: write the plan first

The librarian keeps a **diary** at the desk: before moving any card, she writes down what she is going to do. If she is interrupted, the diary says how to finish. The [journal](term:journaling) is that diary: a small reserved part of the disk where the OS writes what it is about to change, **before** it changes it.

```text
OS, to add one block, with a journal:
  1  in the journal: write the plan
       "bitmap: block 9 used"
       "card: add block 9"
       "block 9: the data"
  2  in the journal: write the mark COMMIT
  3  now change the real bitmap, card, block
  4  later: wipe the note
```

The [commit mark](term:journal-commit) at the end of a note says: this note is complete, the plan can be trusted. After a crash the OS reads **only the journal**:

| in the journal | the OS |
| --- | --- |
| a note **with** its COMMIT | **does it again** from the note. Writing the same block twice gives the same result |
| a note **without** COMMIT | **ignores it**: the real blocks were not touched yet |
| nothing | does nothing: the disk is consistent |

```mermaid After the restart the OS reads only the journal: two questions, three outcomes
flowchart TD
  R(["power is back: read the journal"]) --> Q{"is there a note?"}
  Q -- "no" --> N["do nothing:<br/>the disk is consistent"]
  Q -- "yes" --> C{"does it end<br/>with COMMIT?"}
  C -- "no" --> I["ignore it<br/>→ the old file"]
  C -- "yes" --> D["do the changes again<br/>from the note<br/>→ the new file"]
```

> [!NOTE]
> **Seconds, not hours:** nothing else on the disk is checked, because the journal is small. Linux's ext4, NTFS on Windows and APFS on a Mac all keep one; the ext4 disk built in the previous lecture lists `has_journal` among its features. ext4 normally writes the **data** straight to its block and keeps only the bitmap and card changes in the journal.

## Example: three crashes

The OS adds one block to `notes.txt` using its journal. The power fails at moment A, B or C. What does the file hold after the restart?

```mermaid-steps One change with a journal. Green: reached the disk before the power failed; orange: half done; blue dashed: done by the OS at the restart; faded: never happened
flowchart LR
  s1["1 · write the plan<br/>in the journal"] --> s2["2 · COMMIT<br/>in the journal"]
  s2 --> s3["3 · change the real blocks<br/>bitmap, card, block 9"]
  s3 --> s4["4 · wipe the note<br/>later"]
%% step: The four steps of one change. The power can fail at A (after step 1), at B (after step 2) or at C (in the middle of step 3).
%% step: Crash A: the OS finds a note with no COMMIT and ignores it. The file is the old one: the new block is not there, and nothing is broken.
  class s1 done
  class s2,s3,s4 dim
%% step: Crash B: a note with COMMIT, the real blocks untouched. The OS does the three changes from the note: the new file, complete.
  class s1,s2 done
  class s3 open
  class s4 dim
%% step: Crash C: a note with COMMIT, the real blocks half changed. The OS does all three changes again; the half that was already done is written a second time with the same bytes. The new file, complete.
  class s1,s2 done
  class s3 now
  class s4 dim
```

| crash | what the OS finds in the journal | what it does | the file after the restart |
| --- | --- | --- | --- |
| A | a note with no COMMIT | ignores the note | **the old file**: the new block is not there, nothing is broken |
| B | a note with COMMIT; the real blocks untouched | does the three changes from the note | **the new file**, complete |
| C | a note with COMMIT; the real blocks half changed | does the three changes again | **the new file**, complete |

The method has two steps: **1.** is the COMMIT mark in the journal? **2.** No: the old state. Yes: the new state. There is no third answer. After a crash the file is the old one or the new one, **never half of each**.

> [!CAUTION]
> Crash A loses the last write. That is allowed: no program was told it was safe. That promise is made only by `fsync`.

```question q-os-journaling-make-002
```

```question q-os-journaling-make-008
```

## Written is not yet on the disk

`write` returns as soon as the OS has copied our bytes into **its own memory**, the [page cache](term:page-cache). The OS writes them to the disk later, within a few seconds. [fsync](term:fsync) waits until the disk has them.

```text
write(fd, line)   -- the bytes are in the OS's memory
fsync(fd)         -- wait: now they are on the disk
```

| what happens | what survives |
| --- | --- |
| the program ends, or `kill -9` | **everything given to `write`**: the OS still has it and writes it |
| the power fails, or the OS crashes | **only what was synced**: the OS's memory is gone |
| `printf` with no `\n`, then `kill -9` | **lost**: the bytes were still in the program's own buffer and never reached the OS |

**The price of being sure.** The slide's own measurement (`./sync_cost` appends 1000 lines with `write`, then 1000 lines with `write` and `fsync`): **0.4 ms** for write only, **616.7 ms** with fsync. That is about $616.7 / 1000 \approx 0.6$ ms for every synced line, more than a thousand times slower. So the OS does not sync every write by itself; ext4 commits its journal about every 5 seconds. A program that must not lose a line asks with `fsync`.

> [!TIP]
> One sentence to remember: `write` gives the bytes to the OS; `fsync` puts them on the disk.

```question q-os-journaling-make-003
```

## Your project's journal.h: the same three ideas

The server in the term project keeps its jobs in `jobs.log` and uses the same ideas as the file system:

| the file system | your server, with `journal.h` |
| --- | --- |
| write the plan before the change | `journal_append` comes **before** `apply` and before the answer to the client |
| the COMMIT mark | the `\n` at the end of the line. A last line without it is a **torn line**: it is never returned, and it is cut off at the next start |
| on the disk before saying "done" | `fsync` inside `journal_append`: it returns 0 only when the line is safe |
| after a crash: do it again | at start, read `jobs.log` from the top and `apply` every line; a job that was `RUNNING` becomes `QUEUED` |

```text
set_state(job, new):
    journal_append(j, line)   -- first
    apply(line)               -- then
    answer the client         -- last

inside journal_append:
    write the whole line, \n included, in ONE write   -- else return -1
    fsync(fd)                                         -- else return -1
    return 0                                          -- the line is safe
```

**Why the client can trust the id:** the id is sent only after its line is on the disk. So a job whose id was printed is in the journal, whatever happens next. Write the line, wait for the disk, then answer.

```question q-os-journaling-make-007
```

```question q-os-journaling-make-010
```

## make: one file that knows how to build

The project has three programs. Without `make` we type three `gcc` commands after every change and must remember which file changed. With `make` we write the commands **once**, in a file named [Makefile](term:makefile), and then type one word.

```text
server: src/server.c
<TAB>gcc -Wall -o server src/server.c
```

| part | meaning |
| --- | --- |
| target | `server`, before the colon: the file we want to have |
| what it needs | `src/server.c`, after the colon: the files it is built from |
| command | the line under it: how to build it. It must begin with a **tab**, not spaces |

What `make` does when we type `make`:

```text
for each target:
    if the target does not exist
       or a file it needs is newer:
         run the command
    else:
         skip it: it is up to date
```

The `Makefile` is a text file with exactly this name, in the folder where we type `make`. `make` reads it; we never run it ourselves. (`gcc -Wall` prints all warnings; `-o server` names the program.)

## The project's Makefile at work

```text
all: server worker client
server: src/server.c
<TAB>gcc -Wall -o server src/server.c
worker: src/worker.c
<TAB>gcc -Wall -o worker src/worker.c
client: src/client.c
<TAB>gcc -Wall -o client src/client.c
clean:
<TAB>rm -f server worker client
```

- `all` is the **first target**, so it is what a plain `make` builds. It needs the three programs and has no command of its own.
- `clean` needs nothing and makes no file: `make clean` only runs its command. (`rm -f` does not complain if a file is missing.)

```mermaid-steps One session with the project Makefile. Orange: built now; green: up to date; outlined: the file that was touched; faded: removed
flowchart TD
  all["all"] --> server["server"]
  all --> worker["worker"]
  all --> client["client"]
  server --> sc["src/server.c"]
  worker --> wc["src/worker.c"]
  client --> cc["src/client.c"]
%% step: $ make — none of the programs exists yet, so all three gcc commands run: server, worker, client.
  class server,worker,client now
%% step: $ make — every program is newer than its .c file: "make: Nothing to be done for 'all'."
  class server,worker,client done
%% step: $ touch src/worker.c, then $ make — touch sets the file's time to now, as if we had just edited it. Only "gcc -Wall -o worker src/worker.c" runs.
  class server,client done
  class wc hot
  class worker now
%% step: $ make clean — runs "rm -f server worker client". The next plain make builds all three again.
  class server,worker,client dim
```

> [!CAUTION]
> **Spaces instead of the tab:** make stops at once with `Makefile:3: *** missing separator`. Many editors turn a tab into spaces: check this first.

In the repository, `make` in the root must build `server`, `worker` and `client`, and `make clean` removes them. Add `-pthread` where you use threads or semaphores, and list every `.c` file a program is built from. `make` compares times: only what is older than its source is built again.

```question q-os-journaling-make-005
```

```question q-os-journaling-make-006
```

## Key points

- One change to a file is several writes (bitmap, card, data), and the disk can stop between any two: a lost block or garbage in a file.
- Journal: plan → COMMIT → real blocks → wipe. After a crash: a note with COMMIT is done again, a note without it never happened. The file is old or new, never half of each.
- `write` → page cache; `fsync` → disk. Only synced data survives a power failure; the slide measured about 0.6 ms per synced line.
- `journal.h`: append (write + fsync) first, apply second, answer last; `\n` is the commit mark; at start replay `jobs.log`, `RUNNING` → `QUEUED`.
- `make` rebuilds a target only if it is missing or older than a file it needs; the first target is the default; the command line starts with a tab.
