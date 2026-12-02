import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { cx } from './ui.tsx'

/** Короткий markdown: формулировки вопросов, разборы, определения. */
export function Md({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cx('[&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_code]:font-mono [&_code]:text-[0.9em]', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
