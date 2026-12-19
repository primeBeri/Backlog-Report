// The adapter: the only module that imports the Claude Code mods API or calls
// `$`. Everything it draws or sends is computed by the pure modules in ./lib;
// this file only moves data between them and the engine.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderElement } from 'claude-code'

import { createBacklogClient, type BacklogClient } from './lib/backlog-client.ts'
import { computePaneState, LOADING, type PaneState } from './lib/pane-state.ts'
import { buildPaneTree, type PaneNode } from './lib/pane-tree.ts'
import { DEFAULT_IN_PROGRESS } from './lib/select-active-task.ts'
import { startWatch, type SpawnCli, type Watch } from './lib/watcher.ts'

import type { BacklogReportView } from '../types/index.d.ts'

type $ = EngineInterface

// The state contract must be self-contained, so it restates PaneState; this
// line fails to compile if the two ever differ.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
export const CONTRACT_MATCHES_PANE_STATE: Same<BacklogReportView, PaneState> = true

const PANE = 'backlog-report'
const TITLE = 'Task Report'

const pinnedAtom = atom({ plugin: 'backlog-report', key: 'pinned' } as const, null)
// Change the tag when PaneState changes shape: a reload keeps what the old code stored.
const viewAtom = atom({ plugin: 'backlog-report', key: 'view' } as const, LOADING, { shape: 'view-1' })

const clientFor = ($: $): BacklogClient => createBacklogClient(argv => $.process.run(argv))

/** `$.process.spawn` as the watcher takes it: return() ends the child at once. */
const spawnFor =
  ($: $): SpawnCli =>
  argv => {
    const stream = $.process.spawn({ argv })

    return {
      next: async () => {
        const piece = await stream.next()

        return piece.done ? { done: true, value: { code: piece.value?.code ?? null } } : { done: false, value: { stream: piece.value.stream, text: piece.value.text } }
      },
      return: async () => {
        await stream.return(undefined as never)

        return { done: true, value: { code: null } }
      },
    }
  }

/** Turns a plain pane node into the surface's element of the same name. */
type Drawn = ReturnType<typeof h>

const toElement = (node: PaneNode, els: Record<string, unknown>, onAction: (action: 'retry') => Promise<void>): Drawn => {
  const tag = els[node.type] as Parameters<typeof h>[0]
  switch (node.type) {
    case 'Box':
      return h(tag, node.props, ...node.children.map(child => toElement(child, els, onAction)))
    case 'Text':
      return h(tag, node.props, node.text)
    case 'Progress':
      return h(tag, node.props)
    case 'Button':
      return h(tag, { ...node.props, onPress: () => onAction(node.action) })
  }
}

const summary = (state: PaneState, asked: string | undefined): string => {
  const shown = state.kind === 'task' ? `${state.vm.header.id} ${state.vm.header.title}` : undefined
  const missing = asked && state.kind === 'task' && state.vm.header.id.toLowerCase() !== asked.toLowerCase() ? `No task ${asked} was found. ` : ''
  if (shown) return `${missing}Task Report: ${shown}${state.kind === 'task' && state.vm.progress ? ` (${state.vm.progress.label} AC)` : ''}.`

  return `${missing}Task Report: ${state.kind === 'empty' || state.kind === 'error' ? state.message : 'loading.'}`
}

// Module state: a reload starts it over, and session.start runs again after one.
let inProgress = DEFAULT_IN_PROGRESS
let watch: Watch | undefined
let generation = 0

/** Rebuilds the pane from the CLI (or from a watch value); the newest refresh wins. */
async function refresh($: $, list?: unknown): Promise<PaneState> {
  generation += 1
  const mine = generation
  const pinned = await read($, pinnedAtom)
  const state = await computePaneState({ client: clientFor($), pinned, inProgress, ...(list === undefined ? {} : { list }) })
  if (mine === generation) await update($, viewAtom, (): PaneState => state)

  return state
}

async function showFailure($: $, failure: { code: 'watch-failed' | 'cli-missing' | 'no-project'; message: string }): Promise<void> {
  await update($, viewAtom, (): PaneState => ({ kind: 'error', code: failure.code, message: failure.message }))
}

function startWatching($: $): void {
  watch?.stop()
  watch = startWatch({
    spawn: spawnFor($),
    // Background work: a failure here (the session ending under it) must not go unhandled.
    onValue: value => void refresh($, value).catch(() => {}),
    onFailed: failure => void showFailure($, failure).catch(() => {}),
  })
}

function stopWatching(): void {
  watch?.stop()
  watch = undefined
}

async function retry($: $): Promise<void> {
  await update($, viewAtom, (): PaneState => LOADING)
  const state = await refresh($)
  if (state.kind !== 'error') startWatching($)
}

export const register: Register = (on, options) => {
  const configured = options.inProgressStatus
  inProgress = typeof configured === 'string' && configured.trim() !== '' ? configured.trim() : DEFAULT_IN_PROGRESS

  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await $.command.register({ name: 'report', description: 'Show the Task Report pane for the active Backlog.md task', argumentHint: '[task-id]' })
    const state = await refresh($)
    if (state.kind !== 'error' || state.code === 'schema' || state.code === 'failed') startWatching($)

    return started
  })

  on('session.end', async ($, e, next) => {
    stopWatching()

    return next(e)
  })

  on('command.run', { command: 'report' }, async ($, e) => {
    const asked = String(e.args ?? '').trim().split(/\s+/)[0] || undefined
    if (asked) await update($, pinnedAtom, () => asked)
    const state = await refresh($)
    await $.ui.open({ id: PANE, title: TITLE })

    return { text: summary(state, asked) }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const els = $.ui.resolve(e) as unknown as Record<string, unknown>
    const state = await read($, viewAtom)
    const layout = e.surface === 'mobile' || e.props.placement === 'widget' ? 'compact' : 'full'

    return toElement(buildPaneTree(state, layout), els, async () => retry($)) as RenderElement
  })
}
