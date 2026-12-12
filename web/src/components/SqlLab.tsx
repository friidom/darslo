import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import type { Database, QueryExecResult, SqlJsStatic } from 'sql.js'
import { Button, Card, Loading, cx } from './ui.tsx'
import { tr } from '../i18n.ts'

/**
 * SQL-песочница: SQLite (sql.js, WebAssembly) прямо в браузере, ничего не уходит на сервер.
 * Схема sailors / boats / reserves — как в примерах уроков курса Database; строки придуманы для лаборатории.
 */
const SEED = `
CREATE TABLE sailors (sid INTEGER PRIMARY KEY, sname TEXT NOT NULL, rating INTEGER, age REAL);
CREATE TABLE boats (bid INTEGER PRIMARY KEY, bname TEXT NOT NULL, color TEXT);
CREATE TABLE reserves (sid INTEGER REFERENCES sailors, bid INTEGER REFERENCES boats, day TEXT, PRIMARY KEY (sid, bid, day));
INSERT INTO sailors VALUES (1,'Aziz',7,22.5),(2,'Malika',9,31),(3,'Timur',3,19),(4,'Dilnoza',8,25.5),(5,'Bekzod',10,35),(6,'Nilufar',5,21),(7,'Sardor',7,40),(8,'Kamola',2,18.5);
INSERT INTO boats VALUES (101,'Amu','red'),(102,'Sirdaryo','green'),(103,'Chorvoq','red'),(104,'Aydarkul','blue');
INSERT INTO reserves VALUES (1,101,'2026-10-01'),(1,102,'2026-10-03'),(1,103,'2026-10-08'),(2,101,'2026-10-02'),(2,104,'2026-10-05'),(4,103,'2026-10-04'),(4,104,'2026-10-09'),(5,101,'2026-10-06'),(5,102,'2026-10-07'),(5,103,'2026-10-10'),(5,104,'2026-10-11'),(7,102,'2026-10-12');
`
const EXAMPLES: { label: string; sql: string }[] = [
  { label: 'SELECT', sql: 'SELECT * FROM sailors WHERE rating >= 7 ORDER BY rating DESC;' },
  { label: 'JOIN', sql: "SELECT DISTINCT S.sname\nFROM sailors S JOIN reserves R ON S.sid = R.sid\n  JOIN boats B ON R.bid = B.bid\nWHERE B.color = 'red';" },
  { label: 'GROUP BY', sql: 'SELECT B.bname, COUNT(*) AS reservations\nFROM boats B JOIN reserves R ON B.bid = R.bid\nGROUP BY B.bid\nHAVING COUNT(*) >= 3;' },
  { label: 'EXISTS', sql: 'SELECT S.sname FROM sailors S\nWHERE NOT EXISTS (SELECT * FROM reserves R WHERE R.sid = S.sid);' },
  { label: 'Division', sql: '-- sailors who reserved every boat\nSELECT S.sname FROM sailors S\nWHERE NOT EXISTS (\n  SELECT B.bid FROM boats B\n  EXCEPT\n  SELECT R.bid FROM reserves R WHERE R.sid = S.sid);' },
  { label: 'EXPLAIN', sql: "EXPLAIN QUERY PLAN\nSELECT S.sname FROM sailors S JOIN reserves R ON S.sid = R.sid WHERE R.bid = 103;" },
]
const MAX_ROWS = 200
const KEY = 'darslo:lab:sql'

let engine: Promise<SqlJsStatic> | null = null
// база живёт на уровне модуля: переключение вкладок Лаборатории её не сбрасывает
let shared: Database | null = null
const loadEngine = () =>
  (engine ??= Promise.all([import('sql.js'), import('sql.js/dist/sql-wasm-browser.wasm?url')]).then(([m, wasm]) => m.default({ locateFile: () => wasm.default })))

function readQuery() {
  try {
    return localStorage.getItem(KEY) ?? EXAMPLES[1]!.sql
  } catch {
    return EXAMPLES[1]!.sql
  }
}

export function SqlLab() {
  const db = useRef<Database | null>(shared)
  const [ready, setReady] = useState<'loading' | 'ok' | 'error'>('loading')
  const [sql, setSql] = useState(readQuery)
  const [out, setOut] = useState<{ results: QueryExecResult[]; changes: number; ms: number } | { error: string } | null>(null)

  const reset = useCallback(async () => {
    const SQL = await loadEngine()
    shared?.close()
    shared = db.current = new SQL.Database()
    shared.exec(SEED)
    setOut(null)
  }, [])

  useEffect(() => {
    ;(shared ? Promise.resolve() : reset()).then(
      () => setReady('ok'),
      () => setReady('error'),
    )
  }, [reset])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, sql)
    } catch {
      /* без localStorage запрос живёт до перезагрузки */
    }
  }, [sql])

  const run = () => {
    if (!db.current) return
    const t = performance.now()
    const total = () => Number(db.current!.exec('SELECT total_changes()')[0]!.values[0]![0])
    try {
      const before = total()
      const results = db.current.exec(sql)
      setOut({ results, changes: total() - before, ms: performance.now() - t })
    } catch (e) {
      setOut({ error: e instanceof Error ? e.message : String(e) })
    }
  }

  if (ready === 'loading') return <Loading label={tr('Загружаем SQLite…')} />
  if (ready === 'error')
    return <p className="rounded-lg border border-error/30 bg-error-soft px-3 py-2 text-sm text-error">{tr('Не удалось загрузить SQLite (WebAssembly). Обновите страницу.')}</p>

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={tr('Примеры запросов')}>
          {EXAMPLES.map((x) => (
            <button key={x.label} type="button" onClick={() => setSql(x.sql)} className="min-h-9 rounded-full border border-divider bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-action/40">
              {x.label}
            </button>
          ))}
        </div>
        <textarea
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              run()
            }
          }}
          spellCheck={false}
          aria-label={tr('SQL-запрос')}
          className="h-40 w-full rounded-lg border border-divider bg-canvas px-3 py-2 font-mono text-sm leading-relaxed focus:border-action"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={run}>
            <Play size={16} aria-hidden /> {tr('Выполнить')}
          </Button>
          <Button variant="secondary" onClick={() => void reset()}>
            <RotateCcw size={16} aria-hidden /> {tr('Сбросить базу')}
          </Button>
          <span className="text-xs text-muted">{tr('Ctrl/⌘ + Enter — выполнить. Изменения живут до сброса или перезагрузки страницы.')}</span>
        </div>
      </Card>

      {out && 'error' in out && (
        <p role="alert" className="rounded-lg border border-error/30 bg-error-soft px-3 py-2 font-mono text-sm text-error">
          {out.error}
        </p>
      )}
      {out && 'results' in out && (
        <div className="space-y-4">
          {out.results.length === 0 && <p className="text-sm text-muted">{tr('Готово. Изменено строк: {n}.', { n: out.changes })}</p>}
          {out.results.map((r, k) => (
            <Card key={k} className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm tabular-nums">
                  <thead className="bg-canvas text-left">
                    <tr>
                      {r.columns.map((c, i) => (
                        <th key={i} className="whitespace-nowrap px-3 py-2 font-semibold text-navy">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider">
                    {r.values.slice(0, MAX_ROWS).map((row, i) => (
                      <tr key={i}>
                        {row.map((v, j) => (
                          <td key={j} className={cx('whitespace-nowrap px-3 py-1.5', v == null && 'text-muted italic')}>
                            {v == null ? 'NULL' : v instanceof Uint8Array ? `BLOB(${v.length})` : String(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-divider px-3 py-1.5 text-xs text-muted">
                {r.values.length > MAX_ROWS ? tr('Показаны первые {n} строк из {total}.', { n: MAX_ROWS, total: r.values.length }) : tr('Строк: {n}', { n: r.values.length })} · {Math.max(1, Math.round(out.ms))} ms
              </p>
            </Card>
          ))}
        </div>
      )}

      <details className="text-sm text-muted">
        <summary className="cursor-pointer text-action">{tr('Схема учебной базы')}</summary>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-canvas p-3 font-mono text-xs leading-relaxed text-ink">
          {'sailors (sid PK, sname, rating, age)\nboats (bid PK, bname, color)\nreserves (sid → sailors, bid → boats, day)'}
        </pre>
        <p className="mt-1">{tr('Схема — как в примерах уроков курса Database; имена и данные придуманы для лаборатории. Запросы выполняет SQLite прямо в браузере, на сервер ничего не отправляется.')}</p>
      </details>
    </div>
  )
}
