// TASK-42: the compact layout (mobile, and the desktop widget) shows an error as
// one line of text with no Retry button, since clicks may not reach it there,
// and keeps the PRD's compact set: banner, header, current step and the stale
// hint (the PRD's Surfaces NFR lists the hint).
import { expect, test as plainTest } from 'claude-code/testing'

import { errorCopy } from '../hooks/lib/error-copy.ts'
import type { PaneErrorCode, PaneState } from '../hooks/lib/pane-state.ts'
import { buildPaneTree, compactErrorLine, type PaneNode } from '../hooks/lib/pane-tree.ts'
import { toViewModel, type TaskView } from '../hooks/lib/view-model.ts'
import { liveTaskJson } from './support/fake-backlog.ts'
import { endSession, forEachCli, paneTarget, startSession, textsOf, world } from './support/session.ts'

const CODES: PaneErrorCode[] = ['cli-missing', 'no-project', 'timeout', 'watch-failed', 'schema', 'unsupported', 'bad-json', 'failed']

const flat = (node: PaneNode): PaneNode[] => (node.type === 'Box' ? [node, ...node.children.flatMap(flat)] : [node])
const textsIn = (node: PaneNode): string[] => flat(node).flatMap(n => (n.type === 'Text' ? [n.text] : []))
const buttonsIn = (node: PaneNode): PaneNode[] => flat(node).filter(n => n.type === 'Button')

const withLine = (line: string): TaskView => toViewModel(JSON.parse(liveTaskJson('task.BACK-1.json', [['backlog', 'task', 'edit', 'BACK-1', '--append-notes', line]], 'BACK-1', '1.57.4'))) as TaskView

plainTest('TASK-42 AC 1, AC 3: in the compact layout every error is one line of text with no Retry button', () => {
  for (const code of CODES) {
    const state: PaneState = { kind: 'error', code, message: 'backlog said something\nover two lines' }
    const tree = buildPaneTree(state, 'compact')

    expect(buttonsIn(tree)).toEqual([])
    expect(textsIn(tree)).toEqual([compactErrorLine(code, state.message)])
    expect(compactErrorLine(code, state.message).includes('\n')).toBe(false)
    expect(compactErrorLine(code, state.message).startsWith(errorCopy(code, state.message).title)).toBe(true)
    const line = flat(tree).find(n => n.type === 'Text')
    expect(line?.type === 'Text' ? line.props.wrap : undefined).toBe('truncate-end')
  }
})

plainTest('TASK-42 AC 1: the one line names the way back that works without a click, /report', () => {
  expect(compactErrorLine('cli-missing', '')).toBe('The backlog CLI is not installed. Run /report to try again.')
  expect(compactErrorLine('watch-failed', 'The backlog watch stopped (exit code 1).')).toBe('Live updates stopped. Run /report to try again.')
})

plainTest('TASK-42 AC 3: the full layout keeps the error\'s lines and its Retry button', () => {
  for (const code of CODES) {
    const tree = buildPaneTree({ kind: 'error', code, message: 'm' }, 'full')
    expect(buttonsIn(tree).length).toBe(1)
    expect(textsIn(tree)[0]).toBe(errorCopy(code, 'm').title)
  }
})

plainTest('TASK-42 AC 2, AC 3: the compact layout shows only the banner, the header, the current step and the stale hint', () => {
  const late = { now: new Date(2026, 11, 18, 15, 30).getTime(), inProgress: 'In Progress' }
  const blocked = withLine('- [2026-12-18 15:00] blocked · Deploying — renew the staging key')
  const stale = withLine('- [2026-12-18 15:00] working · Deploying')

  // While the banner shows, the stale hint stays away (TASK-20).
  expect(textsIn(buildPaneTree({ kind: 'task', vm: blocked }, 'compact', late))).toEqual(['Needs you · Blocked', 'renew the staging key', 'BACK-1', 'Add login form', 'In Progress · high', 'Now: Deploying'])
  expect(textsIn(buildPaneTree({ kind: 'task', vm: stale }, 'compact', late))).toEqual([
    'BACK-1',
    'Add login form',
    'In Progress · high',
    'Now: Deploying',
    'No report since 15:00: the report may be out of date.',
  ])
  for (const vm of [blocked, stale]) {
    const tree = buildPaneTree({ kind: 'task', vm }, 'compact', late)
    expect(textsIn(tree).some(t => t === 'Log' || t.startsWith('Definition of Done'))).toBe(false)
    expect(buttonsIn(tree)).toEqual([])
  }
})

forEachCli((_CLI, test) => {
  test('TASK-42 AC 1: on mobile and in the desktop widget a missing CLI is one line with no Retry button; docked on the desktop it keeps Retry', async ($, on) => {
    const { fake } = world(on)
    fake.missing = true
    await startSession($)

    for (const target of [paneTarget('mobile'), paneTarget('desktop', 'widget')]) {
      const ui = await $.ui.mount(target)
      expect(await textsOf(ui)).toEqual(['The backlog CLI is not installed. Run /report to try again.'])
      expect(await ui.find({ type: 'Button' })).toBeUndefined()
      await ui.unmount()
    }
    const docked = await $.ui.mount(paneTarget('desktop'))
    expect(await docked.find({ type: 'Button', label: 'Retry' } as never)).toBeDefined()
    await docked.unmount()
    await endSession($)
  })
})
