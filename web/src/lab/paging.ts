/**
 * Замещение страниц и трансляция адресов — для песочницы и проверки ответов в уроках OS.
 * Кадры показываются слотами: новая страница встаёт в слот вытесненной (так рисуют таблицы на доске).
 */
export type ReplacePolicy = 'fifo' | 'lru' | 'opt' | 'clock'
export type Step = { ref: number; hit: boolean; evicted: number | null; frames: (number | null)[]; use?: number[]; hand?: number }
export type Replacement = { steps: Step[]; faults: number; hits: number }

export const REPLACE_POLICIES: ReplacePolicy[] = ['fifo', 'lru', 'opt', 'clock']

export function replace(refs: number[], nFrames: number, policy: ReplacePolicy): Replacement {
  const frames: (number | null)[] = Array(nFrames).fill(null)
  const loadedAt: number[] = Array(nFrames).fill(-1) // FIFO
  const usedAt: number[] = Array(nFrames).fill(-1) // LRU
  const use: number[] = Array(nFrames).fill(0) // Clock
  let hand = 0
  const steps: Step[] = []
  let faults = 0

  refs.forEach((ref, t) => {
    const at = frames.indexOf(ref)
    let evicted: number | null = null
    if (at !== -1) {
      usedAt[at] = t
      use[at] = 1
    } else {
      faults++
      let slot = frames.indexOf(null)
      if (slot === -1) {
        if (policy === 'fifo') slot = loadedAt.indexOf(Math.min(...loadedAt))
        else if (policy === 'lru') slot = usedAt.indexOf(Math.min(...usedAt))
        else if (policy === 'opt') {
          // дальше всех до следующего обращения; кто больше не встретится — Infinity (первый такой слот)
          const next = frames.map((p) => {
            const k = refs.indexOf(p!, t + 1)
            return k === -1 ? Infinity : k
          })
          slot = next.indexOf(Math.max(...next))
        } else {
          while (use[hand] === 1) {
            use[hand] = 0
            hand = (hand + 1) % nFrames
          }
          slot = hand
        }
        evicted = frames[slot]!
      }
      frames[slot] = ref
      loadedAt[slot] = t
      usedAt[slot] = t
      use[slot] = 1
      if (policy === 'clock') hand = (slot + 1) % nFrames
    }
    steps.push({ ref, hit: at !== -1, evicted, frames: [...frames], ...(policy === 'clock' ? { use: [...use], hand } : {}) })
  })
  return { steps, faults, hits: refs.length - faults }
}

const log2 = (n: number) => Math.round(Math.log2(n))
export const isPow2 = (n: number) => Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0

/** Деление виртуального адреса на VPN и смещение; pageTable[vpn] — номер кадра или null (страница не в памяти). */
export function translate(vaddr: number, pageSize: number, pageTable: (number | null)[]) {
  const vpn = Math.floor(vaddr / pageSize)
  const offset = vaddr % pageSize
  const pfn = vpn < pageTable.length ? (pageTable[vpn] ?? null) : null
  return { vpn, offset, offsetBits: log2(pageSize), pfn, paddr: pfn == null ? null : pfn * pageSize + offset, fault: pfn == null, valid: vpn < pageTable.length }
}

/** Сколько бит на VPN и смещение: адресное пространство и страница — степени двойки. */
export function addressBits(addressSpace: number, pageSize: number) {
  return { total: log2(addressSpace), offset: log2(pageSize), vpn: log2(addressSpace) - log2(pageSize), pages: addressSpace / pageSize }
}
