import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Footprints, Maximize2, Pause, Play, RotateCcw, Shapes, X } from 'lucide-react'
import { parseSteps } from '@darslo/shared'
import { cx } from './ui.tsx'
import { tr } from '../i18n.ts'

/**
 * Диаграммы урока: ```mermaid <подпись>``` и пошаговые ```mermaid-steps <подпись>```.
 * Mermaid (~1 МБ) грузится лениво — только на уроках, где есть диаграммы.
 */

type Mermaid = (typeof import('mermaid'))['default']
let loading: Promise<Mermaid> | null = null
let seq = 0

const FONT = "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif"

function loadMermaid() {
  loading ??= import('mermaid').then(async ({ default: m }) => {
    // Mermaid меряет подписи текущим шрифтом: при холодном заходе IBM Plex ещё не загружен, меряется запасной
    // (уже), а потом настоящий шрифт не влезает в рамку подписи. Ждём оба начертания, что использует Mermaid.
    await Promise.all([document.fonts.load(`15px ${FONT}`), document.fonts.load(`600 15px ${FONT}`)]).catch(() => {})
    // цвета — из дизайн-токенов (styles.css @theme)
    m.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: FONT,
      themeVariables: {
        fontFamily: FONT,
        fontSize: '15px',
        primaryColor: '#dcebf8',
        primaryTextColor: '#173b70',
        primaryBorderColor: '#1d5fb8',
        secondaryColor: '#eaf6f2',
        secondaryBorderColor: '#237b69',
        secondaryTextColor: '#173b70',
        tertiaryColor: '#fef3e7',
        tertiaryBorderColor: '#b54708',
        tertiaryTextColor: '#202d3d',
        lineColor: '#5a6474',
        textColor: '#202d3d',
        clusterBkg: '#f7f9fb',
        clusterBorder: '#8a95a3',
        noteBkgColor: '#fef3e7',
        noteBorderColor: '#b54708',
        noteTextColor: '#202d3d',
        edgeLabelBackground: '#ffffff',
        critBkgColor: '#f6c9c4',
        critBorderColor: '#b42318',
        taskTextDarkColor: '#202d3d',
        taskTextLightColor: '#202d3d',
        doneTaskBkgColor: '#eaf6f2',
        doneTaskBorderColor: '#237b69',
        xyChart: { backgroundColor: '#ffffff', plotColorPalette: '#1d5fb8, #237b69, #b54708, #173b70' },
      },
      // В Mermaid 12 по умолчанию minNodeWidth и wrappingWidth = 120 px: короткие подписи раздувают схему (текст мельчает
      // при вписывании в колонку), а длинные ломаются в узкие столбики. Подписи в уроках рассчитаны на перенос около 200 px.
      flowchart: { curve: 'basis', minNodeWidth: 0, wrappingWidth: 200 },
      quadrantChart: { chartWidth: 560, chartHeight: 420, pointRadius: 6, pointLabelFontSize: 14, quadrantLabelFontSize: 15 },
      // ширину Gantt берёт у контейнера отрисовки (renderSvg — шириной с колонку); шрифт по умолчанию 11 px — мелко
      gantt: { fontSize: 13, sectionFontSize: 13, barHeight: 24, leftPadding: 90 },
      usecase: { actorFontSize: 14 },
    })
    return m
  })
  return loading
}

// Рендер строго по одному: параллельные render() в Mermaid мешают друг другу
let queue: Promise<unknown> = Promise.resolve()
function renderSvg(code: string, width: number) {
  const job = queue.then(async () => {
    const m = await loadMermaid()
    await m.parse(code) // синтаксическая ошибка — до render, иначе mermaid оставляет мусор в body
    const id = `diagram-${++seq}`
    // невидимый контейнер шириной с колонку урока: от его ширины Gantt считает свою (иначе — от body)
    const host = document.createElement('div')
    host.style.cssText = `position:absolute;left:-10000px;top:0;visibility:hidden;width:${width || 800}px`
    document.body.append(host)
    try {
      return { id, svg: (await m.render(id, code, host)).svg }
    } finally {
      host.remove()
    }
  })
  queue = job.catch(() => {})
  return job
}

/** Размер схемы по viewBox из SVG, который вернул Mermaid. */
function box(svg: string) {
  const m = /viewBox="\S+ \S+ ([\d.]+) ([\d.]+)/.exec(svg)
  return { w: Number(m?.[1]) || 0, h: Number(m?.[2]) || 0 }
}
const vbWidth = (svg: string) => box(svg).w
type Rendered = { id: string; svg: string }
/** Во сколько раз схемы ужмутся в колонку шириной avail (1 — не ужмутся). */
const shrink = (rs: Rendered[], avail: number) => Math.min(1, avail / Math.max(...rs.map((r) => box(r.svg).w)))
/** Высота на странице после ужатия. */
const shown = (rs: Rendered[], avail: number) => Math.max(...rs.map((r) => box(r.svg).h)) * shrink(rs, avail)
const DIR = /^(\s*(?:%%\{[\s\S]*?\}%%\s*)?(?:(?:flowchart|graph)[ \t]+|usecase-beta\s*\n\s*direction[ \t]+))(LR|RL|TB|TD|BT)\b/
/** flowchart / usecase в другой ориентации: длинная цепочка встаёт столбиком, плоский веер — колонкой. */
const turn = (code: string) => code.replace(DIR, (_, head: string, dir: string) => head + (dir === 'LR' || dir === 'RL' ? 'TB' : 'LR'))

/**
 * Схема, которая в колонке ужимается сильнее чем до 0.75 (подписи мельче ~11 px), пробуется в другой ориентации;
 * берётся та, что ужимается меньше, если она не выше 1100 px. Вертикальная схема кладётся набок, только если она
 * плоская (ширина ≥ 3 высоты — веер понятий): у деревьев «левый/правый потомок» из пояснений должен остаться слева/справа.
 * Слои пошаговой схемы поворачиваются все вместе, иначе они не совпадут.
 * ponytail: ширина колонки меряется один раз при монтировании — поворот телефона схему не перестраивает.
 */
async function renderFit(codes: string[], avail: number) {
  const a = await Promise.all(codes.map((c) => renderSvg(c, avail)))
  const dir = DIR.exec(codes[0] ?? '')?.[2]
  if (!avail || !dir || shrink(a, avail) >= 0.75) return a
  const { w, h } = box(a[0]!.svg)
  if (dir !== 'LR' && dir !== 'RL' && w < 3 * h) return a
  const b = await Promise.all(codes.map((c) => renderSvg(turn(c), avail)))
  return shrink(b, avail) > shrink(a, avail) + 0.05 && shown(b, avail) <= 1100 ? b : a
}

/** Окно «Развернуть»: натуральная ширина схемы (styles.css увеличивает её в 1.25 раза, окно прокручивается). */
function naturalWidth(svgs: string[]) {
  const w = Math.max(...svgs.map(vbWidth))
  return w ? ({ '--w': `${w}px` } as React.CSSProperties) : undefined
}

/** Ширина, доступная схеме: внутренняя ширина рамки без отступов. */
function frameWidth(root: HTMLElement | null) {
  const el = root?.querySelector('.diagram-frame')
  if (!el) return 0
  const cs = getComputedStyle(el)
  return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
}

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Общие классы для пошаговых flowchart-схем: текущий шаг, готово, в очереди, скрыто до своего шага. */
const STEP_CLASSES = `
  classDef now fill:#fde7c8,stroke:#b54708,stroke-width:2.5px,color:#202d3d
  classDef done fill:#d9f0e8,stroke:#237b69,stroke-width:2px,color:#173b70
  classDef open fill:#dcebf8,stroke:#1d5fb8,stroke-width:2px,stroke-dasharray:5 3,color:#173b70
  classDef dim opacity:0.35
  classDef ghost opacity:0
  classDef hot stroke:#b54708,stroke-width:3px
  classDef path stroke:#237b69,stroke-width:3.5px`
// перед типом может стоять `%%{init: …}%%` — так плотные схемы (таблицы, матрицы) задают себе меньшие отступы
const withStepClasses = (code: string) => (/^\s*(%%\{.*?\}%%\s*)?(flowchart|graph)\b/s.test(code) ? `${code}\n${STEP_CLASSES}` : code)

function Frame({ children, onExpand }: { children: ReactNode; onExpand?: () => void }) {
  return (
    // ponytail: сверху резервируем полосу под кнопку «развернуть», иначе она закрывает подписи в углу схемы
    <div className={cx('diagram-frame relative overflow-x-auto rounded-xl border border-divider bg-diagram p-4 sm:p-5', onExpand && 'pt-12 sm:pt-12')}>
      {children}
      {onExpand && (
        <button type="button" onClick={onExpand} className="diagram-expand" aria-label={tr('Развернуть диаграмму')} title={tr('Развернуть')}>
          <Maximize2 size={15} aria-hidden />
        </button>
      )}
    </div>
  )
}

function Caption({ caption, icon: Icon = Shapes }: { caption?: string; icon?: typeof Shapes }) {
  if (!caption) return null
  return (
    <figcaption className="mt-2 flex items-start justify-center gap-1.5 text-center text-sm leading-snug text-muted [text-wrap:pretty]">
      <Icon size={15} className="mt-0.5 shrink-0 text-action" aria-hidden /> {caption}
    </figcaption>
  )
}

function Fallback({ error, code }: { error: string; code: string }) {
  return (
    <div role="alert" className="text-sm">
      <p className="font-medium text-error">{tr('Диаграмма не отрисовалась: {e}', { e: error })}</p>
      <pre className="mt-2 max-h-60 overflow-auto text-xs">{code}</pre>
    </div>
  )
}

const Skeleton = () => <div className="h-48 animate-pulse rounded-lg bg-canvas" aria-label={tr('Загрузка диаграммы')} />

function Dialog({ dialog, title, children }: { dialog: React.RefObject<HTMLDialogElement | null>; title: string; children: ReactNode }) {
  return (
    <dialog
      ref={dialog}
      className="diagram-dialog m-auto max-h-[92dvh] w-[min(1200px,96vw)] rounded-xl bg-surface p-0 shadow-2xl backdrop:bg-solid/40"
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-divider bg-surface px-4 py-2.5">
        <p className="text-sm font-medium text-navy">{title}</p>
        <button type="button" onClick={() => dialog.current?.close()} className="icon-btn" aria-label={tr('Закрыть')}>
          <X size={18} aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  )
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Схема «собирается», когда доезжает до экрана: узлы появляются в порядке чтения (слева направо или сверху вниз),
 * связи прорисовываются от начала к концу. Только opacity/filter/stroke-dash — transform у SVG-групп занят Mermaid.
 */
function useBuildIn(frame: React.RefObject<HTMLElement | null>, ready: boolean) {
  useEffect(() => {
    const el = frame.current?.querySelector<HTMLElement>('.diagram-svg')
    const svg = el?.querySelector('svg')
    if (!el || !svg || reducedMotion()) return
    const nodes = [...svg.querySelectorAll<SVGGElement>('g.node, g.cluster, g.edgeLabel')]
    const edges = [...svg.querySelectorAll<SVGPathElement>('path.flowchart-link')]
    if (nodes.length + edges.length < 3) return
    el.classList.add('build')
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        io.disconnect()
        const box = svg.getBoundingClientRect()
        const lr = box.width > box.height * 1.2
        const at = (r: DOMRect) => Math.round((lr ? (r.left - box.left) / box.width : (r.top - box.top) / box.height) * 1100)
        for (const g of nodes) g.style.setProperty('--d', `${at(g.getBoundingClientRect())}ms`)
        for (const p of edges) {
          p.style.setProperty('--len', String(Math.ceil(p.getTotalLength())))
          p.style.setProperty('--d', `${at(p.getBoundingClientRect()) + 140}ms`)
        }
        el.classList.replace('build', 'play')
        t = window.setTimeout(() => el.classList.remove('play'), 2200)
      },
      // верх схемы доехал до нижней четверти экрана; порог по доле площади не сработал бы у схем выше экрана
      { rootMargin: '0px 0px -25% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
      el.classList.remove('build', 'play')
    }
  }, [frame, ready])
}

export function Diagram({ code, caption }: { code: string; caption?: string }) {
  const [svg, setSvg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const fig = useRef<HTMLElement>(null)
  useBuildIn(fig, Boolean(svg))

  useEffect(() => {
    let alive = true
    renderFit([code], frameWidth(fig.current))
      .then(([r]) => alive && setSvg(r!.svg))
      .catch((e: unknown) => alive && setError(errText(e)))
    return () => {
      alive = false
    }
  }, [code])

  return (
    <figure ref={fig} className="diagram">
      <Frame onExpand={svg ? () => dialog.current?.showModal() : undefined}>
        {/* SVG собран mermaid с securityLevel: 'strict' (DOMPurify) из контента репозитория */}
        {svg ? <div className="diagram-svg" dangerouslySetInnerHTML={{ __html: svg }} /> : error ? <Fallback error={error} code={code} /> : <Skeleton />}
      </Frame>
      <Caption caption={caption} />
      {svg && (
        <Dialog dialog={dialog} title={caption ?? tr('Диаграмма')}>
          <div className="diagram-svg diagram-svg--full overflow-auto bg-diagram p-5" style={naturalWidth([svg])} dangerouslySetInnerHTML={{ __html: svg }} />
        </Dialog>
      )}
    </figure>
  )
}

/* ---------- Пошаговая диаграмма ---------- */

/** Время показа шага при автопросмотре: дольше для длинного пояснения. */
const stepMs = (narration: string) => Math.min(7000, Math.max(2600, 1800 + narration.length * 38))

/**
 * Скрытые до своего шага связи. В flowchart связь получает `class eN ghost` (Mermaid прячет линию, но не подпись),
 * в usecase-beta классов у связей нет — там строка шага `%% ghost-edges: 0 2` (номера связей по порядку объявления).
 */
function applyGhosts(root: HTMLElement, ids: string[], codes: string[]) {
  root.querySelectorAll<HTMLElement>('.steps-layer').forEach((layer, i) => {
    const k = i % ids.length // в figure два набора слоёв: в уроке и в окне «Развернуть»
    const prefix = `${ids[k]}-`
    const hide = (dataId: string, c = 'ghost') =>
      layer.querySelector(`.edgeLabel .label[data-id="${CSS.escape(dataId)}"]`)?.closest('.edgeLabel')?.classList.add(c)
    layer.querySelectorAll<SVGPathElement>('path.flowchart-link').forEach((p) => {
      const style = p.getAttribute('style') ?? ''
      if (/opacity:\s*0(?![.\d])/.test(style)) hide(p.id.slice(prefix.length))
      else if (/opacity:\s*0?\.\d/.test(style)) hide(p.id.slice(prefix.length), 'dim') // приглушённая связь — и подпись тоже
    })
    const listed = /^\s*%%\s*ghost-edges:\s*(.*)$/m.exec(codes[k] ?? '')?.[1]?.match(/\d+/g) ?? []
    for (const e of listed) {
      layer.querySelector(`path[id$="-edge-${e}"]`)?.classList.add('ghost')
      hide(`edge-${e}`)
    }
  })
}

/**
 * Что изменилось относительно предыдущего шага: узел (класс, подпись) получает .changed и вспыхивает,
 * связь — .changed и прорисовывается заново. Сравнение внутри каждого набора слоёв (урок и окно «Развернуть»).
 */
function markChanges(root: HTMLElement, ids: string[]) {
  const n = ids.length
  const sig = [...root.querySelectorAll<HTMLElement>('.steps-layer')].map((layer, j) => {
    const prefix = `${ids[j % n]}-`
    const m = new Map<string, [Element, string]>()
    layer.querySelectorAll('g.node, path.flowchart-link, path[id*="-edge-"]').forEach((el) => {
      const style = el.getAttribute('style') ?? ''
      const hidden = el.classList.contains('ghost') || /opacity:\s*0(?![.\d])/.test(style)
      m.set(el.id.replace(prefix, ''), [el, hidden ? 'hidden' : `${el.getAttribute('class')}|${style}|${el.textContent}`])
    })
    return m
  })
  sig.forEach((m, j) => {
    if (j % n === 0) return
    for (const [key, [el, now]] of m) {
      if (now === 'hidden' || sig[j - 1]!.get(key)?.[1] === now) continue
      el.classList.add('changed')
      if (el instanceof SVGPathElement) el.style.setProperty('--len', String(Math.ceil(el.getTotalLength())))
    }
  })
}

/** **жирный** в пояснении шага — для ключевого вывода. */
const rich = (s: string) => s.split(/\*\*(.+?)\*\*/g).map((x, k) => (k % 2 ? <strong key={k}>{x}</strong> : x))

export function StepDiagram({ code, caption }: { code: string; caption?: string }) {
  const steps = useMemo(() => parseSteps(code), [code])
  const [layers, setLayers] = useState<{ id: string; svg: string }[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const autoplayed = useRef(false)
  const n = steps.length

  useEffect(() => {
    let alive = true
    renderFit(
      steps.map((s) => withStepClasses(s.code)),
      frameWidth(root.current),
    )
      .then((r) => alive && setLayers(r))
      .catch((e: unknown) => alive && setError(errText(e)))
    return () => {
      alive = false
    }
  }, [steps])

  useLayoutEffect(() => {
    if (!layers || !root.current) return
    const ids = layers.map((l) => l.id)
    applyGhosts(root.current, ids, steps.map((s) => s.code))
    markChanges(root.current, ids)
  }, [layers, steps])

  // автопросмотр: следующий шаг по таймеру, на последнем — стоп
  useEffect(() => {
    if (!playing) return
    if (i >= n - 1) return setPlaying(false)
    const t = setTimeout(() => setI((x) => Math.min(x + 1, n - 1)), stepMs(steps[i]!.narration))
    return () => clearTimeout(t)
  }, [playing, i, n, steps])

  // один раз сам начинает показ, когда схема полностью на экране (если пользователь не просил меньше движения)
  useEffect(() => {
    const el = root.current
    if (!el || !layers || reducedMotion()) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !autoplayed.current) {
          autoplayed.current = true
          setPlaying(true)
        }
      },
      { threshold: 0.75 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [layers])

  const go = useCallback(
    (to: number) => {
      autoplayed.current = true
      setPlaying(false)
      setI(Math.max(0, Math.min(n - 1, to)))
    },
    [n],
  )
  const toggle = () => {
    autoplayed.current = true
    if (playing) return setPlaying(false)
    if (i >= n - 1) setI(0)
    setPlaying(true)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(i + 1)
    else if (e.key === 'ArrowLeft') go(i - 1)
    else return
    e.preventDefault()
  }

  const stage = (full?: boolean) =>
    layers && (
      <div className={cx('steps-stage', full && 'p-5')} style={full ? naturalWidth(layers.map((l) => l.svg)) : undefined}>
        {layers.map((l, k) => (
          <div
            key={l.id}
            className={cx('diagram-svg steps-layer', full && 'diagram-svg--full')}
            data-active={k === i || undefined}
            aria-hidden={k !== i}
            dangerouslySetInnerHTML={{ __html: l.svg }}
          />
        ))}
      </div>
    )

  const controls = (
    <StepControls
      i={i}
      n={n}
      playing={playing}
      narration={steps[i]?.narration ?? ''}
      duration={stepMs(steps[i]?.narration ?? '')}
      onGo={go}
      onToggle={toggle}
    />
  )

  return (
    <figure ref={root} className="diagram diagram--steps" tabIndex={0} onKeyDown={onKey} aria-roledescription={tr('пошаговая схема')} aria-label={caption ?? tr('Пошаговая схема')}>
      <Frame onExpand={layers ? () => dialog.current?.showModal() : undefined}>
        {layers ? stage() : error ? <Fallback error={error} code={code} /> : <Skeleton />}
      </Frame>
      {layers && controls}
      <Caption caption={caption} icon={Footprints} />
      {layers && (
        <Dialog dialog={dialog} title={caption ?? tr('Пошаговая схема')}>
          <div onKeyDown={onKey}>
            <div className="overflow-auto bg-diagram">{stage(true)}</div>
            <div className="border-t border-divider px-4 pb-4">{controls}</div>
          </div>
        </Dialog>
      )}
    </figure>
  )
}

function StepControls(p: { i: number; n: number; playing: boolean; narration: string; duration: number; onGo: (i: number) => void; onToggle: () => void }) {
  const { i, n, playing } = p
  return (
    <div className="steps-controls">
      <div className="flex items-center gap-1.5">
        <button type="button" className="icon-btn" onClick={() => p.onGo(0)} disabled={i === 0} aria-label={tr('К первому шагу')} title={tr('Сначала')}>
          <RotateCcw size={16} aria-hidden />
        </button>
        <button type="button" className="icon-btn" onClick={() => p.onGo(i - 1)} disabled={i === 0} aria-label={tr('Предыдущий шаг')} title={tr('Назад (←)')}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <button type="button" className="steps-play" onClick={p.onToggle} aria-pressed={playing}>
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden className="translate-x-px" />}
          {playing ? tr('Пауза') : i >= n - 1 ? tr('Ещё раз') : tr('Смотреть')}
        </button>
        <button type="button" className="icon-btn" onClick={() => p.onGo(i + 1)} disabled={i >= n - 1} aria-label={tr('Следующий шаг')} title={tr('Дальше (→)')}>
          <ChevronRight size={20} aria-hidden />
        </button>
        <span className="ml-auto whitespace-nowrap text-sm tabular-nums text-muted">
          <span className="max-sm:sr-only">{tr('Шаг')} </span>
          {tr('{a} из {b}', { a: i + 1, b: n })}
        </span>
      </div>
      <div className="steps-track" role="group" aria-label={tr('Шаги')}>
        {Array.from({ length: n }, (_, k) => (
          <button
            key={k}
            type="button"
            className="steps-seg"
            data-state={k < i ? 'done' : k === i ? (playing ? 'playing' : 'current') : undefined}
            style={k === i && playing ? ({ '--step-ms': `${p.duration}ms` } as React.CSSProperties) : undefined}
            onClick={() => p.onGo(k)}
            aria-label={tr('Шаг {n}', { n: k + 1 })}
            aria-current={k === i ? 'step' : undefined}
          />
        ))}
      </div>
      <p className="steps-narration" aria-live="polite" key={i}>
        <span className="steps-badge">{i + 1}</span>
        <span>{rich(p.narration)}</span>
      </p>
    </div>
  )
}
