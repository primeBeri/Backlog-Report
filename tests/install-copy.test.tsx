// TASK-55: every install command the pane shows names a version the mod was
// tested with. (scripts/check-versions.mjs checks the README and the rest.)
import { expect, test } from 'claude-code/testing'

import { profileOf, SUPPORTED_TEXT } from '../hooks/lib/cli-version.ts'
import { errorCopy } from '../hooks/lib/error-copy.ts'
import type { PaneErrorCode } from '../hooks/lib/pane-state.ts'
import { schemaProblem } from '../hooks/lib/schema.ts'
import { CLI_VERSIONS } from './fixtures/fixtures.generated.ts'
import { cliProfileOf, fixture, ok } from './support/fake-backlog.ts'
import { endSession, paneTarget, startSession, textsOf, world } from './support/session.ts'

const NEWEST = CLI_VERSIONS.at(-1)!
const CODES: PaneErrorCode[] = ['cli-missing', 'no-project', 'timeout', 'watch-failed', 'schema', 'unsupported', 'bad-json', 'failed']
/** The version each install command in a text names; undefined for one that names none. */
const installed = (text: string) => [...text.matchAll(/npm (?:install|i)\b[^\n`(]*?\bbacklog\.md(?:@(\d+\.\d+\.\d+))?/g)].map(match => match[1])

const newer = (version: string, schemaVersion: unknown) => {
  const profile = profileOf(version)
  if (!profile.ok) throw new Error(profile.message)

  return schemaProblem({ schemaVersion, kind: 'task-list', tasks: [] }, 'task-list', profile.profile)?.message ?? ''
}

test('TASK-55 AC 1: every install command in the pane names a recorded version', () => {
  const unsupported = profileOf('3.0.0')
  const texts = [...CODES.flatMap(code => errorCopy(code, '').lines), unsupported.ok ? '' : unsupported.message, newer('2.2.0', 4)]
  const versions = texts.flatMap(installed)
  expect(versions.length).toBeGreaterThan(3)
  for (const version of versions) expect(CLI_VERSIONS as readonly (string | undefined)[]).toContain(version)
  expect(installed(errorCopy('cli-missing', '').lines.join('\n'))).toEqual([NEWEST, '1.57.4'])
})

test('TASK-55 AC 2: the supported-versions text names the 2.x lines that work and every tested version', () => {
  for (const name of ['1.x', '2.0.x', '2.1.x', ...CLI_VERSIONS]) expect(SUPPORTED_TEXT).toContain(name)
  expect(SUPPORTED_TEXT).not.toMatch(/2\.1\+|\b2\.x\b/)
  expect(errorCopy('cli-missing', '').lines[1]).not.toMatch(/Install backlog\.md 2\.x/)
})

test('TASK-55 AC 3: a newer 2.x with an unknown schemaVersion is called newer, with the version to install and no advice about PATH', () => {
  for (const version of ['2.2.0', '2.1.9']) {
    const message = newer(version, 4)
    expect(message).toContain(`backlog.md ${version} is newer than this version of backlog-report can read`)
    expect(message).toContain('schemaVersion 4')
    expect(installed(message)).toEqual([NEWEST])
    expect(message).not.toContain('PATH')
    expect(message).toContain('git status')
  }
  // Known schemaVersions from the wrong line, or none at all, still point at a mixed-up installation.
  for (const [version, schemaVersion] of [['2.1.1', 2], ['2.0.6', 3], ['2.1.1', undefined], ['1.57.4', 4]] as const) expect(newer(version, schemaVersion)).toContain('PATH')
})

test('TASK-55 AC 3: the pane shows that message with Retry', async ($, on) => {
  const { fake } = world(on, undefined, { cli: NEWEST })
  fake.route('--version', ok('2.2.0\n'))
  fake.route('task list --json', ok(JSON.stringify({ ...JSON.parse(fixture('task-list.one-in-progress.json', NEWEST)), schemaVersion: 4 })))
  await startSession($)
  const ui = await $.ui.mount(paneTarget('desktop'))
  const texts = (await textsOf(ui)).join('\n')
  expect(texts).toContain('Unsupported backlog version')
  expect(texts).toContain(`npm install -g backlog.md@${NEWEST}`)
  expect(await ui.find({ type: 'Button', key: 'retry' })).toBeDefined()
  await ui.unmount()
  await endSession($)
})

test('TASK-55: the newest recorded version is the one npm installed on 2026-12-28, 2.1.1, read as schemaVersion 3', () => {
  expect(NEWEST).toBe('2.1.1')
  expect(cliProfileOf('2.1.1')).toEqual({ version: '2.1.1', major: 2, schema: 3 })
  expect(profileOf('2.1.1')).toEqual({ ok: true, profile: cliProfileOf('2.1.1') })
})
