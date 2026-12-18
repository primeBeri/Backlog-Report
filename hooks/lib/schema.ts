// The compatibility check (PRD NFR, release AC 7): JSON from any CLI other
// than the one the mod was tested with is refused rather than drawn wrongly.
import { BACKLOG_CLI_VERSION, EXPECTED_SCHEMA_VERSION } from './version.ts'

export type SchemaProblem = { code: 'schema' | 'bad-json'; message: string }

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** Undefined when `value` is backlog JSON of the expected schemaVersion and kind; otherwise why not. */
export const schemaProblem = (value: unknown, kind: 'task-view' | 'task-list'): SchemaProblem | undefined => {
  if (!isObject(value)) return { code: 'bad-json', message: 'The backlog CLI did not answer with a JSON object.' }
  if (value.schemaVersion !== EXPECTED_SCHEMA_VERSION) {
    return {
      code: 'schema',
      message: `The backlog CLI answered with schemaVersion ${JSON.stringify(value.schemaVersion ?? null)}, but backlog-report understands schemaVersion ${EXPECTED_SCHEMA_VERSION} (backlog.md ${BACKLOG_CLI_VERSION}). Install backlog.md ${BACKLOG_CLI_VERSION}: npm install -g backlog.md@${BACKLOG_CLI_VERSION}`,
    }
  }
  if (value.kind !== kind) return { code: 'bad-json', message: `The backlog CLI answered with "${String(value.kind)}" where "${kind}" was expected.` }
  const body = kind === 'task-view' ? value.task : value.tasks
  if (kind === 'task-view' ? !isObject(body) : !Array.isArray(body)) {
    return { code: 'bad-json', message: `The backlog CLI's ${kind} JSON has no ${kind === 'task-view' ? 'task' : 'tasks'}.` }
  }

  return undefined
}
