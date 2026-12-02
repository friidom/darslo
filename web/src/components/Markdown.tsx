import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import * as Popover from '@radix-ui/react-popover'
import { Link } from 'react-router'
import { AlertTriangle, Info, Lightbulb } from 'lucide-react'
import type { PublicQuestion } from '@darslo/shared'
import type { Term } from '../api.ts'
import { Checkpoint } from './Checkpoint.tsx'
import { Md } from './Md.tsx'
import { cx } from './ui.tsx'

/* ---------- Урок: термины-ссылки, чекпоинты, подсказки ---------- */

type LessonData = { courseId: string; terms: Map<string, Term>; checkpoints: Map<string, PublicQuestion> }
const LessonCtx = createContext<LessonData | null>(null)

const LANG = { ru: 'Рус', uz: 'Oʻzb', en: 'Eng' } as const

function TermLink({ slug, children }: { slug: string; children: ReactNode }) {
  const ctx = useContext(LessonCtx)!
  const term = ctx.terms.get(slug)
  if (!term) return <>{children}</>
  const tr = Object.entries(term.translations).filter(([, v]) => v) as [keyof typeof LANG, string][]
  return (
    <Popover.Root>
      <Popover.Trigger className="rounded-sm text-inherit underline decoration-action/70 decoration-dotted decoration-2 underline-offset-[5px] hover:bg-accent/60 hover:text-navy">
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={6}
          collisionPadding={12}
          className="z-50 w-[min(22rem,calc(100vw-24px))] rounded-lg border border-divider bg-surface p-4 text-[15px] leading-relaxed text-ink shadow-[0_8px_30px_rgba(23,59,112,0.14)]"
        >
          <p className="font-semibold text-navy">{term.term}</p>
          <Md className="mt-1 text-muted">{term.definition}</Md>
          {tr.length > 0 && (
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-divider pt-3 text-sm">
              {tr.map(([lang, v]) => (
                <div key={lang} className="contents">
                  <dt className="font-mono text-xs uppercase leading-6 text-muted">{LANG[lang]}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link to={`/courses/${ctx.courseId}/glossary#${slug}`} className="mt-3 inline-block text-sm font-medium text-action hover:underline">
            Открыть в глоссарии
          </Link>
          <Popover.Arrow className="fill-surface" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

const CALLOUT = {
  note: { icon: Info, title: 'Заметка', box: 'border-action/25 bg-accent/50', ink: 'text-navy' },
  tip: { icon: Lightbulb, title: 'Подсказка', box: 'border-success/25 bg-success-soft', ink: 'text-success' },
  important: { icon: Info, title: 'Важно', box: 'border-action/25 bg-accent/50', ink: 'text-navy' },
  warning: { icon: AlertTriangle, title: 'Внимание', box: 'border-warning/25 bg-warning-soft', ink: 'text-warning' },
  caution: { icon: AlertTriangle, title: 'Частая ошибка', box: 'border-error/20 bg-error-soft', ink: 'text-error' },
}

type MdNode = { type: string; value?: string; lang?: string | null; meta?: string | null; children?: MdNode[]; data?: Record<string, unknown> }

/** `> [!WARNING]` → подсказка; ```question q-id``` → чекпоинт. */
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
      n.children?.forEach(walk)
    }
    walk(tree)
  }
}

const lessonComponents = {
  a: ({ href, children, node: _n, ...p }: ComponentProps<'a'> & { node?: unknown }) =>
    href?.startsWith('term:') ? (
      <TermLink slug={href.slice(5)}>{children}</TermLink>
    ) : (
      <a href={href} className="ext" target="_blank" rel="noopener noreferrer" {...p}>
        {children}
      </a>
    ),
  blockquote: ({ children, node: _n, ...p }: ComponentProps<'blockquote'> & { node?: unknown; 'data-callout'?: string }) => {
    const c = CALLOUT[p['data-callout'] as keyof typeof CALLOUT]
    if (!c) return <blockquote className="border-l-4 border-divider pl-4 text-muted">{children}</blockquote>
    return (
      <aside className={cx('rounded-lg border px-4 py-3 text-[15px] leading-relaxed [&>p+p]:mt-2', c.box)}>
        <p className={cx('mb-1 flex items-center gap-1.5 text-sm font-semibold', c.ink)}>
          <c.icon size={16} aria-hidden /> {c.title}
        </p>
        {children}
      </aside>
    )
  },
  // pre оборачивает код; чекпоинт приходит внутри pre — снимаем обёртку
  pre: ({ children, node, ...p }: ComponentProps<'pre'> & { node?: { children?: { tagName?: string }[] } }) =>
    node?.children?.[0]?.tagName === 'checkpoint' ? <>{children}</> : <pre {...p}>{children}</pre>,
  checkpoint: ({ 'data-id': id }: { 'data-id'?: string }) => <CheckpointSlot id={id ?? ''} />,
} as unknown as Components

function CheckpointSlot({ id }: { id: string }) {
  const ctx = useContext(LessonCtx)!
  const q = ctx.checkpoints.get(id)
  return q ? <Checkpoint courseId={ctx.courseId} question={q} /> : null
}

const urlTransform = (url: string) => (url.startsWith('term:') ? url : defaultUrlTransform(url))

export function LessonBody({ body, courseId, terms, checkpoints }: { body: string; courseId: string; terms: Term[]; checkpoints: PublicQuestion[] }) {
  const value: LessonData = {
    courseId,
    terms: new Map(terms.map((t) => [t.slug, t])),
    checkpoints: new Map(checkpoints.map((q) => [q.id, q])),
  }
  return (
    <LessonCtx.Provider value={value}>
      <div className="lesson">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath, remarkLesson]}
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
