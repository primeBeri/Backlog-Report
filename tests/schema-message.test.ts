import { expect, test } from 'claude-code/testing'

import { profileOf, V1_PROFILE, V2_PROFILE } from '../hooks/lib/cli-version.ts'
import { schemaProblem } from '../hooks/lib/schema.ts'
import { json, jsonOf, v2Cli, type V2Version } from './support/fake-backlog.ts'
import { testV2 } from './support/session.ts'

const v1 = (name: Parameters<typeof json>[0]) => JSON.parse(json(name))
const v2 = (name: Parameters<typeof jsonOf<V2Version>>[1]) => JSON.parse(jsonOf(v2Cli(), name))

testV2('TASK-32 AC 2: CLI major 1 expects schemaVersion 1 and major 2 expects 2; each accepts its own recorded JSON', () => {
  expect(profileOf('1.57.4\n')).toEqual({ ok: true, profile: { version: '1.57.4', major: 1, schema: 1 } })
  expect(profileOf(`${v2Cli()}\n`)).toEqual({ ok: true, profile: { version: v2Cli(), major: 2, schema: 2 } })
  expect(profileOf('2.1.3')).toEqual({ ok: true, profile: { version: '2.1.3', major: 2, schema: 2 } })
  expect(schemaProblem(v1('task.BACK-1.json'), 'task-view', V1_PROFILE)).toBeUndefined()
  expect(schemaProblem(v1('task-list.one-in-progress.json'), 'task-list', V1_PROFILE)).toBeUndefined()
  expect(schemaProblem(v2('task.BACK-1.json'), 'task-view', V2_PROFILE)).toBeUndefined()
  expect(schemaProblem(v2('task-list.one-in-progress.json'), 'task-list', V2_PROFILE)).toBeUndefined()
})

test('TASK-32 AC 2: any other CLI major is refused with the supported versions', () => {
  for (const version of ['3.0.0', '0.9.1']) {
    const got = profileOf(version)
    expect(got.ok).toBe(false)
    expect(got.ok ? '' : got.message).toContain(`backlog.md ${version} is not supported`)
    expect(got.ok ? '' : got.message).toContain('1.x (tested with 1.57.4, schemaVersion 1) and 2.x (tested with 2.0.0 and 2.0.6, schemaVersion 2)')
  }
  expect(profileOf('command not found').ok).toBe(false)
})

testV2('TASK-32 AC 2: a schemaVersion that does not match the CLI major is a version error naming both', () => {
  const cases = [
    [v1('task-list.schema-2.json'), 'task-list', V1_PROFILE, 'schemaVersion 2', 'backlog.md 1.x answers with schemaVersion 1'],
    [{ ...v1('task.BACK-1.json'), schemaVersion: 99 }, 'task-view', V1_PROFILE, 'schemaVersion 99', 'backlog.md 1.x answers with schemaVersion 1'],
    [v1('task.BACK-1.json'), 'task-view', V2_PROFILE, 'schemaVersion 1', 'backlog.md 2.x answers with schemaVersion 2'],
    [{ ...v2('task.BACK-1.json'), schemaVersion: undefined }, 'task-view', V2_PROFILE, 'schemaVersion null', 'backlog.md 2.x answers with schemaVersion 2'],
  ] as const
  for (const [value, kind, cli, found, expected] of cases) {
    const problem = schemaProblem(value, kind, cli)

    expect(problem?.code).toBe('schema')
    expect(problem?.message).toContain(found)
    expect(problem?.message).toContain(expected)
    expect(problem?.message).toContain('git status')
  }
})
