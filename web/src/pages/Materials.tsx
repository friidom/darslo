import { FileText, FolderOpen, Lock, ScanText } from 'lucide-react'
import { useMaterials } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { Card, Chip, EmptyState, ErrorState, Loading, PageTitle } from '../components/ui.tsx'

const KIND: Record<string, string> = {
  syllabus: 'Силлабус',
  'exam-requirements': 'Требования к экзамену',
  lecture: 'Лекция',
  slides: 'Слайды',
  lab: 'Лабораторная',
  assignment: 'Задание',
  'past-exam': 'Прошлый экзамен',
  textbook: 'Учебник',
  notes: 'Конспект',
  other: 'Другое',
}
const UNIT: Record<string, string> = { page: 'стр.', slide: 'слайдов', section: 'разделов', file: 'файл', image: 'изображение' }
const EXTRACTION: Record<string, { label: string; tone: 'success' | 'warning' | 'error' | 'neutral' }> = {
  text: { label: 'Текст извлечён', tone: 'success' },
  ocr: { label: 'Распознан OCR', tone: 'success' },
  'partial-ocr': { label: 'Часть страниц без текста', tone: 'warning' },
  'needs-ocr': { label: 'Нужен OCR', tone: 'warning' },
  failed: { label: 'Ошибка извлечения', tone: 'error' },
}

export function Materials() {
  const { course } = useCourseCtx()
  const q = useMaterials(course.id)
  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorState error={q.error} retry={() => q.refetch()} />

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub="Документы, на которые опираются уроки. Ссылки в уроках указывают страницу или слайд.">Материалы</PageTitle>
      <p className="mb-4 flex items-start gap-2 rounded-lg border border-divider bg-surface px-4 py-3 text-sm text-muted">
        <Lock size={16} className="mt-0.5 shrink-0" aria-hidden />
        Оригиналы хранятся отдельно от сайта. Файл открывается студентам только с разрешения преподавателя.
      </p>
      {q.data.length === 0 ? (
        <EmptyState title="Материалы ещё не загружены" icon={<FolderOpen size={20} aria-hidden />}>
          Команда добавляет документы командой <code>npm run ingest -- add &lt;файлы&gt; --course {course.id}</code>. Текст извлекается
          постранично, а документ попадает в манифест источников курса.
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
                    {!m.kindConfirmed && ' (тип предложен автоматически)'} · {m.parts} {UNIT[m.locator] ?? ''}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Chip tone={ex.tone}>{ex.label}</Chip>
                    {m.publishable ? <Chip tone="success">Доступен студентам</Chip> : <Chip>Только для команды</Chip>}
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
