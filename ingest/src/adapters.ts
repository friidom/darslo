import { readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'

/** Документ из любого источника: локальная папка, авторизованный экспорт, ручная загрузка. */
export type IncomingDocument = {
  fileName: string
  read(): Promise<Buffer>
  /** Откуда документ (для отчёта). Никогда не содержит учётных данных. */
  location?: string
}

/**
 * Источник документов. Pipeline не знает, откуда пришёл файл — только адаптер.
 * Сегодня реализован LocalFolderAdapter. Будущие адаптеры (экспорт E-class, официальный API)
 * реализуют тот же интерфейс — см. docs/ECLASS_INTEGRATION.md.
 */
export interface SourceAdapter {
  /** Метка происхождения, попадает в manifest: local-inbox | eclass-export | … */
  readonly name: string
  list(): AsyncIterable<IncomingDocument>
}

const hidden = (name: string) => name.startsWith('.') || name.startsWith('~$')

/** Файлы и папки на диске (рекурсивно). Подходит и для распакованного экспорта E-class. */
export class LocalFolderAdapter implements SourceAdapter {
  constructor(
    private readonly paths: string[],
    readonly name = 'local-inbox',
  ) {}

  async *list(): AsyncIterable<IncomingDocument> {
    for (const p of this.paths) yield* walk(p)
  }
}

function* walk(path: string): Generator<IncomingDocument> {
  if (statSync(path).isDirectory()) {
    for (const name of readdirSync(path).sort()) if (!hidden(name)) yield* walk(join(path, name))
    return
  }
  yield { fileName: basename(path), location: path, read: async () => readFileSync(path) }
}
