import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Highlighter, NotebookPen, Pencil, StickyNote, Trash2, TriangleAlert, X } from 'lucide-react'
import { flattenText, locateQuote, quoteOccurrences } from '@darslo/shared'
import { del, patch, post, useNotes, type Note } from '../api.ts'
import { Button, cx } from './ui.tsx'
import { tr } from '../i18n.ts'

/* ---------- Данные ---------- */

export function useNoteActions(courseId: string) {
  const qc = useQueryClient()
  const set = (f: (ns: Note[]) => Note[]) => qc.setQueryData<Note[]>(['notes', courseId], (ns) => f(ns ?? []))
  return {
    create: useMutation({
      mutationFn: (n: Pick<Note, 'topicId' | 'quote' | 'occurrence' | 'text'>) => post<Note>(`/courses/${courseId}/notes`, n),
      onSuccess: (n) => set((ns) => [...ns, n]),
    }),
    update: useMutation({
      mutationFn: ({ id, text }: { id: string; text: string }) => patch(`/notes/${id}`, { text }),
      onSuccess: (_r, { id, text }) => set((ns) => ns.map((n) => (n.id === id ? { ...n, text } : n))),
    }),
    remove: useMutation({
      mutationFn: (id: string) => del(`/notes/${id}`),
      onSuccess: (_r, id) => set((ns) => ns.filter((n) => n.id !== id)),
    }),
  }
}

/* ---------- Текст урока ↔ цитаты ---------- */

// Диаграммы, чекпоинты и скрытая MathML-копия формул в заметки не попадают
const SKIP = 'figure, .not-prose, .katex-mathml'

function lessonText(root: HTMLElement) {
  const nodes: Text[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)
  return { nodes, ...flattenText(nodes.map((n) => n.data)) }
}

type Picked = { quote: string; occurrence: number; rect: DOMRect }

/** Выделение пользователя → цитата в «схлопнутом» тексте урока и номер её вхождения. */
function pickSelection(root: HTMLElement): Picked | null {
  const sel = getSelection()
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null
  const range = sel.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return null
  const { nodes, text, map } = lessonText(root)
  const fi = nodes.findIndex((n) => range.intersectsNode(n))
  const li = nodes.findLastIndex((n) => range.intersectsNode(n))
  if (fi < 0) return null
  const so = nodes[fi] === range.startContainer ? range.startOffset : 0
  const eo = nodes[li] === range.endContainer ? range.endOffset : nodes[li]!.length
  const at = (seg: number, off: number) => map.findIndex(([s, o]) => s > seg || (s === seg && o >= off))
  let s = at(fi, so)
  let e = at(li, eo)
  if (s < 0) return null
  if (e < 0) e = text.length
  // дотягиваем до границ слов: «inal … transac» → «final … transaction»
  const w = (i: number) => /[\p{L}\p{N}]/u.test(text[i] ?? '')
  while (s > 0 && w(s - 1) && w(s)) s--
  while (e < text.length && w(e - 1) && w(e)) e++
  const raw = text.slice(s, e)
  s += raw.length - raw.trimStart().length
  const quote = raw.trim().slice(0, 1000)
  if (quote.length < 2) return null
  return { quote, occurrence: Math.max(0, quoteOccurrences(text, quote).indexOf(s)), rect: range.getBoundingClientRect() }
}

const hasHighlights = () => typeof CSS !== 'undefined' && 'highlights' in CSS
const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')

/* ---------- Урок: выделение → тулбар, подсветка, панель ---------- */

export function LessonNotes({ courseId, topicId, open, setOpen }: { courseId: string; topicId: string; open: boolean; setOpen: (o: boolean) => void }) {
  const all = useNotes(courseId)
  const notes = useMemo(() => (all.data ?? []).filter((n) => n.topicId === topicId), [all.data, topicId])
  const { create, update, remove } = useNoteActions(courseId)
  const ranges = useRef(new Map<string, Range>())
  const [found, setFound] = useState<Map<string, number>>(new Map())
  const [picked, setPicked] = useState<Picked | null>(null)
  const [draft, setDraft] = useState<{ quote: string; occurrence: number } | null>(null)
  const [text, setText] = useState('')
  const [active, setActive] = useState<string | null>(null)
  const panel = useRef<HTMLElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  // Подсветка: CSS Custom Highlight API — без вмешательства в DOM, который рендерит React
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.lesson')
    if (!root) return
    const paint = () => {
      const { nodes, text, map } = lessonText(root)
      const next = new Map<string, Range>()
      const pos = new Map<string, number>()
      for (const n of notes) {
        const at = n.quote ? locateQuote(text, n.quote, n.occurrence) : null
        if (!at) continue
        const [s1, o1] = map[at[0]]!
        const [s2, o2] = map[at[1] - 1]!
        const r = document.createRange()
        r.setStart(nodes[s1]!, o1)
        r.setEnd(nodes[s2]!, o2 + 1)
        next.set(n.id, r)
        pos.set(n.id, at[0])
      }
      ranges.current = next
      setFound(pos)
      if (hasHighlights()) {
        const of = (withText: boolean) => notes.filter((n) => Boolean(n.text) === withText && next.has(n.id)).map((n) => next.get(n.id)!)
        CSS.highlights.set('note-mark', new Highlight(...of(false)))
        CSS.highlights.set('note-text', new Highlight(...of(true)))
      }
    }
    paint()
    let t = 0
    const mo = new MutationObserver((records) => {
      const outside = records.some((r) => {
        const el = r.target instanceof Element ? r.target : r.target.parentElement
        return !el?.closest(SKIP)
      })
      if (!outside) return
      clearTimeout(t)
      t = window.setTimeout(paint, 250)
    })
    mo.observe(root, { childList: true, subtree: true, characterData: true })
    return () => {
      mo.disconnect()
      clearTimeout(t)
      if (hasHighlights()) for (const k of ['note-mark', 'note-text', 'note-active']) CSS.highlights.delete(k)
    }
  }, [notes, topicId])

  const jump = useCallback(
    (id: string) => {
      const r = ranges.current.get(id)
      if (!r) return
      if (!matchMedia('(min-width: 1024px)').matches) setOpen(false)
      r.startContainer.parentElement?.scrollIntoView({ block: 'center', behavior: smooth() })
      if (!hasHighlights()) return
      const h = new Highlight(r)
      h.priority = 1
      CSS.highlights.set('note-active', h)
      setTimeout(() => CSS.highlights.get('note-active') === h && CSS.highlights.delete('note-active'), 2600)
    },
    [setOpen],
  )

  // Выделение текста → тулбар. Мышью — после отпускания кнопки, на тач-экранах — по selectionchange.
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.lesson')
    if (!root) return
    let down = false
    let t = 0
    const check = () => {
      clearTimeout(t)
      t = window.setTimeout(() => setPicked(pickSelection(root)), 80)
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest?.('.sel-toolbar')) return
      if (e.pointerType === 'mouse') down = true
      setPicked(null)
    }
    const onUp = () => {
      if (!down) return
      down = false
      check()
    }
    const onSel = () => !down && check()
    // клик по подсветке открывает её заметку
    const onClick = (e: MouseEvent) => {
      if (!getSelection()?.isCollapsed || (e.target as Element).closest('a, button, input, textarea, figure, .not-prose')) return
      // Safari/iOS: caretPositionFromPoint нет — берём caretRangeFromPoint
      const cp = document.caretPositionFromPoint?.(e.clientX, e.clientY)
      const cr = cp ? null : document.caretRangeFromPoint?.(e.clientX, e.clientY)
      const node = cp?.offsetNode ?? cr?.startContainer
      const offset = cp?.offset ?? cr?.startOffset ?? 0
      if (!node) return
      for (const [id, r] of ranges.current)
        if (r.isPointInRange(node, offset)) {
          setActive(id)
          setOpen(true)
          return
        }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('pointerup', onUp)
    document.addEventListener('selectionchange', onSel)
    root.addEventListener('click', onClick)
    return () => {
      clearTimeout(t)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('selectionchange', onSel)
      root.removeEventListener('click', onClick)
    }
  }, [topicId, setOpen])

  // переход со страницы «Заметки»: /learn/<topic>#note-<id>
  const fromHash = useRef(false)
  useEffect(() => {
    const id = location.hash.match(/^#note-(.+)$/)?.[1]
    if (fromHash.current || !id || !found.has(id)) return
    fromHash.current = true
    setActive(id)
    setTimeout(() => jump(id), 300)
  }, [found, jump])

  // Esc закрывает панель; при открытии фокус уходит в панель
  useEffect(() => {
    if (!open) return
    ;(draft ? input.current : panel.current)?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('[role=dialog]') && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, draft, setOpen])

  useEffect(() => {
    if (active && open) document.getElementById(`nc-${active}`)?.scrollIntoView({ block: 'nearest', behavior: smooth() })
  }, [active, open])

  const takeSelection = () => {
    getSelection()?.removeAllRanges()
    setPicked(null)
    if (!picked) return null
    const dup = notes.find((n) => n.quote === picked.quote && n.occurrence === picked.occurrence)
    if (dup) {
      setActive(dup.id)
      setOpen(true)
      return null
    }
    return picked
  }
  const highlight = () => {
    const p = takeSelection()
    if (p) create.mutate({ topicId, quote: p.quote, occurrence: p.occurrence, text: '' }, { onSuccess: (n) => setActive(n.id) })
  }
  const startNote = () => {
    const p = takeSelection()
    if (!p) return
    setDraft({ quote: p.quote, occurrence: p.occurrence })
    setOpen(true)
  }
  const save = (e?: FormEvent) => {
    e?.preventDefault()
    const body = text.trim()
    if (!draft && !body) return
    create.mutate(
      { topicId, quote: draft?.quote ?? '', occurrence: draft?.occurrence ?? 0, text: body },
      {
        onSuccess: (n) => {
          setDraft(null)
          setText('')
          setActive(n.id)
        },
      },
    )
  }

  // по порядку в тексте; заметки к уроку целиком и «потерянные» — в конце
  const sorted = useMemo(
    () => [...notes].sort((a, b) => (found.get(a.id) ?? Infinity) - (found.get(b.id) ?? Infinity) || a.createdAt.localeCompare(b.createdAt)),
    [notes, found],
  )

  return (
    <>
      {picked &&
        createPortal(
          <div className="sel-toolbar" role="toolbar" aria-label={tr('Выделенный фрагмент')} style={toolbarPos(picked.rect)} onMouseDown={(e) => e.preventDefault()}>
            <button type="button" onClick={highlight}>
              <Highlighter size={16} aria-hidden /> {tr('Выделить')}
            </button>
            <button type="button" onClick={startNote}>
              <StickyNote size={16} aria-hidden /> {tr('Заметка')}
            </button>
          </div>,
          document.body,
        )}

      {!open && (
        <button type="button" className="notes-fab" onClick={() => setOpen(true)} aria-controls="notes-panel" aria-expanded={false}>
          <NotebookPen size={22} aria-hidden />
          <span className="sr-only">{tr('Мои заметки')}</span>
          {notes.length > 0 && <span className="notes-fab__count">{notes.length}</span>}
        </button>
      )}

      <aside id="notes-panel" ref={panel} tabIndex={-1} className="notes-panel" data-open={open || undefined} inert={!open} aria-label={tr('Мои заметки к уроку')}>
        <header className="flex items-center gap-2 border-b border-divider px-4 py-3">
          <NotebookPen size={18} className="text-action" aria-hidden />
          <h2 className="text-[15px] font-semibold text-navy">{tr('Мои заметки')}</h2>
          <span className="rounded-full bg-canvas px-2 text-sm tabular-nums text-muted">{notes.length}</span>
          <button type="button" className="icon-btn ml-auto" onClick={() => setOpen(false)} title={tr('Закрыть (Esc)')}>
            <X size={18} aria-hidden />
            <span className="sr-only">{tr('Закрыть заметки')}</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <form onSubmit={save} className="notes-composer">
            {draft && (
              <div className="flex items-start gap-2">
                <p className="note-quote line-clamp-4 flex-1">{draft.quote}</p>
                <button type="button" className="icon-btn size-8!" onClick={() => setDraft(null)} title={tr('Убрать цитату')}>
                  <X size={15} aria-hidden />
                  <span className="sr-only">{tr('Убрать цитату')}</span>
                </button>
              </div>
            )}
            <textarea
              ref={input}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && save()}
              rows={draft ? 3 : 2}
              maxLength={5000}
              placeholder={draft ? tr('Почему это важно? Своими словами…') : tr('Заметка к уроку…')}
              aria-label={tr('Текст заметки')}
              className="w-full resize-y rounded-lg border border-divider bg-surface px-3 py-2.5 text-[15px] outline-none transition-colors focus:border-action"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted">⌘/Ctrl + Enter</span>
              <Button type="submit" className="min-h-9 px-3 text-sm" disabled={create.isPending || (!draft && !text.trim())}>
                {tr('Сохранить')}
              </Button>
            </div>
            {create.isError && <p className="text-sm text-error">{create.error.message}</p>}
          </form>

          {all.isError ? (
            <p className="mt-6 text-sm text-error">{tr('Не удалось загрузить заметки: {e}', { e: all.error.message })}</p>
          ) : sorted.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-divider p-4 text-sm leading-relaxed text-muted">
              <Highlighter size={18} className="mb-2 text-warning" aria-hidden />
              {tr('Выделите фрагмент урока мышью или пальцем — появятся кнопки «Выделить» и «Заметка». Подсветка остаётся в тексте, клик по ней открывает заметку.')}
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {sorted.map((n) => (
                <li key={n.id} id={`nc-${n.id}`} className="scroll-mt-4">
                  <NoteCard
                    note={n}
                    stale={Boolean(n.quote) && !found.has(n.id)}
                    active={active === n.id}
                    onJump={() => {
                      setActive(n.id)
                      jump(n.id)
                    }}
                    onSave={(t) => update.mutate({ id: n.id, text: t })}
                    onDelete={() => remove.mutate(n.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="border-t border-divider px-4 py-3 text-xs leading-relaxed text-muted">
          {tr('Заметки хранятся для этого браузера (анонимная сессия) и не видны на других устройствах.')}{' '}
          <Link to={`/courses/${courseId}/notes`} className="font-medium text-action hover:underline">
            {tr('Все заметки курса →')}
          </Link>
        </footer>
      </aside>
    </>
  )
}

/** Над выделением; на тач-экранах — под ним, чтобы не спорить с системным меню. */
function toolbarPos(rect: DOMRect) {
  const below = matchMedia('(pointer: coarse)').matches || rect.top < 110
  const left = Math.min(Math.max(rect.left + rect.width / 2, 120), innerWidth - 120)
  return { top: (below ? rect.bottom + 10 : rect.top - 50) + scrollY, left: left + scrollX }
}

/* ---------- Карточка заметки (панель урока и страница «Заметки») ---------- */

export function NoteCard({
  note,
  stale,
  active,
  onJump,
  href,
  onSave,
  onDelete,
}: {
  note: Note
  stale?: boolean
  active?: boolean
  onJump?: () => void
  href?: string
  onSave: (text: string) => void
  onDelete: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(note.text)
  const [confirm, setConfirm] = useState(false)

  useEffect(() => {
    if (!confirm) return
    const t = setTimeout(() => setConfirm(false), 3000)
    return () => clearTimeout(t)
  }, [confirm])

  const commit = () => {
    onSave(value.trim())
    setEditing(false)
  }
  const date = new Date(note.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })

  return (
    <article className={cx('note-card', active && 'note-card--active')}>
      {note.quote &&
        (href ? (
          <Link to={href} className="note-quote line-clamp-4">
            {note.quote}
          </Link>
        ) : onJump && !stale ? (
          <button type="button" onClick={onJump} className="note-quote line-clamp-4" title={tr('Показать в тексте')}>
            {note.quote}
          </button>
        ) : (
          <p className="note-quote line-clamp-4">{note.quote}</p>
        ))}
      {stale && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-warning">
          <TriangleAlert size={13} aria-hidden /> {tr('Фрагмент не найден в текущей версии урока')}
        </p>
      )}

      {editing ? (
        <div className="mt-2 space-y-2">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit()
              if (e.key === 'Escape') {
                e.stopPropagation()
                setEditing(false)
              }
            }}
            autoFocus
            rows={3}
            maxLength={5000}
            aria-label={tr('Текст заметки')}
            className="w-full resize-y rounded-lg border border-divider px-3 py-2 text-[15px] outline-none focus:border-action"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" className="min-h-9 px-3 text-sm" onClick={() => setEditing(false)}>
              {tr('Отмена')}
            </Button>
            <Button className="min-h-9 px-3 text-sm" onClick={commit} disabled={!note.quote && !value.trim()}>
              {tr('Сохранить')}
            </Button>
          </div>
        </div>
      ) : note.text ? (
        <p className={cx('whitespace-pre-wrap text-[15px] leading-relaxed text-ink', note.quote && 'mt-2')}>{note.text}</p>
      ) : null}

      <div className="mt-2 flex items-center gap-1 text-xs text-muted">
        <span className="tabular-nums">{date}</span>
        {!editing && !note.text && (
          <button type="button" className="note-link ml-2" onClick={() => setEditing(true)}>
            {tr('+ мысль')}
          </button>
        )}
        <span className="ml-auto flex items-center gap-0.5">
          {!editing && note.text && (
            <button
              type="button"
              className="note-action"
              onClick={() => {
                setValue(note.text)
                setEditing(true)
              }}
              title={tr('Изменить')}
            >
              <Pencil size={14} aria-hidden />
              <span className="sr-only">{tr('Изменить заметку')}</span>
            </button>
          )}
          <button
            type="button"
            className={cx('note-action', confirm && 'note-action--danger')}
            onClick={() => (confirm ? onDelete() : setConfirm(true))}
            title={confirm ? tr('Нажмите ещё раз, чтобы удалить') : tr('Удалить')}
          >
            <Trash2 size={14} aria-hidden />
            {confirm ? <span>{tr('Удалить?')}</span> : <span className="sr-only">{tr('Удалить заметку')}</span>}
          </button>
        </span>
      </div>
    </article>
  )
}
