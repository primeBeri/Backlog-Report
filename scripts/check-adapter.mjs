// Enforces the adapter boundary: hooks/register.tsx is the only module that
// imports the Claude Code mods API or touches its runtime ($, h, Fragment).
// Every module under hooks/lib is pure and testable without Claude Code.
import { readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const lib = join(root, 'hooks', 'lib')
const forbidden = [
  [/from\s+['"]claude-code(\/[^'"]*)?['"]/, "imports 'claude-code'"],
  [/\$\s*\.\s*[a-z]/, 'uses $'],
  [/\bh\s*\(/, 'calls h()'],
]
const problems = []
for (const name of readdirSync(lib)) {
  if (/\.[jt]sx$/.test(name)) problems.push(`hooks/lib/${name} is a JSX file (JSX belongs in the adapter)`)
  const text = readFileSync(join(lib, name), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [re, what] of forbidden) if (re.test(text)) problems.push(`hooks/lib/${name} ${what}`)
}
const adapter = readFileSync(join(root, 'hooks', 'register.tsx'), 'utf8')
if (!/from\s+['"]claude-code['"]/.test(adapter)) problems.push('hooks/register.tsx does not import claude-code')
if (problems.length) {
  console.error('Adapter boundary broken:\n  ' + problems.join('\n  '))
  process.exit(1)
}
console.log('adapter boundary ok: only hooks/register.tsx uses the mods API')
