import { strToU8, zipSync } from 'fflate'

/**
 * Синтетический PDF для тестов: страница 1 — текстовый слой, страница 2 — только картинка (как скан).
 * Не содержит академического контента.
 */
export function makeSamplePdf(): Buffer {
  const text =
    'BT /F1 18 Tf 72 720 Td (DARSLO SAMPLE DOCUMENT) Tj 0 -28 Td /F1 12 Tf (Synthetic test file. Not academic content. Page one.) Tj ET'
  const image = 'q 200 0 0 200 72 400 cm BI /W 2 /H 2 /CS /G /BPC 8 /F /AHx ID 00FFFF00> EI Q'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 7 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << >> /Contents 6 0 R >>',
    `<< /Length ${image.length} >>\nstream\n${image}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((body, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(pdf, 'latin1')
}

/** Минимальный DOCX: заголовок + абзацы. */
export function makeSampleDocx(): Buffer {
  const p = (t: string, style?: string) =>
    `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t>${t}</w:t></w:r></w:p>`
  const xml = `<?xml version="1.0"?><w:document xmlns:w="w"><w:body>${p('Intro', 'Heading1')}${p('Sample paragraph one &amp; more.')}${p('Part two', 'Heading1')}${p('Sample paragraph two.')}</w:body></w:document>`
  return Buffer.from(zipSync({ 'word/document.xml': strToU8(xml) }))
}

/** Минимальный PPTX: два слайда, второй — без текста. */
export function makeSamplePptx(): Buffer {
  const slide = (t: string) =>
    `<?xml version="1.0"?><p:sld xmlns:p="p" xmlns:a="a"><p:cSld><p:spTree>${t ? `<a:p><a:r><a:t>${t}</a:t></a:r></a:p>` : '<p:pic/>'}</p:spTree></p:cSld></p:sld>`
  return Buffer.from(
    zipSync({
      'ppt/slides/slide1.xml': strToU8(slide('Sample slide title with enough text')),
      'ppt/slides/slide2.xml': strToU8(slide('')),
    }),
  )
}
