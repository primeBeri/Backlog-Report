// The backlog CLI, read and written only through its commands (CLI only).
// The process runner is injected: the adapter passes `$.process.run`, tests
// pass the fake CLI. Failures come back classified, never thrown, so the pane
// can show a plain message (FR-9) and the tool can hand Claude the CLI's text.

import { clean } from './clean.ts'
import { CMD_LINE_END } from './direct-cli.ts'
import type { WriteQueue } from './write-queue.ts'

export type CliErrorCode = 'cli-missing' | 'no-project' | 'failed' | 'timeout'
export type CliError = { code: CliErrorCode; message: string; stderr?: string; exitCode?: number }
export type CliResult<T> = { ok: true; value: T } | { ok: false; error: CliError }
export type CliRun = { exitCode: number; stdout: string; stderr: string }
export type RunInit = { timeoutMs?: number }
export type RunCli = (argv: readonly string[], init?: RunInit) => Promise<CliRun>

/**
 * How long a read may take before the pane says the CLI did not answer
 * (TASK-29). backlog.md 2.x may first run `git fetch origin`, which it gives
 * 10 s: with an origin that hangs, `task list` answers after about 10.3 s
 * (2.0.6 and 2.1.1 on Windows). A shorter limit stops every such read just
 * before its answer, Retry included (TASK-60). Edits keep the engine's 30 s.
 */
export const READ_TIMEOUT_MS = 20_000

export type BacklogClient = {
  /** `backlog --version`: its stdout. */
  version: () => Promise<CliResult<string>>
  /** `backlog [--project <project>] task <id> --json`, parsed. Callers pass a project on 2.x only (decision-11). */
  getTask: (id: string, project?: string) => Promise<CliResult<unknown>>
  /** `backlog task list --json`, parsed. */
  listTasks: () => Promise<CliResult<unknown>>
  /** `backlog <args>` (a `task edit ...` array that only adds or checks); the CLI's stdout. Refused by the file lock, it is sent again as it is. */
  edit: (args: readonly string[]) => Promise<CliResult<string>>
  /**
   * An edit that replaces text, so what it sends must come from the task as it
   * stands (TASK-56): `plan` reads it and gives the args, or undefined to
   * write nothing. Refused by the file lock, it is planned again.
   */
  editPlanned: (plan: () => Promise<readonly string[] | undefined>) => Promise<CliResult<string>>
}

export const BACKLOG = 'backlog'

export type ClientOptions = {
  /**
   * The CLI reached without its cmd.exe shim (findDirectCli), asked for only
   * when the engine refuses an argument's line end (decision-8).
   */
  direct?: () => Promise<readonly string[] | undefined>
  /** The one queue every edit goes through (TASK-30); edits run as they come without it. */
  queue?: WriteQueue
  /** Waits between retries of an edit refused by 2.0's file lock; no retries without it. */
  wait?: (ms: number) => Promise<void>
  /** Hears each upgrade notice backlog.md 2.x writes to stderr on a call that worked (TASK-32). */
  onNotice?: (line: string) => void
}

/**
 * The lines backlog.md 2.x writes when its first command upgrades a 1.x
 * project (B5): shown once, and kept out of deny and error text (B6).
 * Other stderr, such as B3's "Cannot read project src" on every call, is not a notice.
 */
export const UPGRADE_NOTICE = /^(Upgraded Backlog 1\.x data\b|Updated Backlog instructions\b)/

/** What 2.x writes when its `git fetch origin` fails or takes too long: it says nothing about the call itself (TASK-60). */
const REMOTE_REFS = /^Failed to refresh remote refs\b/

/** The upgrade notices in a stderr text, and the text without them and the remote-refs line. */
export const splitNotices = (stderr: string): { notices: string[]; rest: string } => {
  const lines = stderr.replace(/\r\n?/g, '\n').split('\n')
  const notices = lines.map(line => line.trim()).filter(line => UPGRADE_NOTICE.test(line))

  return { notices, rest: lines.filter(line => !UPGRADE_NOTICE.test(line.trim()) && !REMOTE_REFS.test(line.trim())).join('\n') }
}

/** backlog.md 2.0's refusal while another process edits the same task (B4): nothing was applied. */
export const LOCKED = /is being modified by another process/i
/** How many times a locked edit is tried again, and the wait before each try. */
export const LOCK_RETRIES = 3
export const LOCK_WAIT_MS = 400

const NO_PROJECT = /No Backlog\.md project found/i
/** How the engine words a command it cannot start (seen in a real session, doc-1). */
const CANNOT_START = /failed to start|ENOENT|not found or is in an unsafe location/i
/** How the engine words a child it killed at its timeout ("still running" per its docs). */
const TIMED_OUT = /timed? ?out|timeout|still running/i

const messageOf = (thrown: unknown): string => clean(thrown instanceof Error ? thrown.message : String(thrown))

/** Classifies a failure to run at all. */
export const runFailure = (thrown: unknown): CliError => {
  const message = messageOf(thrown)

  if (CANNOT_START.test(message)) return { code: 'cli-missing', message }

  return TIMED_OUT.test(message) ? { code: 'timeout', message } : { code: 'failed', message }
}

const timedOut = (args: readonly string[], error: CliError): CliError =>
  error.code === 'timeout' ? { ...error, message: `backlog ${args.join(' ')} did not answer within ${READ_TIMEOUT_MS / 1000} seconds.` } : error

/** Classifies a run that exited non-zero, keeping its stderr but for colours and control characters (TASK-57: FORCE_COLOR). */
export const exitFailure = (raw: CliRun): CliError => {
  const ran = { ...raw, stdout: clean(raw.stdout), stderr: clean(raw.stderr) }
  const stderr = splitNotices(ran.stderr).rest
  const text = stderr.trim() || ran.stdout.trim() || `backlog exited with code ${ran.exitCode}`
  if (NO_PROJECT.test(ran.stderr) || NO_PROJECT.test(ran.stdout)) return { code: 'no-project', message: text, stderr: ran.stderr, exitCode: ran.exitCode }

  return { code: 'failed', message: text, stderr: ran.stderr, exitCode: ran.exitCode }
}

export const createBacklogClient = (run: RunCli, options: ClientOptions = {}): BacklogClient => {
  const call = async (args: readonly string[], init?: RunInit): Promise<CliResult<string>> => {
    let ran: CliRun
    try {
      ran = await run([BACKLOG, ...args], init)
    } catch (thrown) {
      const prefix = options.direct && CMD_LINE_END.test(messageOf(thrown)) ? await options.direct() : undefined
      if (!prefix) return { ok: false, error: timedOut(args, runFailure(thrown)) }
      try {
        ran = await run([...prefix, ...args], init)
      } catch (again) {
        return { ok: false, error: timedOut(args, runFailure(again)) }
      }
    }

    for (const notice of splitNotices(clean(ran.stderr)).notices) options.onNotice?.(notice)

    return ran.exitCode === 0 ? { ok: true, value: ran.stdout } : { ok: false, error: exitFailure(ran) }
  }

  const callJson = async (args: readonly string[]): Promise<CliResult<unknown>> => {
    const got = await call(args, { timeoutMs: READ_TIMEOUT_MS })
    if (!got.ok) return got
    try {
      return { ok: true, value: JSON.parse(got.value) }
    } catch {
      return { ok: false, error: { code: 'failed', message: `backlog ${args.join(' ')} did not answer with JSON.` } }
    }
  }

  /** One attempt, and up to LOCK_RETRIES more while the file lock refuses it. */
  const untilUnlocked = async (attempt: () => Promise<CliResult<string>>): Promise<CliResult<string>> => {
    let got = await attempt()
    for (let tries = 0; options.wait && tries < LOCK_RETRIES && !got.ok && LOCKED.test(got.error.message); tries++) {
      await options.wait(LOCK_WAIT_MS * (tries + 1))
      got = await attempt()
    }

    return got
  }
  /** The whole of `attempt`, its reads and retries included, in one slot of the write queue. */
  const queued = (attempt: () => Promise<CliResult<string>>): Promise<CliResult<string>> =>
    options.queue ? options.queue(() => untilUnlocked(attempt)) : untilUnlocked(attempt)

  return {
    version: () => call(['--version'], { timeoutMs: READ_TIMEOUT_MS }),
    getTask: (id, project) => callJson([...(project === undefined ? [] : ['--project', project]), 'task', id, '--json']),
    listTasks: () => callJson(['task', 'list', '--json']),
    edit: args => queued(() => call(args)),
    editPlanned: plan =>
      queued(async () => {
        const args = await plan()

        return args ? call(args) : { ok: true, value: '' }
      }),
  }
}
