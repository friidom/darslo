---
id: os-page-replacement
title: 'Page replacement: which page leaves?'
examStatus: unverified
estMinutes: 30
summary:
  en: 'When every frame is full, a page fault must evict a victim: a dirty victim is written to swap first, a clean one is dropped. FIFO evicts the page loaded longest ago (and suffers Belady''s anomaly: more frames can mean more faults); the optimal policy evicts the page used furthest in the future (the yardstick nobody can build); LRU evicts the page unused longest; the Clock approximates LRU with one use bit per page. If the working sets do not fit, the system thrashes.'
  ru: 'Когда все кадры заняты, page fault должен выселить жертву: «грязная» сначала пишется в swap, «чистая» просто выбрасывается. FIFO выселяет страницу, загруженную раньше всех (аномалия Белади: больше кадров — может быть больше промахов); оптимальная политика — ту, что понадобится позже всех (эталон, который нельзя реализовать); LRU — ту, что дольше всех не использовалась; Clock приближает LRU одним битом использования на страницу. Если рабочие множества не помещаются — трэшинг.'
  uz: 'Barcha kadrlar band boʻlganda, page fault qurbonni chiqarishi kerak: «iflos» sahifa avval swapga yoziladi, «toza» shunchaki tashlanadi. FIFO eng oldin yuklangan sahifani chiqaradi (Belady anomaliyasi: koʻproq kadr — koʻproq xato boʻlishi mumkin); optimal siyosat kelajakda eng kech kerak boʻladiganini chiqaradi (amalga oshirib boʻlmaydigan oʻlchov); LRU eng uzoq ishlatilmaganini; Clock har bir sahifaga bitta foydalanish biti bilan LRU ga yaqinlashadi. Ishchi toʻplamlar sigʻmasa — trashing.'
terms: [swap-space, dirty-bit, belady-anomaly, optimal-replacement, lru, clock-algorithm, thrashing, working-set]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:6df97be1f9c57cdf756af8a93c0626ee707f468ea2c625cfba06afdd890b811f'
    pages: '2-13'
    note: 'Slide 23 Memory: which page leaves? (week 12–13)'
resources:
  - { title: 'OSTEP Ch. 21 — Beyond Physical Memory: Mechanisms', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'OSTEP Ch. 22 — Beyond Physical Memory: Policies', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
---

## Why it matters for the exam

The scope of the final is **not announced**. This deck is built around one table type the instructor uses on paper: a string of page accesses, three lockers (frames), and rows "fault?" and "leaves". Expect to fill such a table for FIFO, LRU and the optimal policy, count the faults, and explain Belady's anomaly, the Clock and thrashing.

## The page fault, when memory is full

In a 256 MB box a program wrote every page of 320 MB and did not die: about 250 MB of its pages stayed in memory, 68–71 MB went to **swap**. Every locker in the back room is in use, and a cook asks for one more page: somebody's page must leave.

```text
OS, on a page fault:
  if the page has no row: send SIGSEGV
  if no frame is free:
      choose a victim
      if the victim is dirty: write it to swap
      mark the victim's row: not here, in swap
  find a free frame
  fill it: zeros, or the bytes from the file,
      or, if the page is in swap, read it back
  write the row: frame, present = 1
  run the instruction again
```

- [Swap](term:swap-space) is the basement: an area on the disk where evicted pages wait. Reading a page back from swap is a **major** page fault.
- The [dirty bit](term:dirty-bit) is a mark in the row, set by the hardware on every write to the page ("the cook wrote on the sheet"). A dirty victim must be carried down first; a clean one already has a copy, in swap or in its file, and is simply dropped.
- How slow is the trip? OSTEP: memory about 100 ns, a hard disk about 10 ms — one access in a thousand from the disk makes the average **100 times** slower.

Real systems do not wait for the last free frame: below a *low mark* a helper in the background frees lockers up to a *high mark*, and one trip to swap also reads neighbouring pages.

## FIFO: the oldest leaves

First in, first out: the page **loaded longest ago** leaves, however often it was used since. Easy to keep: a queue of pages in the order they came. Worked on the slides: the accesses 1 2 3 1 4 1 2 3 1 2, three lockers, all empty at the start.

| page asked | 1 | 2 | 3 | 1 | 4 | 1 | 2 | 3 | 1 | 2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| locker 1 | **1** | 1 | 1 | 1 | **4** | 4 | 4 | **3** | 3 | 3 |
| locker 2 | | **2** | 2 | 2 | 2 | **1** | 1 | 1 | 1 | 1 |
| locker 3 | | | **3** | 3 | 3 | 3 | **2** | 2 | 2 | 2 |
| fault? | F | F | F | | F | F | F | F | | |
| leaves | | | | | 1 | 2 | 3 | 4 | | |

**7 faults** in 10 accesses: 3 to fill the empty lockers, 4 more that push a page out. At access 5 page 1 had been used twice, but it came in first, so it leaves — and it is asked for again at once. FIFO throws out the oldest page, even the most popular one. (Random — pick any locker — is just as simple, and no smarter.)

**[Belady's anomaly](term:belady-anomaly):** with FIFO, giving a program *more* lockers can give it *more* faults. The string 1 2 3 4 1 2 5 1 2 3 4 5 costs 9 faults with 3 lockers and 10 with 4.

```question q-os-page-replacement-001
```

## The best possible

The perfect manager reads tomorrow's orders: the page that will be needed **furthest in the future** leaves, and a page never needed again leaves first. That is the [optimal policy](term:optimal-replacement) (Belady's MIN). On the worked string it costs **5 faults**: at access 5 the lockers hold 1, 2, 3; page 1 is next asked for at access 6, page 2 at 7, page 3 only at 8 — page 3 leaves. Nobody can build it: the OS does not know the future. It is the **yardstick** every real policy is measured against.

## LRU: the past as a guess

[LRU](term:lru) (least recently used): the page whose **last use** is longest ago leaves. A page used a moment ago will probably be used again soon. On the worked string: **6 faults**, pages leave 2, 3, 4 — at access 5 page 1 stays, because it was used at access 4, more recently than pages 2 and 3.

FIFO 7, LRU 6, the best 5. The price: exact LRU must note the time of every single memory access, billions every second. No real system does it exactly.

On the exercise string 5 1 4 5 2 5 2 1 4 2 4 5 (three lockers) the bills were FIFO **9** (pages leave 5, 1, 4, 2, 5, 1), LRU **7** (1, 4, 5, 1), the best **5** (4, 1). Page 5 is asked for four times: FIFO threw it out twice, LRU once, the best never. Same accesses, three policies, three bills.

```question q-os-page-replacement-002
```

## The Clock: one mark per page

The **use bit** is one mark in each row, set by the hardware on every access to the page — the chalk mark a cook makes on the locker door at every opening. The [Clock](term:clock-algorithm) arranges the lockers in a circle with a hand:

```text
when a locker is needed:
  look at the locker under the hand
  while it has a mark:
      wipe the mark
      move the hand to the next locker
  that locker's page leaves
  move the hand on
```

```mermaid-steps The Clock: pages 7, 2, 9, 4 with marks 1, 0, 1, 1 and the hand at page 7; a new page needs a locker
flowchart LR
  p7["page 7<br/>mark 1"] e1@--> p2["page 2<br/>mark 0"]
  p2 e2@--> p9["page 9<br/>mark 1"]
  p9 e3@--> p4["page 4<br/>mark 1"]
  p4 e4@--> p7
%% step: A new page needs a locker. The hand points at page 7.
  class p2,p9,p4 dim
  class e1,e2,e3,e4 ghost
  class p7 now
%% step: Page 7 has a mark: wipe it (mark 0) and walk on. Page 7 gets a second chance.
  class p9,p4 dim
  class e2,e3,e4 ghost
  class p7 done
  class p2 now
  class e1 hot
%% step: Page 2 has no mark: page 2 leaves, the new page takes its locker with a fresh mark, and the hand moves on to page 9.
  class p4 dim
  class e3,e4 ghost
  class p7 done
  class p2 hot
  class p9 now
  class e1,e2 path
```

A second chance: page 7 is not thrown out; it leaves only if the hand comes round again before anyone opens its locker. A page in use gets its mark back in time, so it almost never leaves. One mark per page is enough to approximate LRU. (Linux keeps active and inactive lists, and since 6.1 several generations from young to old — cousins of the clock.)

```question q-os-page-replacement-003
```

## Thrashing

The same 256 MB box; a program walks its memory again and again. Walking 248 MB: a pass takes 0.001 s, 0 major faults. Walking 288 MB: 0.443 s per pass, 12 715 major faults — at 288 MB, 74 % of the pages came back from swap in every pass.

[Thrashing](term:thrashing): almost every access waits for a page from swap; the disk is always busy and almost no work gets done — the manager runs up and down the stairs, and nobody cooks. The cliff is so steep because a loop a little too big is the worst case for an LRU-like habit: the page that leaves is needed again soon.

The [working set](term:working-set) of a program is the set of pages it needs right now. When the working sets do not fit in memory, the system thrashes. The fix: more memory, or fewer programs at once (admission control).

```question q-os-page-replacement-004
```

> [!TIP]
> [Lab: page replacement sandbox](/lab?tool=algo&algo=paging): run FIFO, LRU, OPT and Clock on your own reference string and frame count and compare the page faults.

## Key points

- Memory full: choose a victim; dirty → write to swap first, clean → drop. Reading back from swap is a major fault.
- FIFO: loaded longest ago leaves; forgets what is popular; Belady's anomaly (1 2 3 4 1 2 5 1 2 3 4 5: 9 faults with 3 frames, 10 with 4).
- Optimal (MIN): used furthest in the future leaves; the yardstick, cannot be built.
- LRU: unused longest leaves; exact LRU is too costly. Clock: one use bit, a hand, a second chance.
- Fill the table column by column: hit or fault, and if a fault with full lockers, which page leaves and where the new one goes.
- Thrashing: the working sets do not fit; fix with more memory or fewer programs.
