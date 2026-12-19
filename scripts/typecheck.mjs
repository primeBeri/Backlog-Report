// Type-checks with tsc against the Claude Code API declarations that the
// engine writes into .claude-plugin/types/ (gitignored) each time it loads
// this mod in an interactive session. They are Anthropic's and are not
// redistributed in this repository. Without them the check is skipped,
// loudly, so `npm run build` still runs the other checks.
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const API = '.claude-plugin/types/claude-code/index.d.ts'

if (!existsSync(API)) {
  console.warn(
    `\n!! Type check SKIPPED: ${API} is missing.\n` +
      '!! Claude Code writes it when it loads this mod: run `claude --plugin-dir .`\n' +
      '!! here once (interactive), quit, then run the build again.\n',
  )
  process.exit(0)
}

const tsc = spawnSync('tsc', ['-p', 'tsconfig.json'], { stdio: 'inherit', shell: true })
process.exit(tsc.status ?? 1)
