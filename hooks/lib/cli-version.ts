// TASK-32, TASK-53 (decision-10): the mod supports several backlog.md lines side
// by side. One `backlog --version` says which line the CLI is on, and so which
// JSON schemaVersion to expect from it; nothing else is accepted.
import { BACKLOG_CLI_2_0_VERSION, BACKLOG_CLI_2_1_FIRST_VERSION, BACKLOG_CLI_2_FIRST_VERSION, BACKLOG_CLI_2_VERSION, BACKLOG_CLI_VERSION } from './version.ts'

export type SchemaVersion = 1 | 2 | 3
/** `major` tells what the CLI can do (2.x: questions, workflowHistory, --project); `schema` only how its JSON is shaped. */
export type CliProfile = { version: string; major: 1 | 2; schema: SchemaVersion }

/** The backlog.md line that emits each schemaVersion, and the releases of it that were tested. */
const LINES: Record<SchemaVersion, { name: string; tested: string }> = {
  1: { name: '1.x', tested: BACKLOG_CLI_VERSION },
  2: { name: '2.0.x', tested: `${BACKLOG_CLI_2_FIRST_VERSION} and ${BACKLOG_CLI_2_0_VERSION}` },
  3: { name: '2.1.x', tested: `${BACKLOG_CLI_2_1_FIRST_VERSION} and ${BACKLOG_CLI_2_VERSION}` },
}

/** The newest schemaVersion the mod reads. */
export const NEWEST_SCHEMA: SchemaVersion = 3

/** The command that installs the newest tested backlog.md. */
export const INSTALL_2_COMMAND = `npm install -g backlog.md@${BACKLOG_CLI_2_VERSION}`

/** The line a schemaVersion belongs to, as messages name it. */
export const lineOf = (schema: SchemaVersion): string => LINES[schema].name

/** The profile old callers and tests assume when none is given: backlog.md 1.57.4. */
export const V1_PROFILE: CliProfile = { version: BACKLOG_CLI_VERSION, major: 1, schema: 1 }

const described = (schema: SchemaVersion): string => `${lineOf(schema)} (tested with ${LINES[schema].tested}, schemaVersion ${schema})`

export const SUPPORTED_TEXT = `backlog-report supports backlog.md ${described(1)}, ${described(2)} and ${described(3)}`

/** 2.0.x emits schemaVersion 2; 2.1.0 moved to 3 without a new major version. */
const schemaOf = (major: 1 | 2, minor: number): SchemaVersion => {
  if (major === 1) return 1

  return minor === 0 ? 2 : 3
}

/** The profile for `backlog --version` output, or why the version is not supported. */
export const profileOf = (stdout: string): { ok: true; profile: CliProfile } | { ok: false; message: string } => {
  const version = stdout.trim().split(/\s+/)[0] ?? ''
  const match = /^v?(\d+)\.(\d+)\.\d+/.exec(version)
  if (!match) return { ok: false, message: `backlog --version answered "${stdout.trim().slice(0, 80)}", which is not a version number. ${SUPPORTED_TEXT}.` }
  const major = Number(match[1])
  if (major !== 1 && major !== 2) return { ok: false, message: `backlog.md ${version} is not supported: ${SUPPORTED_TEXT}. Install one of them, for example with ${INSTALL_2_COMMAND}.` }

  return { ok: true, profile: { version: version.replace(/^v/, ''), major, schema: schemaOf(major, Number(match[2])) } }
}
