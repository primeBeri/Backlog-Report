// On Windows, npm installs `backlog` as a .cmd shim, and the engine refuses
// any argument with a line end that would pass through cmd.exe (seen live,
// 2026-12-19). The shim only runs `node <its folder>\node_modules\backlog.md\cli.js`,
// so the same CLI can be reached through node, with no cmd.exe in between
// (decision-8). Used only after that refusal, and only when both answer
// `--version` alike.
import type { RunCli } from './backlog-client.ts'

/** The engine's refusal of a line end bound for cmd.exe. */
export const CMD_LINE_END = /line end or Ctrl-Z cannot go through cmd\.exe/i

/** `['node', '<shim folder>\node_modules\backlog.md\cli.js']`, or undefined when there is no such shim or it is not the same CLI. */
export const findDirectCli = async (run: RunCli): Promise<string[] | undefined> => {
  try {
    const where = await run(['where.exe', 'backlog'])
    if (where.exitCode !== 0) return undefined
    const shim = where.stdout.split(/\r?\n/).map(line => line.trim()).find(line => /\.cmd$/i.test(line))
    if (!shim) return undefined
    const folder = shim.slice(0, Math.max(shim.lastIndexOf('\\'), shim.lastIndexOf('/')))
    const cli = `${folder}\\node_modules\\backlog.md\\cli.js`
    const expected = await run(['backlog', '--version'])
    const direct = await run(['node', cli, '--version'])
    const version = expected.stdout.trim()
    if (expected.exitCode !== 0 || direct.exitCode !== 0 || version === '' || direct.stdout.trim() !== version) return undefined

    return ['node', cli]
  } catch {
    return undefined
  }
}
