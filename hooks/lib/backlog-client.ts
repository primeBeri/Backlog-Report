// The backlog CLI, read and written only through its commands (CLI only).
// The process runner is injected: the adapter passes `$.process.run`, tests
// pass the fake CLI. Failures come back classified, never thrown, so the pane
// can show a plain message (FR-9) and the tool can hand Claude the CLI's text.

import { CMD_LINE_END } from './direct-cli.ts'

export type CliErrorCode = 'cli-missing' | 'no-project' | 'failed'
export type CliError = { code: CliErrorCode; message: string; stderr?: string; exitCode?: number }
export type CliResult<T> = { ok: true; value: T } | { ok: false; error: CliError }
export type CliRun = { exitCode: number; stdout: string; stderr: string }
export type RunCli = (argv: readonly string[]) => Promise<CliRun>

export type BacklogClient = {
  /** `backlog task <id> --json`, parsed. */
  getTask: (id: string) => Promise<CliResult<unknown>>
  /** `backlog task list --json`, parsed. */
  listTasks: () => Promise<CliResult<unknown>>
  /** `backlog <args>` (a `task edit ...` array); the CLI's stdout. */
  edit: (args: readonly string[]) => Promise<CliResult<string>>
}

export const BACKLOG = 'backlog'

export type ClientOptions = {
  /**
   * The CLI reached without its cmd.exe shim (findDirectCli), asked for only
   * when the engine refuses an argument's line end (decision-8).
   */
  direct?: () => Promise<readonly string[] | undefined>
}

const NO_PROJECT = /No Backlog\.md project found/i
/** How the engine words a command it cannot start (seen in a real session, doc-1). */
const CANNOT_START = /failed to start|ENOENT|not found or is in an unsafe location/i

const messageOf = (thrown: unknown): string => (thrown instanceof Error ? thrown.message : String(thrown))

/** Classifies a failure to run at all. */
export const runFailure = (thrown: unknown): CliError => {
  const message = messageOf(thrown)

  return CANNOT_START.test(message) ? { code: 'cli-missing', message } : { code: 'failed', message }
}

/** Classifies a run that exited non-zero, keeping stderr intact. */
export const exitFailure = (ran: CliRun): CliError => {
  const text = ran.stderr.trim() || ran.stdout.trim() || `backlog exited with code ${ran.exitCode}`
  if (NO_PROJECT.test(ran.stderr) || NO_PROJECT.test(ran.stdout)) return { code: 'no-project', message: text, stderr: ran.stderr, exitCode: ran.exitCode }

  return { code: 'failed', message: text, stderr: ran.stderr, exitCode: ran.exitCode }
}

export const createBacklogClient = (run: RunCli, options: ClientOptions = {}): BacklogClient => {
  const call = async (args: readonly string[]): Promise<CliResult<string>> => {
    let ran: CliRun
    try {
      ran = await run([BACKLOG, ...args])
    } catch (thrown) {
      const prefix = options.direct && CMD_LINE_END.test(messageOf(thrown)) ? await options.direct() : undefined
      if (!prefix) return { ok: false, error: runFailure(thrown) }
      try {
        ran = await run([...prefix, ...args])
      } catch (again) {
        return { ok: false, error: runFailure(again) }
      }
    }

    return ran.exitCode === 0 ? { ok: true, value: ran.stdout } : { ok: false, error: exitFailure(ran) }
  }

  const callJson = async (args: readonly string[]): Promise<CliResult<unknown>> => {
    const got = await call(args)
    if (!got.ok) return got
    try {
      return { ok: true, value: JSON.parse(got.value) }
    } catch {
      return { ok: false, error: { code: 'failed', message: `backlog ${args.join(' ')} did not answer with JSON.` } }
    }
  }

  return {
    getTask: id => callJson(['task', id, '--json']),
    listTasks: () => callJson(['task', 'list', '--json']),
    edit: args => call(args),
  }
}
