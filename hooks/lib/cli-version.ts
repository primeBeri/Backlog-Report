// TASK-32 (decision-10): the mod supports backlog.md 1.x and 2.x side by side.
// The CLI's major version, from one `backlog --version`, says which JSON
// schemaVersion to expect: 1 from major 1, 2 from major 2, nothing else.
import { BACKLOG_CLI_2_FIRST_VERSION, BACKLOG_CLI_2_VERSION, BACKLOG_CLI_VERSION } from './version.ts'

export type SchemaVersion = 1 | 2
export type CliProfile = { version: string; major: 1 | 2; schema: SchemaVersion }

/** The profile old callers and tests assume when none is given: backlog.md 1.57.4. */
export const V1_PROFILE: CliProfile = { version: BACKLOG_CLI_VERSION, major: 1, schema: 1 }
export const V2_PROFILE: CliProfile = { version: BACKLOG_CLI_2_VERSION, major: 2, schema: 2 }

export const SUPPORTED_TEXT = `backlog-report supports backlog.md 1.x (tested with ${BACKLOG_CLI_VERSION}, schemaVersion 1) and 2.x (tested with ${BACKLOG_CLI_2_FIRST_VERSION} and ${BACKLOG_CLI_2_VERSION}, schemaVersion 2)`

/** The profile for `backlog --version` output, or why the version is not supported. */
export const profileOf = (stdout: string): { ok: true; profile: CliProfile } | { ok: false; message: string } => {
  const version = stdout.trim().split(/\s+/)[0] ?? ''
  const match = /^v?(\d+)\.\d+\.\d+/.exec(version)
  if (!match) return { ok: false, message: `backlog --version answered "${stdout.trim().slice(0, 80)}", which is not a version number. ${SUPPORTED_TEXT}.` }
  const major = Number(match[1])
  if (major !== 1 && major !== 2) return { ok: false, message: `backlog.md ${version} is not supported: ${SUPPORTED_TEXT}. Install one of them, for example npm install -g backlog.md@${BACKLOG_CLI_2_VERSION}.` }

  return { ok: true, profile: { version: version.replace(/^v/, ''), major, schema: major } }
}
