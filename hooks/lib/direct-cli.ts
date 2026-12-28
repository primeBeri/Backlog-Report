// On Windows, npm installs `backlog` as a .cmd shim, and the engine refuses
// any argument with a line end that would pass through cmd.exe (seen live,
// 2026-12-19). The shim only runs `node <its folder>\node_modules\backlog.md\cli.js`,
// so the same CLI can be reached through node, with no cmd.exe in between
// (decision-8). Used only after that refusal, and only when both answer
// `--version` alike.
//
// TASK-41: other installers write other shims. When the npm layout does not
// answer, the cli.js path is read from the .cmd shim's own text (pnpm names it,
// relative to the shim or absolute), and a Volta shim, which names none, is
// looked up in Volta's package image beside its bin folder. Every candidate is
// still checked against `backlog --version`.
//
// TASK-67: only an install found through PATH counts. `where.exe backlog`
// looks in the folder it runs in before PATH (seen on Windows 11), so PATH is
// named, and a shim that sits directly in the project folder is passed over.
import type { RunCli } from './backlog-client.ts'

/** The engine's refusal of a line end bound for cmd.exe. */
export const CMD_LINE_END = /line end or Ctrl-Z cannot go through cmd\.exe/i

/** Reads a text file (the adapter's `$.fs.read`); used only for the .cmd shim. */
export type ReadText = (path: string) => Promise<string>

/** A quoted path in a shim that runs a script of the backlog.md package. */
const SCRIPT_PATH = /"([^"]*?[\\/]backlog\.md[\\/][^"]*?\.[cm]?js)"/gi
/** A shim that hands the tool to Volta (`volta run %~n0 %*`, or the volta-shim program). */
const VOLTA = /\bvolta(?:-shim)?(?:\.exe)?["\s]/i

/** Folds a Windows path: forward slashes, doubled separators, `.` and `..`. */
const foldPath = (path: string): string => {
  const unc = path.startsWith('\\\\')
  const parts: string[] = []
  for (const part of path.replaceAll('/', '\\').split('\\')) {
    if (part === '' || part === '.') continue
    if (part === '..' && parts.length > 1) parts.pop()
    else if (part !== '..') parts.push(part)
  }

  return `${unc ? '\\\\' : ''}${parts.join('\\')}`
}

const parentOf = (path: string): string => path.slice(0, Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/')))

/**
 * The backlog.md cli.js paths a .cmd shim's text points to, folded, given the
 * shim's folder (what `%~dp0` and npm's `%dp0%` stand for). A Volta shim names
 * none: its package image is `<VOLTA_HOME>\tools\image\packages\backlog.md`,
 * and the shim folder is `<VOLTA_HOME>\bin`.
 */
export const cliPathsInShim = (text: string, folder: string): string[] => {
  const dir = `${folder.replace(/[\\/]+$/, '')}\\`
  const found = [...text.matchAll(SCRIPT_PATH)].map(match => foldPath(match[1]!.replaceAll('%~dp0', dir).replaceAll('%dp0%', dir)))
  if (found.length === 0 && VOLTA.test(text)) found.push(foldPath(`${parentOf(dir.slice(0, -1))}\\tools\\image\\packages\\backlog.md\\node_modules\\backlog.md\\cli.js`))

  return [...new Set(found)]
}

/**
 * `['node', '<cli.js>']` for the CLI behind the backlog .cmd shim, or undefined
 * when there is no such shim or no candidate answers `--version` as backlog
 * does. The npm layout is tried first; only then is the shim's text read.
 * `projectFolder` gives the folder whose own shim does not count (TASK-67);
 * when it cannot, nothing is looked up.
 */
export const findDirectCli = async (run: RunCli, readText?: ReadText, projectFolder?: () => Promise<string>): Promise<string[] | undefined> => {
  try {
    const where = await run(['where.exe', '$PATH:backlog'])
    if (where.exitCode !== 0) return undefined
    const project = projectFolder ? foldPath(await projectFolder()).toLowerCase() : undefined
    const shim = where.stdout
      .split(/\r?\n/)
      .map(line => line.trim())
      .find(line => /\.cmd$/i.test(line) && foldPath(parentOf(line)).toLowerCase() !== project)
    if (!shim) return undefined
    const folder = parentOf(shim)
    const expected = await run(['backlog', '--version'])
    const version = expected.stdout.trim()
    if (expected.exitCode !== 0 || version === '') return undefined
    const answers = async (cli: string): Promise<boolean> => {
      const direct = await run(['node', cli, '--version'])
      return direct.exitCode === 0 && direct.stdout.trim() === version
    }

    const npmLayout = `${folder}\\node_modules\\backlog.md\\cli.js`
    if (await answers(npmLayout)) return ['node', npmLayout]
    if (!readText) return undefined
    let text: string
    try {
      text = await readText(shim)
    } catch {
      return undefined
    }
    for (const cli of cliPathsInShim(text, folder)) {
      if (cli !== npmLayout && (await answers(cli))) return ['node', cli]
    }

    return undefined
  } catch {
    return undefined
  }
}

/**
 * TASK-41: the lookup, kept for the module's life once it finds the CLI. A
 * failed lookup is not kept, so the next refusal looks again (the CLI may have
 * been installed or moved meanwhile). Callers at the same moment share one lookup.
 */
export const createDirectCliCache = (find: () => Promise<string[] | undefined>) => {
  let found: string[] | undefined
  let pending: Promise<string[] | undefined> | undefined

  return async (): Promise<string[] | undefined> => {
    if (found) return found
    pending ??= find()
      .then(cli => {
        found = cli
        return cli
      })
      .finally(() => {
        pending = undefined
      })

    return pending
  }
}
