// CFG-03: use TypeScript's real config resolution and program graph.
import assert from 'node:assert/strict'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('../', import.meta.url))
const relative = file => path.relative(root, file).split(path.sep).join('/')
const read = file => {
  const config = ts.readConfigFile(path.join(root, file), ts.sys.readFile)
  assert.equal(config.error, undefined, 'Cannot read ' + file)
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root)
  assert.equal(parsed.errors.length, 0, 'Invalid config: ' + file)
  return parsed
}
const next = read('tsconfig.json')
const pages = read('tsconfig.pages.json')
for (const config of [next, pages]) {
  assert.equal(config.options.strict, true)
  assert.equal(config.options.noEmit, true)
}
const originalSrc = ts.sys.readDirectory(path.join(root, 'src'), ['.ts', '.tsx'],
  ['node_modules'], ['**/*.ts', '**/*.tsx'])
const pagesFiles = new Set(pages.fileNames.map(relative))
for (const file of originalSrc) {
  assert(pagesFiles.has(relative(file)), 'Lost previous src typecheck: ' + relative(file))
}
const nextRoots = new Set(next.fileNames.map(relative))
for (const entry of ['next-env.d.ts', 'next.config.ts', 'app/layout.tsx', 'app/portal.tsx',
  'src/Root.tsx', 'src/App.tsx']) {
  assert(nextRoots.has(entry), 'Missing Next typecheck entry: ' + entry)
}
assert([...nextRoots].some(file => file.startsWith('.next/types/')), 'Missing generated route types')
const nextProgram = ts.createProgram(next.fileNames, next.options)
const sources = nextProgram.getSourceFiles().map(file => relative(file.fileName))
assert(!sources.some(file => /(?:^|\/)vite\/client\.d\.ts$/.test(file)),
  'Vite client globals leaked into the Next program')
assert(!sources.includes('src/main.tsx') && !sources.includes('src/PagesDemo.tsx'),
  'Public Pages entry leaked into Next program')
console.log('PASS CFG-03: Next default type graph, generated routes, isolated Pages and retained src coverage')
