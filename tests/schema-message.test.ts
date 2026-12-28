import { expect, test } from 'claude-code/testing'

import { profileOf, V1_PROFILE } from '../hooks/lib/cli-version.ts'
import { schemaProblem } from '../hooks/lib/schema.ts'
import { cliProfileOf, json, jsonOf, v2Cli, type V2Version, v2Profile } from './support/fake-backlog.ts'
import { testV2 } from './support/session.ts'

const v1 = (name: Parameters<typeof json>[0]) => JSON.parse(json(name))
const v2 = (name: Parameters<typeof jsonOf<V2Version>>[1]) => JSON.parse(jsonOf(v2Cli(), name))

testV2('TASK-32 AC 2, TASK-53 AC 1: each backlog.md line expects its own schemaVersion and accepts its own recorded JSON', () => {
  expect(profileOf('1.57.4\n')).toEqual({ ok: true, profile: { version: '1.57.4', major: 1, schema: 1 } })
  expect(profileOf(`${v2Cli()}\n`)).toEqual({ ok: true, profile: v2Profile() })
  expect(schemaProblem(v1('task.BACK-1.json'), 'task-view', V1_PROFILE)).toBeUndefined()
  expect(schemaProblem(v1('task-list.one-in-progress.json'), 'task-list', V1_PROFILE)).toBeUndefined()
  expect(schemaProblem(v2('task.BACK-1.json'), 'task-view', v2Profile())).toBeUndefined()
  expect(schemaProblem(v2('task-list.one-in-progress.json'), 'task-list', v2Profile())).toBeUndefined()
})

test('TASK-32 AC 2: any other CLI major is refused with the supported versions', () => {
  for (const version of ['3.0.0', '0.9.1']) {
    const got = profileOf(version)
    expect(got.ok).toBe(false)
    expect(got.ok ? '' : got.message).toContain(`backlog.md ${version} is not supported`)
    expect(got.ok ? '' : got.message).toContain('1.x (tested with 1.57.4, schemaVersion 1), 2.0.x (tested with 2.0.0 and 2.0.6, schemaVersion 2) and 2.1.x (tested with 2.1.0 and 2.1.1, schemaVersion 3)')
  }
  expect(profileOf('command not found').ok).toBe(false)
})

test('TASK-53 AC 1: 2.0.x expects schemaVersion 2, and every later 2.x expects 3', () => {
  for (const [version, schema] of [['2.0.0', 2], ['2.0.99', 2], ['2.1.0', 3], ['2.1.3', 3], ['v2.10.0', 3]] as const) {
    expect(profileOf(version)).toEqual({ ok: true, profile: { version: version.replace('v', ''), major: 2, schema } })
  }
})

test('TASK-53 AC 1: a 2.x CLI answering with another line\'s schemaVersion is a version error (a newer one: tests/install-copy.test.tsx)', () => {
  const cases = [
    ['2.0.6', 3, 'backlog.md 2.0.x answers with schemaVersion 2'],
    ['2.1.0', 2, 'backlog.md 2.1.x answers with schemaVersion 3'],
    ['2.1.1', 1, 'backlog.md 2.1.x answers with schemaVersion 3'],
  ] as const
  for (const [version, schemaVersion, expected] of cases) {
    const problem = schemaProblem({ ...JSON.parse(jsonOf(version, 'task.BACK-1.json')), schemaVersion }, 'task-view', cliProfileOf(version))
    expect(problem?.code).toBe('schema')
    expect(problem?.message).toContain(`(backlog.md ${version}) answered with schemaVersion ${schemaVersion}`)
    expect(problem?.message).toContain(expected)
  }
})

testV2('TASK-32 AC 2: a schemaVersion that does not match the CLI line is a version error naming both', () => {
  const line = v2Profile().schema === 2 ? 'backlog.md 2.0.x answers with schemaVersion 2' : 'backlog.md 2.1.x answers with schemaVersion 3'
  const cases = [
    [v1('task-list.schema-2.json'), 'task-list', V1_PROFILE, 'schemaVersion 2', 'backlog.md 1.x answers with schemaVersion 1'],
    [{ ...v1('task.BACK-1.json'), schemaVersion: 99 }, 'task-view', V1_PROFILE, 'schemaVersion 99', 'backlog.md 1.x answers with schemaVersion 1'],
    [v1('task.BACK-1.json'), 'task-view', v2Profile(), 'schemaVersion 1', line],
    [{ ...v2('task.BACK-1.json'), schemaVersion: undefined }, 'task-view', v2Profile(), 'schemaVersion null', line],
  ] as const
  for (const [value, kind, cli, found, expected] of cases) {
    const problem = schemaProblem(value, kind, cli)

    expect(problem?.code).toBe('schema')
    expect(problem?.message).toContain(found)
    expect(problem?.message).toContain(expected)
    expect(problem?.message).toContain('git status')
  }
})
