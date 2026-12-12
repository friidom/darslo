import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { EN, UZ } from '../../web/src/i18n-dict.ts'

const src = join(import.meta.dirname, '..', '..', 'web', 'src')
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) =>
    statSync(join(dir, n)).isDirectory()
      ? files(join(dir, n))
      : /\.tsx?$/.test(n)
        ? [join(dir, n)]
        : [],
  )
const ui = files(src).filter((f) => !/i18n(-dict)?\.ts$/.test(f))
const keys = new Set(
  ui.flatMap((f) =>
    [...readFileSync(f, 'utf8').matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)].map((m) =>
      m[1]!.replace(/\\'/g, "'"),
    ),
  ),
)
// ошибки сервера показываются через tr(body.error) — их тоже переводим
const server = join(import.meta.dirname, '..', '..', 'server', 'src')
for (const f of files(server))
  for (const m of readFileSync(f, 'utf8').matchAll(/(?:HttpError\(\d+, |error: )'([^']+)'/g))
    keys.add(m[1]!)
const holes = (s: string) =>
  [...s.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',')

test('каждая строка интерфейса переведена на en и uz с теми же плейсхолдерами', () => {
  assert.ok(keys.size > 200, `нашлось только ${keys.size} ключей tr()`)
  for (const [name, dict] of [
    ['EN', EN],
    ['UZ', UZ],
  ] as const) {
    const missing = [...keys].filter((k) => !(k in dict))
    assert.deepEqual(missing, [], `${name}: нет перевода`)
    for (const k of keys) assert.equal(holes(dict[k]!), holes(k), `${name}: плейсхолдеры в «${k}»`)
  }
})

test('в узбекском — латиница и ʻ (U+02BB), без кириллицы и ASCII-апострофа в oʻ/gʻ', () => {
  for (const [k, v] of Object.entries(UZ)) {
    assert.doesNotMatch(v, /[А-Яа-яЁё]/, `кириллица в переводе «${k}»`)
    assert.doesNotMatch(v, /[oOgG]['‘’`]/, `oʻ/gʻ не через U+02BB в «${k}»`)
  }
})

test('в коде интерфейса не осталось русских строк вне tr() и комментариев', () => {
  const stray: string[] = []
  for (const f of files(src)) {
    if (/i18n(-dict)?\.ts$/.test(f)) continue
    readFileSync(f, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        const code = line
          .replace(/\btr\('(?:[^'\\]|\\.)*'/g, '')
          .replace(/\/\/.*$|\/\*.*?\*\/|\{\/\*.*?\*\/\}/g, '')
          .replace(/^\s*\*.*$/, '')
        if (/[А-Яа-яЁё]/.test(code))
          stray.push(`${f.slice(src.length + 1)}:${i + 1}: ${line.trim().slice(0, 90)}`)
      })
  }
  assert.deepEqual(stray, [])
})
