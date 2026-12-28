// Task JSON → what the pane shows. The pane draws from this alone, so a report
// written by the tool, by Claude using the CLI or by a person looks the same.
import { historyStart, spellStart } from './elapsed.ts'
import { cleanAll } from './clean.ts'
import { parseLog, type LogEntry } from './parse-log.ts'
import { V1_PROFILE, type CliProfile } from './cli-version.ts'
import { schemaProblem, type SchemaProblem } from './schema.ts'
import { localMinuteMs } from './local-time.ts'

/** `project`: at a backlog.md 2.x workspace root, the task's project (id and name), from its list entry (TASK-24). */
export type Header = { id: string; title: string; status: string; priority: string | null; project?: { id: string; name: string } }
export type Progress = { checked: number; total: number; label: string }
/**
 * FR-7, and FR-15 (TASK-34): `question` when backlog.md 2.x shows an
 * unanswered task question (or needsFeedback); `question` is then the
 * question's index (0 for needsFeedback with no open question).
 */
export type NeedsYou = { state: 'blocked' | 'awaiting-approval' | 'question'; reason: string; question?: number }
/** FR-13 (TASK-23): one Definition of Done item, as both CLIs give it. */
export type DodItem = { index: number; text: string; checked: boolean }
/**
 * FR-12: the task is in its final status; summary null when none was written.
 * `archived`: backlog.md 2.x moved it into completed/ (B8, TASK-33): the card
 * is read-only and the mod writes nothing to the task.
 */
export type Done = { summary: string | null; archived?: true }

export type TaskView = {
  kind: 'task'
  header: Header
  /** Null with no acceptance criteria: no progress bar is drawn. */
  progress: Progress | null
  current?: LogEntry
  /** The 5 newest log entries, newest first. */
  log: LogEntry[]
  /** Set while the newest entry is blocked or awaiting approval. */
  needsYou: NeedsYou | null
  /** Present only when the CLI shows the task completed (decision-6): the pane draws the Done card. */
  done?: Done
  /**
   * FR-11: when the current spell started: on backlog.md 2.x the newest move
   * into In Progress in workflowHistory (UTC ISO, TASK-35), else the spell's
   * first log entry (local minute, decision-4).
   */
  spellStart?: string
  /** FR-13: the Definition of Done items, present only when the task has any. */
  dod?: DodItem[]
}
export type ErrorView = { kind: 'error' } & SchemaProblem
export type ViewModel = TaskView | ErrorView
export type CompactView = Omit<TaskView, 'log' | 'spellStart' | 'dod'> | ErrorView

type TaskJson = {
  id: string
  title: string
  status: string
  priority?: string | null
  acceptanceCriteriaCompleted?: number
  acceptanceCriteriaCount?: number
  acceptanceCriteria?: { checked: boolean }[]
  definitionOfDone?: { index?: unknown; text?: unknown; checked?: unknown }[]
  needsFeedback?: boolean
  questions?: { index?: unknown; body?: unknown; createdAt?: unknown; answer?: unknown; answers?: unknown }[]
  workflowHistory?: unknown
  implementationNotes?: string | null
  finalSummary?: string | null
  archived?: boolean
  dependencyGraph?: { nodes?: { id: string; completed?: boolean }[] }
}

/** The CLI marks the task's own dependency-graph node completed when it is in the final status. */
const doneOf = (task: TaskJson): Done | undefined => {
  const self = task.dependencyGraph?.nodes?.find(node => node.id === task.id)
  if (self?.completed !== true) return undefined
  const summary = typeof task.finalSummary === 'string' && task.finalSummary.trim() !== '' ? task.finalSummary.trim() : null

  return task.archived === true ? { summary, archived: true } : { summary }
}

const progressOf = (task: TaskJson): Progress | null => {
  const list = task.acceptanceCriteria ?? []
  const total = task.acceptanceCriteriaCount ?? list.length
  const checked = task.acceptanceCriteriaCompleted ?? list.filter(ac => ac.checked).length
  if (total <= 0) return null

  return { checked, total, label: `${checked} / ${total}` }
}

/** FR-13: well-formed DoD items only, in the CLI's order; undefined with none. */
const dodOf = (task: TaskJson): DodItem[] | undefined => {
  const items = (Array.isArray(task.definitionOfDone) ? task.definitionOfDone : []).flatMap((item, at) =>
    item && typeof item.text === 'string' ? [{ index: typeof item.index === 'number' ? item.index : at + 1, text: item.text, checked: item.checked === true }] : [],
  )

  return items.length > 0 ? items : undefined
}

/** FR-13: how many DoD items are open; 0 with none. */
export const openDod = (vm: { dod?: DodItem[] }): number => (vm.dod ?? []).filter(item => !item.checked).length

const fromLog = (current: LogEntry | undefined): NeedsYou | null =>
  current && (current.state === 'blocked' || current.state === 'awaiting-approval')
    ? { state: current.state, reason: current.note || current.step }
    : null

/** The words when needsFeedback is set but no question is open. */
export const FEEDBACK_REASON = 'backlog.md marks this task as needing your feedback.'

type Question = { needs: NeedsYou; at: number }

/** True once a question has an answer: `answer` in schemaVersion 2, the list `answers` in 3 (TASK-53). */
const isAnswered = ({ answer, answers }: { answer?: unknown; answers?: unknown }): boolean =>
  Array.isArray(answers) ? answers.length > 0 : answer !== null && answer !== undefined

/** FR-15: the oldest unanswered question, or needsFeedback alone; backlog.md 2.x only. */
const fromQuestions = (task: TaskJson): Question | null => {
  const open = (Array.isArray(task.questions) ? task.questions : [])
    .filter(question => question && typeof question.body === 'string' && question.body.trim() !== '' && !isAnswered(question))
    .map((question, at) => ({
      index: typeof question.index === 'number' ? question.index : at + 1,
      body: (question.body as string).trim(),
      at: typeof question.createdAt === 'string' ? Date.parse(question.createdAt) : Number.NaN,
    }))
    .sort((a, b) => (Number.isNaN(a.at) || Number.isNaN(b.at) ? a.index - b.index : a.at - b.at || a.index - b.index))
  const [oldest] = open
  if (oldest) return { needs: { state: 'question', reason: oldest.body, question: oldest.index }, at: oldest.at }

  return task.needsFeedback === true ? { needs: { state: 'question', reason: FEEDBACK_REASON, question: 0 }, at: Number.NaN } : null
}

/**
 * One banner: the log's blocker and a question together show the newer
 * reason (TASK-34 AC 3); a time that cannot be read loses, and a tie goes to the log.
 */
const needsYouOf = (current: LogEntry | undefined, task: TaskJson, cli: CliProfile): NeedsYou | null => {
  const logged = fromLog(current)
  const asked = cli.major === 2 ? fromQuestions(task) : null
  if (!asked) return logged
  if (!logged) return asked.needs
  const loggedAt = current ? (localMinuteMs(current.timestamp) ?? Number.NaN) : Number.NaN
  if (Number.isNaN(asked.at)) return logged
  if (Number.isNaN(loggedAt)) return asked.needs

  return asked.at > loggedAt ? asked.needs : logged
}

/** Builds the pane's view model from `backlog task <id> --json` output (parsed); `inProgress` is the configured status name. */
export const toViewModel = (json: unknown, cli: CliProfile = V1_PROFILE, inProgress = 'In Progress'): ViewModel => {
  const problem = schemaProblem(json, 'task-view', cli)
  if (problem) return { kind: 'error', ...problem }
  // TASK-57: everything the pane draws from here on is free of control characters.
  const task = cleanAll((json as { task: TaskJson }).task)
  const log = parseLog(task.implementationNotes)
  const done = doneOf(task)
  const start = (cli.major === 2 ? historyStart(task.workflowHistory, inProgress) : undefined) ?? spellStart(task.implementationNotes)
  const dod = dodOf(task)

  return {
    kind: 'task',
    header: { id: task.id, title: task.title, status: task.status, priority: task.priority ?? null },
    progress: progressOf(task),
    ...(log.current ? { current: log.current } : {}),
    log: log.entries,
    needsYou: done ? null : needsYouOf(log.current, task, cli),
    ...(done ? { done } : {}),
    ...(start ? { spellStart: start } : {}),
    ...(dod ? { dod } : {}),
  }
}

/** The mobile layout's facts: header, banner and current step. */
export const compactViewModel = (vm: ViewModel): CompactView => {
  if (vm.kind === 'error') return vm
  const { log: _log, spellStart: _start, dod: _dod, ...compact } = vm

  return compact
}
