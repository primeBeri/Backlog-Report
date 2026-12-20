import { expect, test } from 'claude-code/testing'

import { schemaProblem } from '../hooks/lib/schema.ts'
import { json } from './support/fake-backlog.ts'

const parsed = (name: Parameters<typeof json>[0]) => JSON.parse(json(name))

test('TASK-28 AC 2: schemaVersion 2 is named as backlog.md 2.0, not supported yet, with the 1.57.4 install line', () => {
  for (const [value, kind] of [
    [parsed('task-list.schema-2.json'), 'task-list'],
    [{ ...parsed('task.BACK-1.json'), schemaVersion: 2 }, 'task-view'],
  ] as const) {
    const problem = schemaProblem(value, kind)

    expect(problem?.code).toBe('schema')
    expect(problem?.message).toContain('schemaVersion 2')
    expect(problem?.message).toContain('backlog.md 2.0 or later')
    expect(problem?.message).toContain('not supported yet')
    expect(problem?.message).toContain('git status')
    expect(problem?.message).toContain('npm install -g backlog.md@1.57.4')
  }
})

test('TASK-28 AC 2: a later schemaVersion is treated like 2.0; a missing or older one gets the plain install line', () => {
  expect(schemaProblem({ ...parsed('task.BACK-1.json'), schemaVersion: 99 }, 'task-view')?.message).toContain('backlog.md 2.0 or later')

  for (const version of [0, undefined, '1']) {
    const message = schemaProblem({ ...parsed('task.BACK-1.json'), schemaVersion: version }, 'task-view')?.message ?? ''

    expect(message).toContain('backlog-report understands schemaVersion 1 (backlog.md 1.57.4)')
    expect(message).toContain('npm install -g backlog.md@1.57.4')
    expect(message).not.toContain('2.0')
  }
})
