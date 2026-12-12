import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Download, Eraser, Highlighter, PenLine, Redo2, Trash2, Undo2, X } from 'lucide-react'
import { tr } from '../i18n.ts'
import { cx } from './ui.tsx'

/**
 * Доска для рисования от руки: мышь, палец, стилус (с нажимом).
 * Штрихи хранятся векторами в localStorage — картинка не теряет качество при смене размера окна.
 * Координаты — в долях ширины доски, поэтому рисунок масштабируется вместе с ней.
 */
type Tool = 'pen' | 'marker' | 'eraser'
type Pt = [x: number, y: number, pressure: number]
type Stroke = { t: Tool; c: string; w: number; p: Pt[] }

const COLORS = [
  { c: '#202d3d', name: () => tr('Чёрный') },
  { c: '#1d5fb8', name: () => tr('Синий') },
  { c: '#b42318', name: () => tr('Красный') },
  { c: '#237b69', name: () => tr('Зелёный') },
  { c: '#c26a0a', name: () => tr('Оранжевый') },
]
const SIZES = [1.6, 3.2, 6.4] // в тысячных долях ширины
const MAX_UNDO = 50
const key = (id: string) => `darslo.board.${id}`

function load(id: string): Stroke[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key(id)) ?? '[]')
    return Array.isArray(v) ? (v as Stroke[]) : []
  } catch {
    return []
  }
}

/** false — браузер не дал сохранить (переполнено хранилище или приватный режим). */
function save(id: string, strokes: Stroke[]): boolean {
  try {
    if (strokes.length) localStorage.setItem(key(id), JSON.stringify(strokes))
    else localStorage.removeItem(key(id))
    return true
  } catch {
    return false
  }
}

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, W: number) {
  const k = W / 1000
  const p = s.p
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = s.c
  ctx.globalCompositeOperation = s.t === 'eraser' ? 'destination-out' : 'source-over'
  ctx.globalAlpha = s.t === 'marker' ? 0.3 : 1
  if (s.t === 'pen') {
    // толщина по сегментам — так видно нажим стилуса
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)]!
      const b = p[i]!
      ctx.lineWidth = s.w * k * (0.35 + b[2] * 1.3)
      ctx.beginPath()
      ctx.moveTo(a[0] * W, a[1] * W)
      ctx.lineTo(b[0] * W, b[1] * W)
      ctx.stroke()
    }
  } else {
    // маркер и ластик — одним путём, иначе полупрозрачные сегменты темнеют на стыках
    ctx.lineWidth = s.w * k * (s.t === 'marker' ? 4 : 3)
    ctx.beginPath()
    ctx.moveTo(p[0]![0] * W, p[0]![1] * W)
    for (const q of p) ctx.lineTo(q[0] * W, q[1] * W)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

function clear(c: HTMLCanvasElement) {
  const ctx = c.getContext('2d')!
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.restore()
  return ctx
}

const q4 = (v: number) => Math.round(v * 1e4) / 1e4

export function Board({ id, className }: { id: string; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLCanvasElement>(null)
  const live = useRef<HTMLCanvasElement>(null)
  const width = useRef(0)
  const cur = useRef<Stroke | null>(null)
  const [strokes, setStrokes] = useState<Stroke[]>(() => load(id))
  const [undo, setUndo] = useState<Stroke[][]>([])
  const [redo, setRedo] = useState<Stroke[][]>([])
  const [tool, setTool] = useState<Tool>('pen')
  const [color, setColor] = useState(COLORS[0]!.c)
  const [size, setSize] = useState(1)
  const [saved, setSaved] = useState(true)

  const redraw = () => {
    if (!main.current) return
    const ctx = clear(main.current)
    for (const s of strokes) drawStroke(ctx, s, width.current)
  }
  const redrawRef = useRef(redraw)
  useEffect(() => {
    redrawRef.current = redraw
    redraw()
  })

  // размер холстов = размер блока × devicePixelRatio, чтобы линии были чёткими на Retina
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const { width: w, height: h } = el.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      width.current = w
      for (const c of [main.current, live.current]) {
        if (!c) continue
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
        c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      redrawRef.current()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const set = (next: Stroke[], from: 'edit' | 'undo' | 'redo' = 'edit') => {
    if (from !== 'undo') setUndo((u) => [...u.slice(-(MAX_UNDO - 1)), strokes])
    if (from === 'edit') setRedo([])
    setStrokes(next)
    setSaved(save(id, next))
  }
  const doUndo = () => {
    if (!undo.length) return
    setRedo((r) => [...r, strokes])
    setUndo((u) => u.slice(0, -1))
    set(undo.at(-1)!, 'undo')
  }
  const doRedo = () => {
    if (!redo.length) return
    setRedo((r) => r.slice(0, -1))
    set(redo.at(-1)!, 'redo')
  }

  const keys = useRef({ doUndo, doRedo })
  useEffect(() => {
    keys.current = { doUndo, doRedo }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable="true"]')) return
      e.preventDefault()
      if (e.shiftKey) keys.current.doRedo()
      else keys.current.doUndo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const point = (e: PointerEvent): Pt => {
    const r = live.current!.getBoundingClientRect()
    // у мыши и пальца давление не значимо — средняя толщина
    const pr = e.pointerType === 'pen' && e.pressure > 0 ? Math.round(e.pressure * 100) / 100 : 0.5
    return [q4((e.clientX - r.left) / r.width), q4((e.clientY - r.top) / r.width), pr]
  }
  const drawLive = (s: Stroke) => {
    const W = width.current
    if (s.t === 'eraser') {
      // ластик стирает сразу на основном холсте — последний отрезок
      const ctx = main.current!.getContext('2d')!
      drawStroke(ctx, { ...s, p: s.p.slice(-2) }, W)
    } else drawStroke(clear(live.current!), s, W)
  }
  const down = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (cur.current || (e.pointerType === 'mouse' && e.button !== 0)) return // второй палец — игнорируем
    e.currentTarget.setPointerCapture(e.pointerId)
    const s: Stroke = { t: tool, c: tool === 'eraser' ? '#000' : color, w: SIZES[size]!, p: [point(e.nativeEvent)] }
    cur.current = s
    drawLive(s)
  }
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = cur.current
    if (!s) return
    for (const ev of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) {
      const p = point(ev)
      const last = s.p.at(-1)!
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.0012) s.p.push(p)
    }
    drawLive(s)
  }
  const up = () => {
    const s = cur.current
    if (!s) return
    cur.current = null
    clear(live.current!)
    set([...strokes, s])
  }

  const exportPng = () => {
    const c = main.current!
    const out = document.createElement('canvas')
    out.width = c.width
    out.height = c.height
    const ctx = out.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.drawImage(c, 0, 0)
    out.toBlob((b) => {
      if (!b) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(b)
      a.download = `darslo-board-${id.replace(/[^\w-]+/g, '-')}.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }, 'image/png')
  }

  const TOOLS = [
    { id: 'pen' as const, icon: PenLine, label: tr('Ручка') },
    { id: 'marker' as const, icon: Highlighter, label: tr('Маркер') },
    { id: 'eraser' as const, icon: Eraser, label: tr('Ластик') },
  ]

  return (
    <div className={cx('flex flex-col', className)}>
      <div role="toolbar" aria-label={tr('Инструменты доски')} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-divider px-2 py-1.5 sm:px-3">
        <div className="flex">
          {TOOLS.map((t) => (
            <button key={t.id} type="button" className={cx('icon-btn', tool === t.id && 'bg-accent text-navy')} aria-pressed={tool === t.id} title={t.label} onClick={() => setTool(t.id)}>
              <t.icon size={18} aria-hidden />
              <span className="sr-only">{t.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center" aria-label={tr('Цвет')} role="group">
          {COLORS.map((c) => (
            <button
              key={c.c}
              type="button"
              aria-pressed={color === c.c}
              title={c.name()}
              disabled={tool === 'eraser'}
              onClick={() => setColor(c.c)}
              className="grid size-9 place-items-center rounded-full disabled:opacity-30"
            >
              <span className={cx('size-5 rounded-full transition-transform', color === c.c && 'ring-2 ring-offset-2 ring-navy/60')} style={{ background: c.c }} />
              <span className="sr-only">{c.name()}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center" aria-label={tr('Толщина')} role="group">
          {SIZES.map((s, i) => (
            <button key={s} type="button" aria-pressed={size === i} title={tr('Толщина {n}', { n: i + 1 })} onClick={() => setSize(i)} className={cx('grid size-9 place-items-center rounded-md', size === i && 'bg-accent')}>
              <span className="rounded-full bg-ink" style={{ width: 3 + i * 4, height: 3 + i * 4 }} />
              <span className="sr-only">{tr('Толщина {n}', { n: i + 1 })}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center">
          {!saved && <span className="mr-2 text-xs text-error">{tr('Не сохраняется: память браузера недоступна')}</span>}
          <button type="button" className="icon-btn disabled:opacity-30" disabled={!undo.length} onClick={doUndo} title={tr('Отменить (Ctrl+Z)')}>
            <Undo2 size={18} aria-hidden />
            <span className="sr-only">{tr('Отменить')}</span>
          </button>
          <button type="button" className="icon-btn disabled:opacity-30" disabled={!redo.length} onClick={doRedo} title={tr('Повторить (Ctrl+Shift+Z)')}>
            <Redo2 size={18} aria-hidden />
            <span className="sr-only">{tr('Повторить')}</span>
          </button>
          <button type="button" className="icon-btn disabled:opacity-30" disabled={!strokes.length} onClick={() => set([])} title={tr('Очистить доску')}>
            <Trash2 size={18} aria-hidden />
            <span className="sr-only">{tr('Очистить доску')}</span>
          </button>
          <button type="button" className="icon-btn disabled:opacity-30" disabled={!strokes.length} onClick={exportPng} title={tr('Скачать PNG')}>
            <Download size={18} aria-hidden />
            <span className="sr-only">{tr('Скачать PNG')}</span>
          </button>
        </div>
      </div>
      <div ref={wrap} className="board-grid relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={main} className="pointer-events-none absolute inset-0 size-full" aria-hidden />
        <canvas
          ref={live}
          role="img"
          aria-label={tr('Доска для рисования: рисуйте мышью, пальцем или стилусом')}
          className={cx('absolute inset-0 size-full touch-none', tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair')}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        />
        {!strokes.length && (
          <p className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 text-center text-sm text-control">
            {tr('Рисуйте схемы и решайте задачи от руки. Доска сохраняется в этом браузере.')}
          </p>
        )}
      </div>
    </div>
  )
}

/** Плавающая кнопка «Доска» в уроке: у каждой темы своя доска. */
export function BoardButton({ id, title }: { id: string; title: string }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="board-fab"
        >
          <PenLine size={16} aria-hidden /> {tr('Доска')}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-2 z-50 flex flex-col overflow-hidden rounded-xl bg-surface shadow-xl sm:inset-6">
          <div className="flex items-center justify-between gap-3 border-b border-divider py-1.5 pl-4 pr-2">
            <Dialog.Title className="truncate text-[15px] font-semibold text-navy">
              {tr('Доска')} · <span className="font-normal text-muted">{title}</span>
            </Dialog.Title>
            <Dialog.Close className="icon-btn" aria-label={tr('Закрыть')}>
              <X size={20} />
            </Dialog.Close>
          </div>
          <Board id={id} className="min-h-0 flex-1" />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
