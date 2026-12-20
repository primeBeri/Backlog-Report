// Enforces the adapter boundary: hooks/register.tsx is the only module that
// imports the Claude Code mods API or touches its runtime ($, h, Fragment).
// Every module under hooks/lib, in any subfolder, is pure and testable
// without Claude Code.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const lib = join(root, 'hooks', 'lib')
const forbidden = [
  [/from\s+['"]claude-code(\/[^'"]*)?['"]/, "imports 'claude-code'"],
  [/\$\s*\.\s*[a-z]/, 'uses $'],
  [/\bh\s*\(/, 'calls h()'],
]

/** Every file under a folder, subfolders included. */
const walk = dir => readdirSync(dir).flatMap(name => {
  const path = join(dir, name)
  return statSync(path).isDirectory() ? walk(path) : [path]
})

const problems = []
for (const path of walk(lib)) {
  const shown = relative(root, path).replaceAll('\\', '/')
  if (/\.[jt]sx$/.test(path)) problems.push(`${shown} is a JSX file (JSX belongs in the adapter)`)
  const text = readFileSync(path, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [re, what] of forbidden) if (re.test(text)) problems.push(`${shown} ${what}`)
}
const adapter = readFileSync(join(root, 'hooks', 'register.tsx'), 'utf8')
if (!/from\s+['"]claude-code['"]/.test(adapter)) problems.push('hooks/register.tsx does not import claude-code')
if (problems.length) {
  console.error('Adapter boundary broken:\n  ' + problems.join('\n  '))
  process.exit(1)
}
console.log('adapter boundary ok: only hooks/register.tsx uses the mods API')
