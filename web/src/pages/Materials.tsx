import { FileText, FolderOpen, Lock, ScanText } from 'lucide-react'
import { useMaterials } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { Card, Chip, EmptyState, ErrorState, Loading, PageTitle } from '../components/ui.tsx'
import { tr } from '../i18n.ts'

const KIND: Record<string, string> = {
  get syllabus() { return tr('Силлабус') },
  get 'exam-requirements'() { return tr('Требования к экзамену') },
  get lecture() { return tr('Лекция') },
  get slides() { return tr('Слайды') },
  get lab() { return tr('Лабораторная') },
  get assignment() { return tr('Задание') },
  get 'past-exam'() { return tr('Прошлый экзамен') },
  get textbook() { return tr('Учебник') },
  get notes() { return tr('Конспект') },
  get other() { return tr('Другое') },
}
const UNIT: Record<string, string> = { get page() { return tr('стр.') }, get slide() { return tr('слайдов') }, get section() { return tr('разделов') }, get file() { return tr('файл') }, get image() { return tr('изображение') } }
const EXTRACTION: Record<string, { label: string; tone: 'success' | 'warning' | 'error' | 'neutral' }> = {
  text: { get label() { return tr('Текст извлечён') }, tone: 'success' },
  ocr: { get label() { return tr('Распознан OCR') }, tone: 'success' },
  'partial-ocr': { get label() { return tr('Часть страниц без текста') }, tone: 'warning' },
  'needs-ocr': { get label() { return tr('Нужен OCR') }, tone: 'warning' },
  failed: { get label() { return tr('Ошибка извлечения') }, tone: 'error' },
}

export function Materials() {
  const { course } = useCourseCtx()
  const q = useMaterials(course.id)
  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorState error={q.error} retry={() => q.refetch()} />

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub={tr('Документы, на которые опираются уроки. Ссылки в уроках указывают страницу или слайд.')}>{tr('Материалы')}</PageTitle>
      <p className="mb-4 flex items-start gap-2 rounded-lg border border-divider bg-surface px-4 py-3 text-sm text-muted">
        <Lock size={16} className="mt-0.5 shrink-0" aria-hidden />
        {tr('Оригиналы хранятся отдельно от сайта. Файл открывается студентам только с разрешения преподавателя.')}
      </p>
      {q.data.length === 0 ? (
        <EmptyState title={tr('Материалы ещё не загружены')} icon={<FolderOpen size={20} aria-hidden />}>
          {tr('Команда добавляет документы командой')} <code>npm run ingest -- add &lt;files&gt; --course {course.id}</code>.
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {q.data.map((m) => {
            const ex = EXTRACTION[m.extraction] ?? { label: m.extraction, tone: 'neutral' as const }
            return (
              <Card key={m.id} className="flex items-start gap-3 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-navy">
                  {m.extraction.includes('ocr') ? <ScanText size={20} aria-hidden /> : <FileText size={20} aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium leading-snug">{m.title}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {KIND[m.kind] ?? m.kind}
                    {!m.kindConfirmed && ` (${tr('тип предложен автоматически')})`} · {m.parts} {UNIT[m.locator] ?? ''}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Chip tone={ex.tone}>{ex.label}</Chip>
                    {m.publishable ? <Chip tone="success">{tr('Доступен студентам')}</Chip> : <Chip>{tr('Только для команды')}</Chip>}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
