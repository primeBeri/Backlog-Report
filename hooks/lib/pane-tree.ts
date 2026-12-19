// The Task Report pane as plain nodes. The adapter turns each node into the
// drawing surface's element of the same name; nothing here touches the engine.
import type { LogEntry } from './parse-log.ts'
import type { PaneState } from './pane-state.ts'
import type { TaskView } from './view-model.ts'

export type PaneAction = 'retry'
export type PaneNode =
  | { type: 'Box'; props: Record<string, unknown>; children: PaneNode[] }
  | { type: 'Text'; props: Record<string, unknown>; text: string }
  | { type: 'Progress'; props: { label: string; value: number; max: number; valueText: string } }
  | { type: 'Button'; props: { key: string; label: string; variant?: 'primary' }; action: PaneAction }

export type Layout = 'full' | 'compact'

const box = (props: Record<string, unknown>, ...children: (PaneNode | false | undefined)[]): PaneNode => ({
  type: 'Box',
  props,
  children: children.filter((child): child is PaneNode => Boolean(child)),
})
const text = (value: string, props: Record<string, unknown> = {}): PaneNode => ({ type: 'Text', props, text: value })

export const logText = (entry: LogEntry): string => `${entry.timestamp} ${entry.state} · ${entry.step}${entry.note ? ` — ${entry.note}` : ''}`

const header = (vm: TaskView): PaneNode =>
  box(
    { flexDirection: 'column' },
    box({ flexDirection: 'row', gap: 1 }, text(vm.header.id, { bold: true }), text(vm.header.title, { bold: true, wrap: 'truncate-end' })),
    text([vm.header.status, vm.header.priority].filter(Boolean).join(' · '), { dimColor: true }),
    vm.progress
      ? { type: 'Progress', props: { label: 'Acceptance criteria', value: vm.progress.checked, max: vm.progress.total, valueText: vm.progress.label } }
      : undefined,
  )

const currentStep = (vm: TaskView): PaneNode =>
  text(vm.current ? `Now: ${vm.current.step}` : 'Now: no report yet', { wrap: 'truncate-end' })

const log = (vm: TaskView): PaneNode =>
  box(
    { flexDirection: 'column' },
    text('Log', { bold: true }),
    ...(vm.log.length > 0 ? vm.log.map(entry => text(logText(entry), { dimColor: true, wrap: 'truncate-end' })) : [text('No log entries yet.', { dimColor: true })]),
  )

export const buildPaneTree = (state: PaneState, layout: Layout): PaneNode => {
  switch (state.kind) {
    case 'loading':
      return box({ flexDirection: 'column' }, text('Loading the active task…', { dimColor: true }))
    case 'empty':
      return box({ flexDirection: 'column' }, text(state.message))
    case 'error':
      return box({ flexDirection: 'column' }, text(state.message, { color: 'error' }))
    case 'task':
      return layout === 'compact'
        ? box({ flexDirection: 'column', gap: 1 }, header(state.vm), currentStep(state.vm))
        : box({ flexDirection: 'column', gap: 1 }, header(state.vm), currentStep(state.vm), log(state.vm))
  }
}
