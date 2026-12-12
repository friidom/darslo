import { StrictMode, type ComponentType } from 'react'
import { useLang } from './i18n.ts'
import { initTheme } from './theme.ts'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import 'katex/dist/katex.min.css'
import './styles.css'
import { AppShell } from './components/AppShell.tsx'
import { CourseLayout } from './components/CourseLayout.tsx'
import { Dashboard } from './pages/Dashboard.tsx'
import { CourseOverview } from './pages/CourseOverview.tsx'
import { Materials } from './pages/Materials.tsx'
import { NotFound } from './pages/NotFound.tsx'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
})

// Страницы с markdown/KaTeX грузятся отдельно — главная и roadmap открываются быстрее на мобильном
const page =
  <M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M) =>
  async () => ({ Component: (await load())[name] as ComponentType })

// Сайт может лежать в подпапке (GitHub Pages: /<repo>/). Vite подставляет BASE_URL из --base при сборке.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Dashboard /> },
      {
        path: 'courses/:courseId',
        element: <CourseLayout />,
        children: [
          { index: true, element: <CourseOverview /> },
          { path: 'practice', lazy: page(() => import('./pages/Practice.tsx'), 'Practice') },
          { path: 'exam', lazy: page(() => import('./pages/Exam.tsx'), 'Exam') },
          { path: 'glossary', lazy: page(() => import('./pages/Glossary.tsx'), 'Glossary') },
          { path: 'materials', element: <Materials /> },
          { path: 'notes', lazy: page(() => import('./pages/Notes.tsx'), 'Notes') },
        ],
      },
      { path: 'lab', lazy: page(() => import('./pages/Lab.tsx'), 'Lab') },
      { path: 'courses/:courseId/learn/:topicId', lazy: page(() => import('./pages/Lesson.tsx'), 'Lesson') },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: BASE })

// Строки интерфейса считаются при рендере, а элементы маршрутов созданы один раз — поэтому смена языка
// перемонтирует дерево. ponytail: теряется локальное состояние страниц; LangSwitch предупреждает, если идёт попытка.
function Root() {
  return <RouterProvider key={useLang()} router={router} />
}

initTheme() // до первого рендера: тема уже стоит на <html>, без вспышки светлой
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Root />
    </QueryClientProvider>
  </StrictMode>,
)
