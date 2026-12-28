// The Task Report pane as plain nodes. The adapter turns each node into the
// drawing surface's element of the same name; nothing here touches the engine.
import { clean } from './clean.ts'
import { elapsedFor } from './elapsed.ts'
import { elsewhereLine, type Elsewhere } from './elsewhere.ts'
import { errorCopy } from './error-copy.ts'
import type { LogEntry } from './parse-log.ts'
import type { PaneErrorCode, PaneState } from './pane-state.ts'
import { staleHint } from './stale-hint.ts'
import { openDod, type TaskView } from './view-model.ts'

export type PaneAction = 'retry'
export type PaneNode =
  | { type: 'Box'; props: Record<string, unknown>; children: PaneNode[] }
  | { type: 'Text'; props: Record<string, unknown>; text: string }
  | { type: 'Progress'; props: { label: string; value: number; max: number; valueText: string } }
  | { type: 'Button'; props: { key: string; label: string; variant?: 'primary' }; action: PaneAction }

export type Layout = 'full' | 'compact'
/** What the time-based parts need (decision-5); without it they are not drawn. `elsewhere`: other tasks that need the user (TASK-50). */
export type PaneContext = { now?: number; inProgress?: string; elsewhere?: readonly Elsewhere[] }

const box = (props: Record<string, unknown>, ...children: (PaneNode | false | undefined)[]): PaneNode => ({
  type: 'Box',
  props,
  children: children.filter((child): child is PaneNode => Boolean(child)),
})
const text = (value: string, props: Record<string, unknown> = {}): PaneNode => ({ type: 'Text', props, text: clean(value) })

export const logText = (entry: LogEntry): string => `${entry.timestamp} ${entry.state} · ${entry.step}${entry.note ? ` — ${entry.note}` : ''}`

/** FR-11: the full layout only; mobile and the widget keep the v0.1 compact set. */
const elapsed = (vm: TaskView, layout: Layout, context: PaneContext): PaneNode | undefined => {
  if (layout !== 'full' || !context.now || !context.inProgress) return undefined
  const words = elapsedFor(vm, context.now, context.inProgress)

  return words ? text(words, { dimColor: true }) : undefined
}

const header = (vm: TaskView, layout: Layout = 'full', context: PaneContext = {}): PaneNode =>
  box(
    { flexDirection: 'column' },
    box(
      { flexDirection: 'row', gap: 1 },
      // TASK-24: at a 2.x workspace root, the project's name before the id.
      vm.header.project ? text(vm.header.project.name, { dimColor: true }) : undefined,
      text(vm.header.id, { bold: true }), text(vm.header.title, { bold: true, wrap: 'truncate-end' })),
    text([vm.header.status, vm.header.priority].filter(Boolean).join(' · '), { dimColor: true }),
    elapsed(vm, layout, context),
    vm.progress
      ? { type: 'Progress', props: { label: 'Acceptance criteria', value: vm.progress.checked, max: vm.progress.total, valueText: vm.progress.label } }
      : undefined,
  )

const BANNER_TITLE = { blocked: 'Needs you · Blocked', 'awaiting-approval': 'Needs you · Awaiting your approval', question: 'Needs you · Question' } as const

/** FR-7: at the top of the pane while the newest entry is blocked or awaiting approval. */
const banner = (vm: TaskView): PaneNode | undefined =>
  vm.needsYou
    ? box(
        { flexDirection: 'column', borderStyle: 'round', borderColor: 'warning', paddingX: 1 },
        text(BANNER_TITLE[vm.needsYou.state], { bold: true, color: 'warning' }),
        text(vm.needsYou.reason, { wrap: 'wrap' }),
      )
    : undefined

/** TASK-50: one line per other reported task that needs the user, under the banner. */
const alsoNeeds = (context: PaneContext): PaneNode | undefined =>
  context.elsewhere && context.elsewhere.length > 0
    ? box({ flexDirection: 'column' }, ...context.elsewhere.map(item => text(elsewhereLine(item), { color: 'warning', wrap: 'wrap' })))
    : undefined

const currentStep = (vm: TaskView): PaneNode =>
  text(vm.current ? `Now: ${vm.current.step}` : 'Now: no report yet', { wrap: 'truncate-end' })

/** TASK-20: under the current step once the newest report is 10 minutes old. */
const hint = (vm: TaskView, context: PaneContext): PaneNode | undefined => {
  if (!context.now || !context.inProgress) return undefined
  const words = staleHint(vm, context.now, context.inProgress)

  return words ? text(words, { color: 'warning', wrap: 'wrap' }) : undefined
}

/** TASK-60: with a task the CLI did not answer about in time, so what shows is what it last said. */
export const LATE_LINE = 'backlog did not answer in time: this may be out of date.'

const RETRY: PaneNode = { type: 'Button', props: { key: 'retry', label: 'Retry', variant: 'primary' }, action: 'retry' }

/** The late line, with Retry in the full layout; the compact one has no buttons (TASK-42). */
const late = (layout: Layout): PaneNode =>
  layout === 'compact'
    ? text(LATE_LINE, { color: 'warning', wrap: 'wrap' })
    : box({ flexDirection: 'column' }, text(LATE_LINE, { color: 'warning', wrap: 'wrap' }), box({ flexDirection: 'row' }, RETRY))

export const DONE_PLACEHOLDER = 'No final summary was written.'
/** TASK-33: under the summary of a task backlog.md 2.x has archived. */
export const ARCHIVED_NOTE = 'Archived: read-only. backlog-report writes nothing to an archived task.'

/** FR-12: in place of the step and log once the task is in its final status. */
/** FR-13: on the Done card, since a task can be Done with DoD items open: 1.57.4 and 2.0.x accept it, 2.1.0 only with --force (B7, TASK-54). */
export const dodLeftOpen = (open: number): string => `${open} DoD ${open === 1 ? 'item' : 'items'} left open`

const doneCard = (vm: TaskView): PaneNode =>
  box(
    { flexDirection: 'column', borderStyle: 'round', borderColor: 'success', paddingX: 1 },
    text('Done', { bold: true, color: 'success' }),
    openDod(vm) > 0 ? text(dodLeftOpen(openDod(vm)), { color: 'warning' }) : undefined,
    vm.done?.summary ? text(vm.done.summary, { wrap: 'wrap' }) : text(DONE_PLACEHOLDER, { dimColor: true }),
    vm.done?.archived ? text(ARCHIVED_NOTE, { dimColor: true, wrap: 'wrap' }) : undefined,
  )

/** FR-13 (TASK-23): the second checklist, after the AC bar; not drawn when the task has no DoD items. */
const dodList = (vm: TaskView): PaneNode | undefined =>
  vm.dod
    ? box(
        { flexDirection: 'column' },
        text(`Definition of Done ${vm.dod.length - openDod(vm)} / ${vm.dod.length}`, { bold: true }),
        ...vm.dod.map(item => text(`${item.checked ? '[x]' : '[ ]'} ${item.text}`, { ...(item.checked ? { dimColor: true } : {}), wrap: 'truncate-end' })),
      )
    : undefined

/**
 * TASK-42: an error in the compact layout (mobile, the desktop widget): one
 * line, no Retry button, since clicks may not reach it there. /report
 * rebuilds the pane and restarts the watch, as Retry does.
 */
export const compactErrorLine = (code: PaneErrorCode, message: string): string => `${errorCopy(code, message).title}. Run /report to try again.`

const log = (vm: TaskView): PaneNode =>
  box(
    { flexDirection: 'column' },
    text('Log', { bold: true }),
    ...(vm.log.length > 0 ? vm.log.map(entry => text(logText(entry), { dimColor: true, wrap: 'truncate-end' })) : [text('No log entries yet.', { dimColor: true })]),
  )

export const buildPaneTree = (state: PaneState, layout: Layout, context: PaneContext = {}): PaneNode => {
  switch (state.kind) {
    case 'loading':
      return box({ flexDirection: 'column' }, text('Loading the active task…', { dimColor: true }))
    case 'empty':
      return box({ flexDirection: 'column' }, text(state.message))
    case 'error': {
      if (layout === 'compact') return box({ flexDirection: 'column' }, text(compactErrorLine(state.code, state.message), { color: 'error', wrap: 'truncate-end' }))
      const copy = errorCopy(state.code, state.message)

      return box(
        { flexDirection: 'column', gap: 1 },
        text(copy.title, { bold: true, color: 'error' }),
        ...copy.lines.map(line => text(line, { wrap: 'wrap' })),
        box({ flexDirection: 'row' }, RETRY),
      )
    }
    case 'task':
      if (state.vm.done) return box({ flexDirection: 'column', gap: 1 }, alsoNeeds(context), state.isLate && late(layout), header(state.vm), doneCard(state.vm))

      return layout === 'compact'
        ? box({ flexDirection: 'column', gap: 1 }, banner(state.vm), alsoNeeds(context), state.isLate && late(layout), header(state.vm, layout, context), currentStep(state.vm), hint(state.vm, context))
        : box({ flexDirection: 'column', gap: 1 }, banner(state.vm), alsoNeeds(context), state.isLate && late(layout), header(state.vm, layout, context), currentStep(state.vm), hint(state.vm, context), dodList(state.vm), log(state.vm))
  }
}
