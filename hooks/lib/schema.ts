// The compatibility check (PRD NFR, release AC 7; decision-10): JSON whose
// schemaVersion is not the one the detected CLI version emits is
// refused rather than drawn wrongly.
import { INSTALL_2_COMMAND, lineOf, NEWEST_SCHEMA, SUPPORTED_TEXT, V1_PROFILE, type CliProfile } from './cli-version.ts'

export type SchemaProblem = { code: 'schema' | 'bad-json'; message: string }

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** Undefined when `value` is backlog JSON of the schemaVersion `cli` emits, and of the kind asked; otherwise why not. */
export const schemaProblem = (value: unknown, kind: 'task-view' | 'task-list', cli: CliProfile = V1_PROFILE): SchemaProblem | undefined => {
  if (!isObject(value)) return { code: 'bad-json', message: 'The backlog CLI did not answer with a JSON object.' }
  if (value.schemaVersion !== cli.schema) {
    const found = JSON.stringify(value.schemaVersion ?? null)
    // TASK-55: a later 2.x that moved on to a new schemaVersion, as 2.1.0 did: nothing is wrong with PATH.
    if (cli.schema === NEWEST_SCHEMA && typeof value.schemaVersion === 'number' && value.schemaVersion > NEWEST_SCHEMA) {
      return {
        code: 'schema',
        message: `backlog.md ${cli.version} is newer than this version of backlog-report can read: it answers with schemaVersion ${found}. ${SUPPORTED_TEXT}. Update backlog-report if there is a newer version, or install a tested backlog.md with ${INSTALL_2_COMMAND}. Check git status before you go back, in case the newer version changed the project's files. Then press Retry.`,
      }
    }

    return {
      code: 'schema',
      message: `The backlog CLI (backlog.md ${cli.version}) answered with schemaVersion ${found}, but backlog.md ${lineOf(cli.schema)} answers with schemaVersion ${cli.schema}: ${SUPPORTED_TEXT}. Check that only one backlog is on PATH (backlog --version) and that the project's files match it; backlog.md 2.x upgrades a project's files on its first command, so check git status before going back.`,
    }
  }
  if (value.kind !== kind) return { code: 'bad-json', message: `The backlog CLI answered with "${String(value.kind)}" where "${kind}" was expected.` }
  const body = kind === 'task-view' ? value.task : value.tasks
  if (kind === 'task-view' ? !isObject(body) : !Array.isArray(body)) {
    return { code: 'bad-json', message: `The backlog CLI's ${kind} JSON has no ${kind === 'task-view' ? 'task' : 'tasks'}.` }
  }

  return undefined
}
