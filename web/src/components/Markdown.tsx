import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ComponentProps, type ReactNode } from 'react'
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import * as Popover from '@radix-ui/react-popover'
import { Link } from 'react-router'
import { AlertTriangle, BookOpen, Info, Lightbulb, ListChecks, Target } from 'lucide-react'
import { buildTermMatcher, type PublicQuestion, type TermMatcher } from '@darslo/shared'
import { useGlossary, type Term } from '../api.ts'
import { Checkpoint } from './Checkpoint.tsx'
import { Diagram, StepDiagram } from './Diagram.tsx'
import { Md } from './Md.tsx'
import { cx } from './ui.tsx'
import { LANGS, getLang, tr, type Lang } from '../i18n.ts'

/* ---------- Урок: термины-ссылки, диаграммы, чекпоинты, подсказки ---------- */

type LessonData = { courseId: string; terms: Map<string, Term>; checkpoints: Map<string, PublicQuestion> }
const LessonCtx = createContext<LessonData | null>(null)

const SHORT = Object.fromEntries(LANGS.map((l) => [l.id, l.short])) as Record<Lang, string>

function TermLink({ slug, children }: { slug: string; children: ReactNode }) {
  const ctx = useContext(LessonCtx)!
  const term = ctx.terms.get(slug)
  if (!term) return <>{children}</>
  // перевод на выбранный язык — первым
  const trans = (Object.entries(term.translations).filter(([, v]) => v) as [Lang, string][]).sort(([a]) => (a === getLang() ? -1 : 0))
  return (
    <Popover.Root>
      <Popover.Trigger className="term">{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={6}
          collisionPadding={12}
          className="term-pop z-50 w-[min(22rem,calc(100vw-24px))] overflow-hidden rounded-xl border border-divider bg-surface text-[15px] leading-relaxed text-ink shadow-[0_12px_36px_rgba(23,59,112,0.18)]"
        >
          <div className="h-1 bg-linear-to-r from-action via-[#3b82c4] to-success" />
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-action">
              <BookOpen size={13} aria-hidden /> {tr('Термин')}
            </p>
            <p className="mt-1 font-semibold text-navy">{term.term}</p>
            <Md className="mt-1 text-muted">{term.definition}</Md>
            {trans.length > 0 && (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-canvas px-3 py-2 text-sm">
                {trans.map(([lang, v]) => (
                  <div key={lang} className="contents">
                    <dt className="font-mono text-xs uppercase leading-6 text-muted">{SHORT[lang]}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Link to={`/courses/${ctx.courseId}/glossary#${slug}`} className="mt-3 inline-block text-sm font-medium text-action hover:underline">
              {tr('Открыть в глоссарии →')}
            </Link>
          </div>
          <Popover.Arrow className="fill-surface" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

const CALLOUT = {
  note: { icon: Info, get title() { return tr('Заметка') }, box: 'border-action/25 bg-accent/50', ink: 'text-navy' },
  tip: { icon: Lightbulb, get title() { return tr('Подсказка') }, box: 'border-success/25 bg-success-soft', ink: 'text-success' },
  important: { icon: Info, get title() { return tr('Важно') }, box: 'border-action/25 bg-accent/50', ink: 'text-navy' },
  warning: { icon: AlertTriangle, get title() { return tr('Внимание') }, box: 'border-warning/25 bg-warning-soft', ink: 'text-warning' },
  caution: { icon: AlertTriangle, get title() { return tr('Частая ошибка') }, box: 'border-error/20 bg-error-soft', ink: 'text-error' },
}

/** Разделы с особым оформлением — по заголовку H2. */
const BOX: { re: RegExp; kind: 'key' | 'exam'; icon: typeof Target }[] = [
  { re: /^key points/i, kind: 'key', icon: ListChecks },
  { re: /^why it matters for the exam/i, kind: 'exam', icon: Target },
]

type MdNode = {
  type: string
  value?: string
  url?: string
  depth?: number
  lang?: string | null
  meta?: string | null
  children?: MdNode[]
  data?: Record<string, unknown>
}

const plain = (n: MdNode): string => n.value ?? n.children?.map(plain).join('') ?? ''

/**
 * Термины глоссария становятся кликабельными в любом месте урока:
 * первое упоминание в каждом разделе H2 (явная [ссылка](term:..) в разделе — уже упоминание).
 */
function remarkAutoTerms(match?: TermMatcher) {
  const SKIP = new Set(['heading', 'link', 'linkReference', 'inlineCode', 'code', 'inlineMath', 'math', 'html', 'definition'])
  return (tree: MdNode) => {
    if (!match) return
    const sections: MdNode[][] = []
    for (const c of tree.children ?? []) {
      if (!sections.length || (c.type === 'heading' && c.depth === 2)) sections.push([])
      sections.at(-1)!.push(c)
    }
    for (const sec of sections) {
      const seen = new Set<string>()
      const collect = (n: MdNode) => {
        if (n.type === 'link' && n.url?.startsWith('term:')) seen.add(n.url.slice(5))
        n.children?.forEach(collect)
      }
      sec.forEach(collect)
      const walk = (n: MdNode) => {
        if (!n.children || SKIP.has(n.type)) return
        n.children = n.children.flatMap((c) => {
          if (c.type !== 'text') {
            walk(c)
            return [c]
          }
          const out: MdNode[] = []
          let last = 0
          for (const h of match(c.value!)) {
            if (seen.has(h.slug)) continue
            seen.add(h.slug)
            if (h.index > last) out.push({ type: 'text', value: c.value!.slice(last, h.index) })
            out.push({ type: 'link', url: `term:${h.slug}`, children: [{ type: 'text', value: h.text }] })
            last = h.index + h.text.length
          }
          if (!out.length) return [c]
          if (last < c.value!.length) out.push({ type: 'text', value: c.value!.slice(last) })
          return out
        })
      }
      sec.forEach(walk)
    }
  }
}

/** `> [!WARNING]` → подсказка; ```question q-id``` → чекпоинт; ```mermaid подпись``` → диаграмма, ```mermaid-steps``` → пошаговая; Key points → карточка. */
function remarkLesson() {
  return (tree: MdNode) => {
    const walk = (n: MdNode) => {
      if (n.type === 'blockquote') {
        const p = n.children?.[0]
        const t = p?.type === 'paragraph' ? p.children?.[0] : undefined
        const m = t?.type === 'text' ? /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\n?/i.exec(t.value ?? '') : null
        if (m && t && p) {
          t.value = t.value!.slice(m[0].length)
          if (!t.value && p.children!.length === 1) n.children!.shift()
          n.data = { ...n.data, hProperties: { dataCallout: m[1]!.toLowerCase() } }
        }
      }
      if (n.type === 'code' && n.lang === 'question' && n.meta) {
        n.data = { ...n.data, hName: 'checkpoint', hProperties: { dataId: n.meta.trim() }, hChildren: [] }
      }
      if (n.type === 'code' && (n.lang === 'mermaid' || n.lang === 'mermaid-steps')) {
        const hProperties = { dataCode: n.value, dataCaption: n.meta?.trim() ?? '', dataSteps: n.lang === 'mermaid-steps' ? '1' : undefined }
        n.data = { ...n.data, hName: 'diagram', hProperties, hChildren: [] }
      }
      n.children?.forEach(walk)
    }
    walk(tree)

    // H2 «Key points» / «Why it matters for the exam» + содержимое до следующего H2 → <section data-kind>
    const out: MdNode[] = []
    let box: MdNode | null = null
    for (const c of tree.children ?? []) {
      if (c.type === 'heading' && c.depth === 2) {
        const kind = BOX.find((b) => b.re.test(plain(c).trim()))?.kind
        box = kind ? { type: 'lessonBox', data: { hName: 'section', hProperties: { dataKind: kind } }, children: [] } : null
        if (box) out.push(box)
      }
      ;(box ? box.children! : out).push(c)
    }
    tree.children = out
  }
}

type WithNode<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T> & { node?: { children?: { tagName?: string }[] } }

const lessonComponents = {
  a: ({ href, children, node: _n, ...p }: WithNode<'a'>) =>
    href?.startsWith('term:') ? (
      <TermLink slug={href.slice(5)}>{children}</TermLink>
    ) : href?.startsWith('/') ? (
      // внутренняя ссылка (например, на Лабораторию) — без новой вкладки
      <Link to={href} className="ext">
        {children}
      </Link>
    ) : (
      <a href={href} className="ext" target="_blank" rel="noopener noreferrer" {...p}>
        {children}
      </a>
    ),
  blockquote: ({ children, node: _n, ...p }: WithNode<'blockquote'> & { 'data-callout'?: string }) => {
    const c = CALLOUT[p['data-callout'] as keyof typeof CALLOUT]
    if (!c) return <blockquote className="border-l-4 border-divider pl-4 text-muted">{children}</blockquote>
    return (
      <aside className={cx('callout rounded-lg border px-4 py-3 text-[15px] leading-relaxed [&>p+p]:mt-2', c.box)}>
        <p className={cx('mb-1 flex items-center gap-1.5 text-sm font-semibold', c.ink)}>
          <c.icon size={16} aria-hidden /> {c.title}
        </p>
        {children}
      </aside>
    )
  },
  section: ({ children, node: _n, ...p }: WithNode<'section'> & { 'data-kind'?: string }) => {
    const b = BOX.find((x) => x.kind === p['data-kind'])
    if (!b) return <section {...p}>{children}</section>
    return (
      <section className={cx('lesson-box', `lesson-box--${b.kind}`)}>
        <b.icon size={72} strokeWidth={1.5} className="lesson-box__icon" aria-hidden />
        {children}
      </section>
    )
  },
  // нумерованный список рисуется счётчиком CSS (бейджи шагов) — сохраняем start
  ol: ({ start, node: _n, ...p }: WithNode<'ol'>) => (
    <ol style={start && start !== 1 ? { counterReset: `step ${start - 1}` } : undefined} {...p} />
  ),
  // pre оборачивает код; чекпоинт и диаграмма приходят внутри pre — снимаем обёртку
  pre: ({ children, node, ...p }: WithNode<'pre'>) => {
    const tag = node?.children?.[0]?.tagName
    return tag === 'checkpoint' || tag === 'diagram' ? <>{children}</> : <pre {...p}>{children}</pre>
  },
  checkpoint: ({ 'data-id': id }: { 'data-id'?: string }) => <CheckpointSlot id={id ?? ''} />,
  diagram: ({ 'data-code': code, 'data-caption': caption, 'data-steps': steps }: { 'data-code'?: string; 'data-caption'?: string; 'data-steps'?: string }) =>
    steps ? <StepDiagram code={code ?? ''} caption={caption || undefined} /> : (
    <Diagram code={code ?? ''} caption={caption || undefined} />
  ),
} as unknown as Components

function CheckpointSlot({ id }: { id: string }) {
  const ctx = useContext(LessonCtx)!
  const q = ctx.checkpoints.get(id)
  return q ? <Checkpoint courseId={ctx.courseId} question={q} /> : null
}

const urlTransform = (url: string) => (url.startsWith('term:') ? url : defaultUrlTransform(url))

export function LessonBody({ body, courseId, terms, checkpoints }: { body: string; courseId: string; terms: Term[]; checkpoints: PublicQuestion[] }) {
  // весь глоссарий курса: термин из другой темы тоже кликабелен
  const glossary = useGlossary(courseId)
  const all = useMemo(() => new Map([...(glossary.data ?? []), ...terms].map((t) => [t.slug, t])), [glossary.data, terms])
  const matcher = useMemo(() => (all.size ? buildTermMatcher([...all.values()]) : undefined), [all])
  const value = useMemo<LessonData>(
    () => ({ courseId, terms: all, checkpoints: new Map(checkpoints.map((q) => [q.id, q])) }),
    [courseId, all, checkpoints],
  )
  const ref = useRef<HTMLDivElement>(null)
  // Что не влезло в колонку, ужимаем, а не прячем за прокруткой (на телефоне её не видно — кажется, что текст обрезан):
  // таблица переносит слова, формула уменьшается до 60 %. ponytail: меряется один раз, поворот экрана не пересчитывает.
  useLayoutEffect(() => {
    const over = (el: HTMLElement) => el.scrollWidth > el.clientWidth + 1
    const fit = () => {
      ref.current?.querySelectorAll<HTMLElement>('table').forEach((t) => over(t) && t.classList.add('table--wrap'))
      ref.current?.querySelectorAll<HTMLElement>('.katex-display').forEach((d) => {
        const k = d.firstElementChild as HTMLElement // .katex
        k.style.fontSize = '' // второй замер (после загрузки шрифтов) — с исходного размера
        if (over(d)) k.style.fontSize = `${Math.max(0.6, d.clientWidth / d.scrollWidth).toFixed(3)}em`
      })
    }
    fit()
    document.fonts.ready.then(fit)
  }, [body])
  return (
    <LessonCtx.Provider value={value}>
      <div className="lesson" ref={ref}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath, [remarkAutoTerms, matcher], remarkLesson]}
          rehypePlugins={[rehypeKatex]}
          urlTransform={urlTransform}
          components={lessonComponents}
        >
          {body}
        </ReactMarkdown>
      </div>
    </LessonCtx.Provider>
  )
}
